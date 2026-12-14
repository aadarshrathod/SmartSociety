require('dotenv').config();

const app = require('./app');
const { connectDatabase, closeDatabase, getConnectionMode } = require('./db');
const { seedDemoData } = require('./seed');

const port = Number(process.env.PORT || 5000);

async function start() {
  await connectDatabase();
  await seedDemoData();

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
  console.log('MongoDB mode: ' + getConnectionMode());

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
  console.error('Unable to start SmartSociety complaint API.', error);
  try {
    await closeDatabase();
  } catch (cleanupError) {
    console.error('Unable to close the MongoDB connection.', cleanupError);
  }
  process.exit(1);
});

