const express = require('express');
const app = require('./app');
const { readJwtSecret } = require('./config');
const { connectDatabase, closeDatabase } = require('./db');
const Complaint = require('./models/Complaint');
const User = require('./models/User');

const handler = express();
handler.disable('x-powered-by');

let initialization;

if (process.env.VERCEL === '1') app.set('trust proxy', 1);

async function initialize() {
  if (!process.env.MONGODB_URI?.trim()) throw new Error('MONGODB_URI is required.');
  const jwtSecret = readJwtSecret();
  try {
    await connectDatabase({ allowEphemeral: false, requireAuthentication: true });
    await Promise.all([User.init(), Complaint.init()]);
    app.locals.jwtSecret = jwtSecret;
  } catch (error) {
    await closeDatabase();
    throw error;
  }
}

handler.use(async (req, res, next) => {
  initialization ??= initialize().catch((error) => {
    initialization = undefined;
    console.error('SmartSociety API initialization failed.', error.name);
    throw error;
  });

  try {
    await initialization;
  } catch {
    res.set('Cache-Control', 'no-store');
    res.status(503).json({ message: 'The complaint service is temporarily unavailable.' });
    return;
  }

  // Reconstruct the Express URL when the runtime supplies the rewrite destination.
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/api/handler' && url.searchParams.has('__expressPath')) {
    const path = url.searchParams.get('__expressPath').split('/').map(encodeURIComponent).join('/');
    url.searchParams.delete('__expressPath');
    req.url = `/api/${path}${url.search}`;
  }

  next();
});

handler.use(app);

module.exports = handler;
