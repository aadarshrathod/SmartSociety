const bcrypt = require('bcrypt');
const { DEMO_USERS } = require('./demoUsers');
const { BCRYPT_COST, validPasswordInput } = require('./auth');
const Complaint = require('./models/Complaint');
const User = require('./models/User');

const SAMPLE_COMPLAINTS = [
  {
    _id: '675000000000000000000001',
    societyId: 'demo-society-1',
    title: 'Water leakage near bathroom',
    description: 'There is water leaking near the bathroom pipe and the floor is getting wet.',
    roomNumber: 'A-101',
    createdBy: 'resident-101',
    createdByName: 'Asha Verma',
    status: 'Pending'
  },
  {
    _id: '675000000000000000000002',
    societyId: 'demo-society-1',
    title: 'Tube light not working',
    description: 'The tube light outside the room is not working since yesterday.',
    roomNumber: 'B-203',
    createdBy: 'resident-203',
    createdByName: 'Kabir Khan',
    status: 'In Progress',
    updatedBy: 'caretaker-1'
  }
];

async function seedDemoData(passwords) {
  const values = DEMO_USERS.map(({ id }) => passwords?.[id]);
  if (values.some((value) => !validPasswordInput(value) || value.length < 12) ||
      new Set(values).size !== values.length) {
    throw new Error('Provide a distinct password of at least 12 characters and at most 72 bytes for each demo account.');
  }

  for (const { id, ...profile } of DEMO_USERS) {
    const password = passwords[id];
    const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
    const account = await User.findOneAndUpdate({ _id: id }, { $setOnInsert: { ...profile, passwordHash } }, {
      upsert: true,
      returnDocument: 'after',
      runValidators: true
    }).select('+passwordHash').lean();

    if (account.role !== profile.role || account.societyId !== profile.societyId ||
        !(await bcrypt.compare(password, account.passwordHash))) {
      throw new Error('An existing demo account does not match the supplied setup credentials or membership.');
    }
  }

  if (!(await Complaint.exists({}))) {
    const now = new Date();
    for (const { _id, ...complaint } of SAMPLE_COMPLAINTS) {
      await Complaint.updateOne({ _id }, {
        $setOnInsert: { ...complaint, createdAt: now, updatedAt: now }
      }, { upsert: true, timestamps: false });
    }
  }
}

module.exports = { seedDemoData };

