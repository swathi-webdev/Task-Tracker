const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../server');
const User = require('../models/User');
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

describe('Authentication API (/api/auth)', () => {
  const validUser = {
    name: 'Alice Johnson',
    email: 'Alice.Johnson@Example.com',
    password: 'Password123',
  };

  it('registers a new user, hashes password, returns JWT, and excludes password from response', async () => {
    const res = await request(app).post('/api/auth/register').send(validUser);

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.email).toBe('alice.johnson@example.com');
    expect(res.body.data.user.password).toBeUndefined();

    const dbUser = await User.findOne({ email: 'alice.johnson@example.com' }).select(
      '+password'
    );
    expect(dbUser).not.toBeNull();
    expect(dbUser.password).not.toBe(validUser.password);
    expect(dbUser.password.startsWith('$2')).toBe(true);
  });

  it('prevents duplicate email registration with 409 Conflict', async () => {
    await request(app).post('/api/auth/register').send(validUser);
    const res = await request(app).post('/api/auth/register').send({
      ...validUser,
      email: 'alice.johnson@example.com',
    });

    expect(res.statusCode).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('rejects invalid email and weak password on registration', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'invalid-email',
      password: 'weak',
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(3);
  });

  it('logs in a valid user and returns JWT token', async () => {
    await request(app).post('/api/auth/register').send(validUser);

    const res = await request(app).post('/api/auth/login').send({
      email: 'alice.johnson@example.com',
      password: validUser.password,
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('returns generic 401 message for incorrect password or unknown email', async () => {
    await request(app).post('/api/auth/register').send(validUser);

    const wrongPassRes = await request(app).post('/api/auth/login').send({
      email: 'alice.johnson@example.com',
      password: 'WrongPassword1',
    });
    const unknownEmailRes = await request(app).post('/api/auth/login').send({
      email: 'nobody@example.com',
      password: 'Password123',
    });

    expect(wrongPassRes.statusCode).toBe(401);
    expect(unknownEmailRes.statusCode).toBe(401);
    expect(wrongPassRes.body.message).toBe('Invalid email or password');
    expect(unknownEmailRes.body.message).toBe('Invalid email or password');
  });

  it('returns current user on GET /api/auth/me with valid token', async () => {
    await request(app).post('/api/auth/register').send(validUser);
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'alice.johnson@example.com',
      password: validUser.password,
    });

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${loginRes.body.data.token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.user.email).toBe('alice.johnson@example.com');
  });

  it('rejects missing, invalid, and expired JWT tokens on GET /api/auth/me', async () => {
    const missingRes = await request(app).get('/api/auth/me');
    expect(missingRes.statusCode).toBe(401);

    const invalidRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid.jwt.token');
    expect(invalidRes.statusCode).toBe(401);

    const expiredToken = jwt.sign(
      { id: '507f1f77bcf86cd799439011' },
      process.env.JWT_SECRET,
      { expiresIn: '-10s' }
    );
    const expiredRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${expiredToken}`);
    expect(expiredRes.statusCode).toBe(401);
    expect(expiredRes.body.message).toMatch(/expired/i);
  });
});
