const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { randomBytes } = require('node:crypto');
const path = require('node:path');
const test = require('node:test');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../src/app');
const Complaint = require('../src/models/Complaint');
const User = require('../src/models/User');
const { BCRYPT_COST } = require('../src/auth');
const { seedDemoData } = require('../src/seed');

process.env.MONGOMS_DOWNLOAD_DIR ||= path.join(__dirname, '..', '.mongodb-binaries');
const { MongoMemoryServer } = require('mongodb-memory-server');
const tokenSecret = randomBytes(32).toString('hex');
const passwords = Object.fromEntries(
  ['resident-101', 'resident-203', 'caretaker-1', 'caretaker-2']
    .map((id) => [id, randomBytes(32).toString('hex')])
);
const tokens = {};
let mongo;
let legacyComplaint;
let otherSocietyComplaint;

function login(username, password = passwords[username]) {
  return request(app).post('/api/auth/login').send({ username, password });
}

function asUser(httpRequest, username) {
  return httpRequest.set('Authorization', 'Bearer ' + tokens[username]);
}

test.before(async () => {
  // This test never uses MONGODB_URI or the development/Compose database.
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri('smartsociety_test'));
  app.locals.jwtSecret = tokenSecret;

  legacyComplaint = await Complaint.create({
    title: 'Existing stairwell complaint',
    description: 'Created before account provisioning.',
    societyId: 'demo-society-1',
    roomNumber: 'A-101',
    createdBy: 'resident-101',
    createdByName: 'Asha Verma'
  });

  const { 'caretaker-2': otherPassword, ...demoPasswords } = passwords;
  await seedDemoData(demoPasswords);
  await User.create({
    _id: 'caretaker-2',
    name: 'Test Caretaker B',
    role: 'caretaker',
    societyId: 'test-society-2',
    passwordHash: await bcrypt.hash(otherPassword, BCRYPT_COST)
  });
  otherSocietyComplaint = await Complaint.create({
    title: 'Other society complaint',
    description: 'Synthetic record outside the resident and caretaker scope.',
    societyId: 'test-society-2',
    roomNumber: 'C-101',
    createdBy: 'resident-101',
    createdByName: 'Synthetic historic owner ID'
  });

  for (const username of Object.keys(passwords)) {
    const response = await login(username).expect(200);
    assert.deepEqual(Object.keys(response.body), ['token']);
    tokens[username] = response.body.token;
  }
});

test.after(async () => {
  try {
    await mongoose.disconnect();
  } finally {
    await mongo?.stop();
  }
});

test('health reports the MongoDB ping result when connection state is stale', async (t) => {
  const readyState = Object.getOwnPropertyDescriptor(mongoose.Connection.prototype, 'readyState');
  Object.defineProperty(mongoose.connection, 'readyState', {
    ...readyState,
    configurable: true,
    get: () => mongoose.STATES.disconnected
  });
  t.after(() => {
    delete mongoose.connection.readyState;
  });

  const healthy = await request(app).get('/api/health').expect('Cache-Control', 'no-store').expect(200);
  assert.equal(healthy.body.ok, true);
  assert.equal(healthy.body.database, 'connected');

  t.mock.method(mongoose.connection.db, 'command', async () => {
    throw new Error('Database ping failed.');
  });
  const unavailable = await request(app).get('/api/health').expect('Cache-Control', 'no-store').expect(503);
  assert.equal(unavailable.body.ok, false);
  assert.equal(unavailable.body.database, 'disconnected');
});

test('Resident and Caretaker log in and get trusted profiles without password hashes', async () => {
  for (const [username, role] of [['resident-101', 'resident'], ['caretaker-1', 'caretaker']]) {
    const profile = await asUser(request(app).get('/api/auth/me'), username)
      .expect('Cache-Control', 'no-store')
      .expect(200);
    assert.equal(profile.body.user.id, username);
    assert.equal(profile.body.user.role, role);
    assert.equal(profile.body.user.societyId, 'demo-society-1');
    assert.equal(Object.hasOwn(profile.body.user, 'passwordHash'), false);
    const stored = await User.findById(username).select('+passwordHash').lean();
    assert.ok(await bcrypt.compare(passwords[username], stored.passwordHash));
    assert.equal(bcrypt.getRounds(stored.passwordHash), 12);
  }
});

test('invalid credentials get the same 401 without issuing a token', async () => {
  const badPassword = await login('resident-101', 'a different test password').expect(401);
  const badUser = await login('unknown-user', 'a different test password').expect(401);
  assert.deepEqual(badPassword.body, { message: 'Invalid username or password.' });
  assert.deepEqual(badPassword.body, badUser.body);
  await login('resident-101', { unexpected: true }).expect(401);
  await login('resident-101', passwords['resident-101'] + 'é'.repeat(5)).expect(401);
});

test('missing, invalid and expired JWTs and the old demo header are rejected', async () => {
  await request(app).get('/api/demo/users').expect(404);
  await request(app).get('/api/complaints').expect(401);
  await request(app).get('/api/complaints/' + legacyComplaint.id).expect(401);
  await request(app).post('/api/complaints').set('x-demo-user-id', 'resident-101').send({}).expect(401);
  await request(app).patch('/api/complaints/' + legacyComplaint.id + '/status').send({ status: 'Resolved' }).expect(401);
  await request(app).get('/api/complaints').set('Authorization', 'Bearer invalid-test-token').expect(401);

  const expired = jwt.sign({}, tokenSecret, {
    algorithm: 'HS256',
    issuer: 'smartsociety-complaint-api',
    audience: 'smartsociety-complaints',
    subject: 'resident-101',
    expiresIn: -1
  });
  await request(app).get('/api/complaints').set('Authorization', 'Bearer ' + expired).expect(401);
});

test('a Resident can read existing complaints with the original owner ID', async () => {
  const response = await asUser(request(app).get('/api/complaints/' + legacyComplaint.id), 'resident-101').expect(200);
  assert.equal(response.body.complaint._id, legacyComplaint.id);
  assert.equal(response.body.complaint.createdBy, 'resident-101');
});

test('Resident creates a validated complaint and Caretaker updates it for Resident read-back', async () => {
  await asUser(request(app).post('/api/complaints'), 'resident-101')
    .send({ title: '   ', description: 'Synthetic input.' }).expect(400);

  const complaintPath = '/api/complaints';
  const { body: { complaint } } = await asUser(request(app).post(complaintPath), 'resident-101')
    .send({
      title: 'Fan making noise',
      description: 'The ceiling fan is making a loud noise.',
      createdBy: 'resident-203',
      societyId: 'test-society-2',
      roomNumber: 'C-101',
      status: 'Resolved'
    })
    .expect(201);

  assert.equal(complaint.status, 'Pending');
  assert.equal(complaint.roomNumber, 'A-101');
  assert.equal(complaint.createdBy, 'resident-101');
  assert.equal(complaint.societyId, 'demo-society-1');

  const caretakerList = await asUser(request(app).get(complaintPath), 'caretaker-1').expect(200);
  assert.ok(caretakerList.body.complaints.some((item) => item._id === complaint._id));

  const detail = complaintPath + '/' + complaint._id;
  for (const status of ['In Progress', 'Resolved']) {
    const updated = await asUser(request(app).patch(detail + '/status'), 'caretaker-1').send({ status }).expect(200);
    assert.equal(updated.body.complaint.status, status);
  }

  const resolved = await asUser(request(app).get(detail), 'resident-101').expect(200);
  assert.equal(resolved.body.complaint.status, 'Resolved');
  assert.equal(resolved.body.complaint.updatedBy, 'caretaker-1');
  assert.ok(resolved.body.complaint.resolvedAt);
});

test('only the authorized role can create a complaint or update its status', async () => {
  await asUser(request(app).post('/api/complaints'), 'caretaker-1').send({}).expect(403);
  await asUser(request(app).patch('/api/complaints/' + legacyComplaint.id + '/status'), 'resident-101')
    .send({ status: 'Resolved' }).expect(403);
});

test('Residents cannot list or read another Resident’s complaints', async () => {
  const list = await asUser(request(app).get('/api/complaints?createdBy=resident-101'), 'resident-203').expect(200);
  assert.deepEqual(list.body.complaints, []);
  await asUser(request(app).get('/api/complaints/' + legacyComplaint.id), 'resident-203').expect(404);
});

test('a second society is isolated for lists, details and status updates', async () => {
  const otherPath = '/api/complaints/' + otherSocietyComplaint.id;
  for (const username of ['resident-101', 'caretaker-1']) {
    const list = await asUser(request(app).get('/api/complaints?societyId=test-society-2'), username).expect(200);
    assert.ok(list.body.complaints.length > 0);
    assert.ok(list.body.complaints.every((complaint) => complaint.societyId === 'demo-society-1'));
    await asUser(request(app).get(otherPath), username).expect(404);
  }

  const secondList = await asUser(request(app).get('/api/complaints'), 'caretaker-2').expect(200);
  assert.deepEqual(secondList.body.complaints.map((item) => item._id), [otherSocietyComplaint.id]);
  await asUser(request(app).get('/api/complaints/' + legacyComplaint.id), 'caretaker-2').expect(404);
  await asUser(request(app).patch(otherPath + '/status'), 'caretaker-1').send({ status: 'Resolved' }).expect(404);
  await asUser(request(app).patch('/api/complaints/' + legacyComplaint.id + '/status'), 'caretaker-2')
    .send({ status: 'Resolved' }).expect(404);
  assert.equal((await Complaint.findById(otherSocietyComplaint.id)).status, 'Pending');
  assert.equal((await Complaint.findById(legacyComplaint.id)).status, 'Pending');
});

test('production startup fails closed with missing or unauthenticated MongoDB', () => {
  for (const [uri, expectedError] of [
    ['', /A configured MongoDB connection is required/],
    [mongo.getUri('smartsociety_test'), /Production requires an authenticated MongoDB user/]
  ]) {
    const child = spawnSync(process.execPath, ['src/server.js'], {
      cwd: path.join(__dirname, '..'),
      encoding: 'utf8',
      timeout: 10000,
      env: {
        ...process.env,
        NODE_ENV: 'production',
        JWT_SECRET: tokenSecret,
        JWT_SECRET_FILE: '',
        MONGODB_URI: uri,
        MONGODB_HOST: '',
        MONGODB_PASSWORD_FILE: ''
      }
    });
    assert.equal(child.status, 1);
    assert.match(child.stderr, expectedError);
    assert.doesNotMatch(child.stdout, /API listening/);
  }
});

test('repeated failed sign-ins are rate limited', async () => {
  let response;
  for (let attempt = 0; attempt < 11; attempt++) {
    response = await login('resident-101', null);
    if (response.status === 429) break;
    assert.equal(response.status, 401);
  }
  assert.equal(response.status, 429);
});
