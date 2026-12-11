const assert = require('node:assert/strict');
const test = require('node:test');
const request = require('supertest');
const app = require('../src/app');
const Complaint = require('../src/models/Complaint');
const { connectDatabase, closeDatabase } = require('../src/db');
const { seedDemoData } = require('../src/seed');

test.before(async () => {
  await connectDatabase();
  await Complaint.deleteMany({});
  await seedDemoData();
});

test.after(async () => {
  await closeDatabase();
});

test('resident submits a complaint and caretaker changes its status', async () => {
  const createResponse = await request(app)
    .post('/api/complaints')
    .set('x-demo-user-id', 'resident-101')
    .send({
      title: 'Fan making noise',
      description: 'The ceiling fan is making a loud noise.'
    })
    .expect(201);

  assert.equal(createResponse.body.complaint.status, 'Pending');
  assert.equal(createResponse.body.complaint.roomNumber, 'A-101');

  const complaintId = createResponse.body.complaint._id;

  await request(app)
    .patch('/api/complaints/' + complaintId + '/status')
    .set('x-demo-user-id', 'caretaker-1')
    .send({ status: 'In Progress' })
    .expect(200);

  const resolvedResponse = await request(app)
    .patch('/api/complaints/' + complaintId + '/status')
    .set('x-demo-user-id', 'caretaker-1')
    .send({ status: 'Resolved' })
    .expect(200);

  assert.equal(resolvedResponse.body.complaint.status, 'Resolved');
  assert.ok(resolvedResponse.body.complaint.resolvedAt);

  const residentResponse = await request(app)
    .get('/api/complaints')
    .set('x-demo-user-id', 'resident-101')
    .expect(200);

  const createdComplaint = residentResponse.body.complaints.find(
    (complaint) => complaint._id === complaintId
  );
  assert.equal(createdComplaint.status, 'Resolved');
});

test('resident cannot update complaint status', async () => {
  const complaint = await Complaint.findOne({ createdBy: 'resident-101' });

  await request(app)
    .patch('/api/complaints/' + complaint._id + '/status')
    .set('x-demo-user-id', 'resident-101')
    .send({ status: 'Resolved' })
    .expect(403);
});

