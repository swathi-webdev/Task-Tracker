const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const { connectTestDB, clearTestDB, closeTestDB } = require('./setup');

beforeAll(async () => {
  await connectTestDB();
});

afterEach(async () => {
  await clearTestDB();
});

afterAll(async () => {
  await closeTestDB();
});

const registerAndLogin = async (name, email, password = 'Password123') => {
  await request(app).post('/api/auth/register').send({ name, email, password });
  const loginRes = await request(app).post('/api/auth/login').send({ email, password });
  return {
    token: loginRes.body.data.token,
    user: loginRes.body.data.user,
  };
};

describe('Tasks API (/api/tasks)', () => {
  it('blocks unauthenticated requests to task endpoints', async () => {
    const res = await request(app).get('/api/tasks');
    expect(res.statusCode).toBe(401);
  });

  it('creates, retrieves, updates, and deletes a task owned by the authenticated user', async () => {
    const { token, user } = await registerAndLogin('User One', 'one@example.com');
    const spoofedUserId = new mongoose.Types.ObjectId().toString();

    // Create (also verifies mass assignment on `user` is ignored)
    const createRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        user: spoofedUserId,
        title: 'Write API tests',
        description: 'Cover auth and task CRUD',
        status: 'In Progress',
        priority: 'High',
        dueDate: '2027-01-15',
      });

    expect(createRes.statusCode).toBe(201);
    expect(createRes.body.data.task.user).toBe(user.id);
    const taskId = createRes.body.data.task._id;

    // Retrieve single task
    const getRes = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(getRes.statusCode).toBe(200);
    expect(getRes.body.data.task.title).toBe('Write API tests');

    // Update task (ignores restricted `user` field)
    const updateRes = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        user: spoofedUserId,
        status: 'Completed',
        title: 'Write API & integration tests',
      });
    expect(updateRes.statusCode).toBe(200);
    expect(updateRes.body.data.task.status).toBe('Completed');
    expect(updateRes.body.data.task.user).toBe(user.id);

    // Delete task
    const deleteRes = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(deleteRes.statusCode).toBe(200);

    // Verify missing task returns 404
    const afterDeleteRes = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(afterDeleteRes.statusCode).toBe(404);
  });

  it('rejects invalid ObjectId with 400 and blocks cross-user access with 403', async () => {
    const owner = await registerAndLogin('Owner', 'owner@example.com');
    const intruder = await registerAndLogin('Intruder', 'intruder@example.com');

    const createRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ title: 'Private Task' });
    const taskId = createRes.body.data.task._id;

    const invalidIdRes = await request(app)
      .get('/api/tasks/not-a-valid-id')
      .set('Authorization', `Bearer ${owner.token}`);
    expect(invalidIdRes.statusCode).toBe(400);

    const getOtherRes = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${intruder.token}`);
    expect(getOtherRes.statusCode).toBe(403);

    const updateOtherRes = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${intruder.token}`)
      .send({ status: 'Completed' });
    expect(updateOtherRes.statusCode).toBe(403);

    const deleteOtherRes = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${intruder.token}`);
    expect(deleteOtherRes.statusCode).toBe(403);
  });

  it('supports search, status/priority combined filters, dueDate sorting, pagination, and aggregation summary', async () => {
    const userA = await registerAndLogin('User A', 'usera@example.com');
    const userB = await registerAndLogin('User B', 'userb@example.com');

    const seedTasks = [
      { title: 'Alpha audit', status: 'Pending', priority: 'High', dueDate: '2027-01-20' },
      { title: 'Beta build [v2]', status: 'Pending', priority: 'High', dueDate: '2027-01-05' },
      { title: 'Gamma review', status: 'In Progress', priority: 'Medium', dueDate: '2027-01-10' },
      { title: 'Delta deploy', status: 'Completed', priority: 'Low', dueDate: '2027-01-01' },
      { title: 'Epsilon audit', status: 'Pending', priority: 'Low', dueDate: '2027-01-12' },
    ];

    for (const item of seedTasks) {
      await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${userA.token}`)
        .send(item);
    }

    // Create a task for User B to verify isolation in list and summary
    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${userB.token}`)
      .send({ title: 'User B secret task', status: 'Completed', priority: 'High' });

    // Search with regex special chars `[v2]`
    const searchRes = await request(app)
      .get('/api/tasks?search=[v2]')
      .set('Authorization', `Bearer ${userA.token}`);
    expect(searchRes.statusCode).toBe(200);
    expect(searchRes.body.data.tasks).toHaveLength(1);
    expect(searchRes.body.data.tasks[0].title).toBe('Beta build [v2]');

    // Combined status + priority filter + dueDate asc sort
    const combinedRes = await request(app)
      .get('/api/tasks?status=Pending&priority=High&sortBy=dueDate&order=asc')
      .set('Authorization', `Bearer ${userA.token}`);
    expect(combinedRes.statusCode).toBe(200);
    expect(combinedRes.body.data.tasks.map((t) => t.title)).toEqual([
      'Beta build [v2]',
      'Alpha audit',
    ]);

    // Pagination + graceful handling of invalid sort/order params
    const page2Res = await request(app)
      .get('/api/tasks?page=2&limit=2&sortBy=dueDate&order=desc')
      .set('Authorization', `Bearer ${userA.token}`);
    expect(page2Res.statusCode).toBe(200);
    expect(page2Res.body.data.tasks).toHaveLength(2);
    expect(page2Res.body.data.pagination).toEqual({
      page: 2,
      limit: 2,
      skip: 2,
      totalTasks: 5,
      totalPages: 3,
      currentPage: 2,
    });

    const badSortRes = await request(app)
      .get('/api/tasks?sortBy=nonexistent&order=sideways&page=-5&limit=999')
      .set('Authorization', `Bearer ${userA.token}`);
    expect(badSortRes.statusCode).toBe(200);
    expect(badSortRes.body.data.pagination.page).toBe(1);
    expect(badSortRes.body.data.pagination.limit).toBe(50);

    // Operator injection attempt in query string is stripped by sanitizer and rejected with 400
    const injectionRes = await request(app)
      .get('/api/tasks?status[$ne]=Completed')
      .set('Authorization', `Bearer ${userA.token}`);
    expect(injectionRes.statusCode).toBe(400);
    expect(injectionRes.body.success).toBe(false);

    // Aggregation summary scoped only to User A
    const summaryRes = await request(app)
      .get('/api/tasks/summary')
      .set('Authorization', `Bearer ${userA.token}`);
    expect(summaryRes.statusCode).toBe(200);
    expect(summaryRes.body.data).toMatchObject({
      totalTasks: 5,
      pendingCount: 3,
      inProgressCount: 1,
      completedCount: 1,
    });
  });
});
