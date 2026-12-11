const DEMO_USERS = Object.freeze([
  {
    id: 'resident-101',
    name: 'Asha Verma',
    role: 'resident',
    roomNumber: 'A-101',
    societyId: 'demo-society-1'
  },
  {
    id: 'resident-203',
    name: 'Kabir Khan',
    role: 'resident',
    roomNumber: 'B-203',
    societyId: 'demo-society-1'
  },
  {
    id: 'caretaker-1',
    name: 'Ramesh Yadav',
    role: 'caretaker',
    roomNumber: null,
    societyId: 'demo-society-1'
  }
]);

function getDemoUser(id) {
  return DEMO_USERS.find((user) => user.id === id);
}

module.exports = { DEMO_USERS, getDemoUser };

