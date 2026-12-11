const Complaint = require('./models/Complaint');

const SAMPLE_COMPLAINTS = [
  {
    societyId: 'demo-society-1',
    title: 'Water leakage near bathroom',
    description: 'There is water leaking near the bathroom pipe and the floor is getting wet.',
    roomNumber: 'A-101',
    createdBy: 'resident-101',
    createdByName: 'Asha Verma',
    status: 'Pending'
  },
  {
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

async function seedDemoData() {
  const count = await Complaint.countDocuments();
  if (count === 0) {
    await Complaint.insertMany(SAMPLE_COMPLAINTS);
  }
}

module.exports = { seedDemoData };

