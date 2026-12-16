const mongoose = require('mongoose');
const path = require('node:path');
const { readSecretFile } = require('./config');

let memoryServer;

function configuredMongoUri() {
  const { MONGODB_URI, MONGODB_HOST, MONGODB_PASSWORD_FILE } = process.env;
  if (MONGODB_URI?.trim()) return MONGODB_URI.trim();
  if (!MONGODB_HOST && !MONGODB_PASSWORD_FILE) return undefined;
  if (!MONGODB_HOST || !MONGODB_PASSWORD_FILE) {
    throw new Error('Set both MONGODB_HOST and MONGODB_PASSWORD_FILE for the Compose connection.');
  }
  const password = encodeURIComponent(readSecretFile(MONGODB_PASSWORD_FILE, 'MongoDB password'));
  return `mongodb://smartsociety-app:${password}@${MONGODB_HOST}/smartsociety?authSource=smartsociety`;
}

async function connectDatabase({
  allowEphemeral = true,
  requireAuthentication = process.env.NODE_ENV === 'production'
} = {}) {
  const configuredUri = configuredMongoUri();

  if (configuredUri) {
    let authInfo;
    try {
      await mongoose.connect(configuredUri, { serverSelectionTimeoutMS: 5000 });
      if (requireAuthentication) {
        ({ authInfo } = await mongoose.connection.db.command({ connectionStatus: 1 }, { timeoutMS: 5000 }));
      }
    } catch (error) {
      throw new Error(`MongoDB connection failed (${error.name}).`);
    }
    if (requireAuthentication && !authInfo?.authenticatedUsers.length) {
      throw new Error('Production requires an authenticated MongoDB user.');
    }
    return 'external';
  }

  if (!allowEphemeral || process.env.NODE_ENV !== 'development') {
    throw new Error('A configured MongoDB connection is required.');
  }

  if (!process.env.DEMO_ACCOUNTS_FILE) {
    throw new Error('Set DEMO_ACCOUNTS_FILE to use the temporary development database.');
  }
  process.env.MONGOMS_DOWNLOAD_DIR ||= path.join(__dirname, '..', '.mongodb-binaries');
  const { MongoMemoryServer } = require('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create();
  await mongoose.connect(memoryServer.getUri('smartsociety'));
  return 'ephemeral-demo';
}

async function closeDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = undefined;
  }
}

module.exports = { connectDatabase, closeDatabase };

