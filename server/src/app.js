const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const Complaint = require('./models/Complaint');
const { DEMO_USERS, getDemoUser } = require('./demoUsers');

const app = express();

app.use(cors());
app.use(express.json({ limit: '100kb' }));

function requireDemoUser(req, res, next) {
  const userId = req.header('x-demo-user-id');
  const user = getDemoUser(userId);

  if (!user) {
    return res.status(401).json({
      message: 'Select a synthetic demo account before using this endpoint.'
    });
  }

  req.user = user;
  next();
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

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    service: 'smartsociety-complaint-api',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

app.get('/api/demo/users', (req, res) => {
  res.json({ users: DEMO_USERS });
});

app.get('/api/complaints', requireDemoUser, async (req, res, next) => {
  try {
    const query = { societyId: req.user.societyId };
    if (req.user.role === 'resident') {
      query.createdBy = req.user.id;
    }

    const complaints = await Complaint.find(query).sort({ createdAt: -1 }).lean();
    res.json({ complaints });
  } catch (error) {
    next(error);
  }
});

app.get('/api/complaints/:id', requireDemoUser, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    const complaint = await Complaint.findOne({
      _id: req.params.id,
      societyId: req.user.societyId,
      ...(req.user.role === 'resident' ? { createdBy: req.user.id } : {})
    }).lean();

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    res.json({ complaint });
  } catch (error) {
    next(error);
  }
});

app.post('/api/complaints', requireDemoUser, async (req, res, next) => {
  try {
    if (req.user.role !== 'resident') {
      return res.status(403).json({ message: 'Only a Resident can submit a complaint.' });
    }

    const titleError = ensureText(req.body.title, 'Title', 120);
    const descriptionError = ensureText(req.body.description, 'Description', 2000);
    if (titleError || descriptionError) {
      return res.status(400).json({ message: titleError || descriptionError });
    }

    const complaint = await Complaint.create({
      societyId: req.user.societyId,
      title: req.body.title.trim(),
      description: req.body.description.trim(),
      roomNumber: req.user.roomNumber,
      createdBy: req.user.id,
      createdByName: req.user.name,
      status: 'Pending'
    });

    res.status(201).json({ complaint });
  } catch (error) {
    next(error);
  }
});

app.patch('/api/complaints/:id/status', requireDemoUser, async (req, res, next) => {
  try {
    if (req.user.role !== 'caretaker') {
      return res.status(403).json({ message: 'Only the Caretaker can update complaint status.' });
    }

    const allowedStatuses = ['Pending', 'In Progress', 'Resolved'];
    if (!allowedStatuses.includes(req.body.status)) {
      return res.status(400).json({ message: 'Status must be Pending, In Progress, or Resolved.' });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    const complaint = await Complaint.findOneAndUpdate(
      {
        _id: req.params.id,
        societyId: req.user.societyId
      },
      {
        $set: {
          status: req.body.status,
          updatedBy: req.user.id,
          resolvedAt: req.body.status === 'Resolved' ? new Date() : null
        }
      },
      { new: true, runValidators: true }
    ).lean();

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    res.json({ complaint });
  } catch (error) {
    next(error);
  }
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ message: 'Unexpected server error.' });
});

module.exports = app;

