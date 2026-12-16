const { readFileSync } = require('node:fs');

function readSecretFile(filename, label) {
  try {
    const value = readFileSync(filename, 'utf8').trim();
    if (value) return value;
  } catch {
    throw new Error(`Unable to read ${label} file.`);
  }
  throw new Error(`${label} file is empty.`);
}

function readJwtSecret() {
  const { JWT_SECRET, JWT_SECRET_FILE } = process.env;
  if (JWT_SECRET && JWT_SECRET_FILE) {
    throw new Error('Set only one of JWT_SECRET and JWT_SECRET_FILE.');
  }
  const secret = JWT_SECRET_FILE ? readSecretFile(JWT_SECRET_FILE, 'JWT secret') : JWT_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error('Set a random JWT secret of at least 32 bytes.');
  }
  return secret;
}

module.exports = { readSecretFile, readJwtSecret };
