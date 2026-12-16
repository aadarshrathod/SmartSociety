require('dotenv').config();

const app = require('./app');
const { connectDatabase, closeDatabase } = require('./db');
const { readJwtSecret, readSecretFile } = require('./config');
const Complaint = require('./models/Complaint');
const User = require('./models/User');
const { seedDemoData } = require('./seed');

const port = Number(process.env.PORT || 5000);

async function start() {
  app.locals.jwtSecret = readJwtSecret();
  const connectionMode = await connectDatabase();
  await Promise.all([User.init(), Complaint.init()]);
  if (connectionMode === 'ephemeral-demo') {
    const credentials = readSecretFile(process.env.DEMO_ACCOUNTS_FILE, 'Demo accounts');
    await seedDemoData(JSON.parse(credentials));
  }

  const server = await new Promise((resolve, reject) => {
    const listener = app.listen(port, (error) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(listener);
    });
  });

  console.log('SmartSociety complaint API listening on http://localhost:' + server.address().port);
  console.log('MongoDB mode: ' + connectionMode);

  const shutdown = async () => {
    server.close(async () => {
      await closeDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch(async (error) => {
  console.error('Unable to start SmartSociety complaint API.', error instanceof SyntaxError ? 'Invalid demo account file.' : error.message);
  try {
    await closeDatabase();
  } catch (cleanupError) {
    console.error('Unable to close the MongoDB connection.', cleanupError.name);
  }
  process.exit(1);
});

