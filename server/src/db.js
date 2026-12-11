const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const path = require('node:path');

let memoryServer;
let connectionMode = 'unknown';

if (!process.env.MONGOMS_DOWNLOAD_DIR) {
  process.env.MONGOMS_DOWNLOAD_DIR = path.join(__dirname, '..', '.mongodb-binaries');
}

async function connectDatabase() {
  const configuredUri = process.env.MONGODB_URI;

  if (configuredUri) {
    await mongoose.connect(configuredUri);
    connectionMode = 'external';
    return { mode: connectionMode, uri: configuredUri };
  }

  memoryServer = await MongoMemoryServer.create();
  const memoryUri = memoryServer.getUri('smartsociety');
  await mongoose.connect(memoryUri);
  connectionMode = 'ephemeral-demo';
  return { mode: connectionMode, uri: memoryUri };
}

async function closeDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = undefined;
  }
}

function getConnectionMode() {
  return connectionMode;
}

module.exports = { connectDatabase, closeDatabase, getConnectionMode };

