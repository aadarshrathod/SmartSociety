const { readFileSync } = require('node:fs');
const { connectDatabase, closeDatabase } = require('./db');
const { seedDemoData } = require('./seed');

async function provision() {
  const passwords = JSON.parse(readFileSync(0, 'utf8'));
  try {
    await connectDatabase({ allowEphemeral: false });
    await seedDemoData(passwords);
    console.log('Synthetic Resident and Caretaker accounts are ready.');
  } finally {
    await closeDatabase();
  }
}

provision().catch(() => {
  console.error('Demo account provisioning failed. Check the database connection and the existing demo credential file.');
  process.exitCode = 1;
});
