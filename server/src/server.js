require('dotenv').config();

const app = require('./app');
const { connectDatabase, closeDatabase, getConnectionMode } = require('./db');
const { seedDemoData } = require('./seed');

const port = Number(process.env.PORT || 5000);

async function start() {
  await connectDatabase();
  await seedDemoData();

  const server = app.listen(port, () => {
    console.log('SmartSociety complaint API listening on http://localhost:' + port);
    console.log('MongoDB mode: ' + getConnectionMode());
  });

  const shutdown = async () => {
    server.close(async () => {
      await closeDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((error) => {
  console.error('Unable to start SmartSociety complaint API.', error);
  process.exit(1);
});

