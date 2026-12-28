const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Task = require('../models/Task');

const useRealMongo = Boolean(process.env.MONGO_TEST_URI);

const userStore = [];
const taskStore = [];
let originals = null;

const matchesFilter = (doc, filter) => {
  for (const [key, condition] of Object.entries(filter)) {
    const val = doc[key];
    if (condition && typeof condition === 'object' && !(condition instanceof mongoose.Types.ObjectId)) {
      if (condition.$regex !== undefined) {
        const regex = new RegExp(condition.$regex, condition.$options || '');
        if (!regex.test(String(val || ''))) {
          return false;
        }
      } else {
        return false;
      }
    } else if (val instanceof mongoose.Types.ObjectId || condition instanceof mongoose.Types.ObjectId) {
      if (String(val) !== String(condition)) {
        return false;
      }
    } else if (val !== condition) {
      return false;
    }
  }
  return true;
};

const toPublicUser = (record, includePassword = false) => {
  const obj = {
    _id: record._id,
    name: record.name,
    email: record.email,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    matchPassword: async (candidate) => bcrypt.compare(candidate, record.password),
  };
  if (includePassword) {
    obj.password = record.password;
  }
  return obj;
};

const attachTaskMethods = (record) => {
  const taskObj = {
    ...record,
    save: async () => {
      const idx = taskStore.findIndex((t) => String(t._id) === String(record._id));
      const candidate = new Task({
        _id: record._id,
        user: taskObj.user,
        title: taskObj.title,
        description: taskObj.description,
        status: taskObj.status,
        priority: taskObj.priority,
        dueDate: taskObj.dueDate,
      });
      await candidate.validate();
      const updated = {
        ...record,
        title: candidate.title,
        description: candidate.description,
        status: candidate.status,
        priority: candidate.priority,
        dueDate: candidate.dueDate,
        updatedAt: new Date(),
      };
      if (idx >= 0) {
        taskStore[idx] = updated;
      }
      return { ...updated };
    },
    deleteOne: async () => {
      const idx = taskStore.findIndex((t) => String(t._id) === String(record._id));
      if (idx >= 0) {
        taskStore.splice(idx, 1);
      }
      return { deletedCount: 1 };
    },
  };
  return taskObj;
};

const installInMemoryMocks = () => {
  if (originals) {
    return;
  }

  originals = {
    userFindOne: User.findOne,
    userFindById: User.findById,
    userCreate: User.create,
    taskCreate: Task.create,
    taskFind: Task.find,
    taskCountDocuments: Task.countDocuments,
    taskFindById: Task.findById,
    taskAggregate: Task.aggregate,
  };

  User.findOne = (filter) => {
    let includePassword = false;
    const query = {
      select(fields) {
        if (typeof fields === 'string' && fields.includes('+password')) {
          includePassword = true;
        }
        return query;
      },
      lean() {
        const found = userStore.find((u) => matchesFilter(u, filter));
        return Promise.resolve(found ? toPublicUser(found, includePassword) : null);
      },
      then(resolve, reject) {
        const found = userStore.find((u) => matchesFilter(u, filter));
        return Promise.resolve(found ? toPublicUser(found, includePassword) : null).then(
          resolve,
          reject
        );
      },
    };
    return query;
  };

  User.findById = (id) => {
    const found = userStore.find((u) => String(u._id) === String(id));
    return Promise.resolve(found ? toPublicUser(found, false) : null);
  };

  User.create = async (payload) => {
    const doc = new User(payload);
    await doc.validate();

    const duplicate = userStore.find((u) => u.email === doc.email);
    if (duplicate) {
      const err = new Error('Duplicate key');
      err.code = 11000;
      err.keyValue = { email: doc.email };
      throw err;
    }

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(doc.password, salt);
    const now = new Date();
    const stored = {
      _id: doc._id,
      name: doc.name,
      email: doc.email,
      password: hashedPassword,
      createdAt: now,
      updatedAt: now,
    };
    userStore.push(stored);
    return toPublicUser(stored, false);
  };

  Task.create = async (payload) => {
    const doc = new Task(payload);
    await doc.validate();
    const now = new Date();
    const stored = {
      _id: doc._id,
      user: doc.user,
      title: doc.title,
      description: doc.description,
      status: doc.status,
      priority: doc.priority,
      dueDate: doc.dueDate,
      createdAt: now,
      updatedAt: now,
    };
    taskStore.push(stored);
    return { ...stored };
  };

  Task.find = (filter) => {
    let sortOption = {};
    let skipCount = 0;
    let limitCount = Infinity;

    const query = {
      sort(option) {
        sortOption = option || {};
        return query;
      },
      skip(n) {
        skipCount = n;
        return query;
      },
      limit(n) {
        limitCount = n;
        return query;
      },
      lean() {
        return query;
      },
      then(resolve, reject) {
        let results = taskStore.filter((t) => matchesFilter(t, filter)).map((t) => ({ ...t }));
        const sortEntries = Object.entries(sortOption);
        if (sortEntries.length > 0) {
          results.sort((a, b) => {
            for (const [field, dir] of sortEntries) {
              const va = a[field] ? new Date(a[field]).getTime() : 0;
              const vb = b[field] ? new Date(b[field]).getTime() : 0;
              if (va !== vb) {
                return (va - vb) * dir;
              }
            }
            return 0;
          });
        }
        results = results.slice(skipCount, skipCount + limitCount);
        return Promise.resolve(results).then(resolve, reject);
      },
    };
    return query;
  };

  Task.countDocuments = async (filter) => {
    return taskStore.filter((t) => matchesFilter(t, filter)).length;
  };

  Task.findById = (id) => {
    const query = {
      lean() {
        const found = taskStore.find((t) => String(t._id) === String(id));
        return Promise.resolve(found ? { ...found } : null);
      },
      then(resolve, reject) {
        const found = taskStore.find((t) => String(t._id) === String(id));
        return Promise.resolve(found ? attachTaskMethods(found) : null).then(
          resolve,
          reject
        );
      },
    };
    return query;
  };

  Task.aggregate = async (pipeline) => {
    let rows = taskStore.map((t) => ({ ...t }));
    for (const stage of pipeline) {
      if (stage.$match) {
        rows = rows.filter((r) => matchesFilter(r, stage.$match));
      } else if (stage.$group) {
        const field = stage.$group._id.replace(/^\$/, '');
        const grouped = new Map();
        for (const r of rows) {
          const key = r[field];
          grouped.set(key, (grouped.get(key) || 0) + 1);
        }
        rows = Array.from(grouped.entries()).map(([k, count]) => ({ _id: k, count }));
      } else if (stage.$sort) {
        const [[field, dir]] = Object.entries(stage.$sort);
        rows.sort((a, b) => String(a[field]).localeCompare(String(b[field])) * dir);
      } else if (stage.$project) {
        rows = rows.map((r) => {
          const projected = {};
          for (const [outKey, expr] of Object.entries(stage.$project)) {
            if (expr === 0) continue;
            if (expr === 1) {
              projected[outKey] = r[outKey];
            } else if (typeof expr === 'string' && expr.startsWith('$')) {
              projected[outKey] = r[expr.slice(1)];
            }
          }
          return projected;
        });
      }
    }
    return rows;
  };
};

const connectTestDB = async () => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test_jwt_secret_key_for_automated_suite_only';
  process.env.JWT_EXPIRES_IN = '1d';

  if (useRealMongo) {
    await mongoose.connect(process.env.MONGO_TEST_URI);
  } else {
    installInMemoryMocks();
  }
};

const clearTestDB = async () => {
  if (useRealMongo) {
    const { collections } = mongoose.connection;
    for (const key of Object.keys(collections)) {
      await collections[key].deleteMany({});
    }
  } else {
    userStore.length = 0;
    taskStore.length = 0;
  }
};

const closeTestDB = async () => {
  if (useRealMongo) {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  } else if (originals) {
    User.findOne = originals.userFindOne;
    User.findById = originals.userFindById;
    User.create = originals.userCreate;
    Task.create = originals.taskCreate;
    Task.find = originals.taskFind;
    Task.countDocuments = originals.taskCountDocuments;
    Task.findById = originals.taskFindById;
    Task.aggregate = originals.taskAggregate;
    originals = null;
  }
};

module.exports = {
  connectTestDB,
  clearTestDB,
  closeTestDB,
};
