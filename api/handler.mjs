import app from '../server/src/app.js';
import { readJwtSecret } from '../server/src/config.js';
import { connectDatabase, closeDatabase } from '../server/src/db.js';
import Complaint from '../server/src/models/Complaint.js';
import User from '../server/src/models/User.js';

export const config = { helpers: false };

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

export default async function handler(req, res) {
  initialization ??= initialize().catch((error) => {
    initialization = undefined;
    console.error('SmartSociety API initialization failed.', error.name);
    throw error;
  });

  try {
    await initialization;
  } catch {
    res.statusCode = 503;
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ message: 'The complaint service is temporarily unavailable.' }));
    return;
  }

  // Reconstruct the Express URL when the runtime supplies the rewrite destination.
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/api/handler' && url.searchParams.has('__expressPath')) {
    const path = url.searchParams.get('__expressPath').split('/').map(encodeURIComponent).join('/');
    url.searchParams.delete('__expressPath');
    req.url = `/api/${path}${url.search}`;
  }

  return app(req, res);
}
