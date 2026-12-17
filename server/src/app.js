const express = require('express');
const path = require('node:path');
const mongoose = require('mongoose');
const Complaint = require('./models/Complaint');
const { limitLogin, login, requireAuth, requireRole } = require('./auth');

const app = express();

app.disable('x-powered-by');
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
app.use(express.json({ limit: '100kb' }));

function complaintScope(user) {
  return {
    societyId: user.societyId,
    ...(user.role === 'resident' ? { createdBy: user.id } : {})
  };
}

function ensureText(value, label, maxLength) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    return label + ' is required.';
  }
  if (value.trim().length > maxLength) {
    return label + ' must be ' + maxLength + ' characters or fewer.';
  }
  return null;
}

app.get('/api/health', async (req, res) => {
  let connected = false;
  try {
    const database = mongoose.connection.db;
    // An idle function can resume before Mongoose has received a fresh heartbeat.
    if (database) {
      await database.command({ ping: 1 }, { timeoutMS: 2000 });
      connected = true;
    }
  } catch {
    // Report readiness without exposing connection details.
  }
  res.status(connected ? 200 : 503).json({
    ok: connected,
    service: 'smartsociety-complaint-api',
    database: connected ? 'connected' : 'disconnected'
  });
});

app.post('/api/auth/login', limitLogin, login);
app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

app.use('/api/complaints', requireAuth);

app.get('/api/complaints', async (req, res) => {
  const complaints = await Complaint.find(complaintScope(req.user)).sort({ createdAt: -1 }).lean();
  res.json({ complaints });
});

app.get('/api/complaints/:id', async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(404).json({ message: 'Complaint not found.' });
  }

  const complaint = await Complaint.findOne({
    _id: req.params.id,
    ...complaintScope(req.user)
  }).lean();
  if (!complaint) {
    return res.status(404).json({ message: 'Complaint not found.' });
  }
  res.json({ complaint });
});

app.post('/api/complaints', requireRole('resident', 'Only a Resident can submit a complaint.'), async (req, res) => {
  const { title, description } = req.body || {};
  const titleError = ensureText(title, 'Title', 120);
  const descriptionError = ensureText(description, 'Description', 2000);
  if (titleError || descriptionError) {
    return res.status(400).json({ message: titleError || descriptionError });
  }

  const complaint = await Complaint.create({
    societyId: req.user.societyId,
    title: title.trim(),
    description: description.trim(),
    roomNumber: req.user.roomNumber,
    createdBy: req.user.id,
    createdByName: req.user.name,
    status: 'Pending'
  });

  res.status(201).json({ complaint });
});

app.patch('/api/complaints/:id/status',
  requireRole('caretaker', 'Only the Caretaker can update complaint status.'),
  async (req, res) => {
    const { status } = req.body || {};
    if (!['Pending', 'In Progress', 'Resolved'].includes(status)) {
      return res.status(400).json({ message: 'Status must be Pending, In Progress, or Resolved.' });
    }
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    const complaint = await Complaint.findOneAndUpdate(
      { _id: req.params.id, ...complaintScope(req.user) },
      { $set: { status, updatedBy: req.user.id, resolvedAt: status === 'Resolved' ? new Date() : null } },
      { returnDocument: 'after', runValidators: true }
    ).lean();

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }
    res.json({ complaint });
  }
);

app.use('/api', (req, res) => res.status(404).json({ message: 'Endpoint not found.' }));
app.use(express.static(path.join(__dirname, '..', 'public')));

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON.' });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request body is too large.' });
  }
  console.error('Request failed.', error.name);
  res.status(500).json({ message: 'Unexpected server error.' });
});

module.exports = app;
