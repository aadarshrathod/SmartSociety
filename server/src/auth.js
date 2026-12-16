const { randomBytes } = require('node:crypto');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { rateLimit } = require('express-rate-limit');
const User = require('./models/User');

const BCRYPT_COST = 12;
const DUMMY_HASH = bcrypt.hashSync(randomBytes(32).toString('hex'), BCRYPT_COST);
const ISSUER = 'smartsociety-complaint-api';
const AUDIENCE = 'smartsociety-complaints';
const ALGORITHM = 'HS256';

const limitLogin = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { message: 'Too many sign-in attempts. Try again later.' }
});

function validPasswordInput(password) {
  return typeof password === 'string' && password.length > 0 && Buffer.byteLength(password) <= 72;
}

async function login(req, res) {
  const { username, password } = req.body || {};
  const invalid = { message: 'Invalid username or password.' };
  if (typeof username !== 'string' || username.length > 128 || !validPasswordInput(password)) {
    return res.status(401).json(invalid);
  }

  const user = await User.findById(username.trim().toLowerCase()).select('+passwordHash').lean();
  const matches = await bcrypt.compare(password, user?.passwordHash || DUMMY_HASH);
  if (!user || !matches) return res.status(401).json(invalid);

  const token = jwt.sign({}, req.app.locals.jwtSecret, {
    algorithm: ALGORITHM,
    issuer: ISSUER,
    audience: AUDIENCE,
    subject: user._id,
    expiresIn: '30m'
  });
  res.json({ token });
}

async function requireAuth(req, res, next) {
  const unauthorized = { message: 'Sign in to continue.' };
  const token = /^Bearer ([^\s]+)$/i.exec(req.get('Authorization') || '')?.[1];
  if (!token) return res.status(401).json(unauthorized);

  let claims;
  try {
    claims = jwt.verify(token, req.app.locals.jwtSecret, {
      algorithms: [ALGORITHM],
      issuer: ISSUER,
      audience: AUDIENCE,
      maxAge: '30m'
    });
  } catch {
    return res.status(401).json(unauthorized);
  }

  if (typeof claims.sub !== 'string' || !Number.isFinite(claims.exp)) {
    return res.status(401).json(unauthorized);
  }
  const user = await User.findById(claims.sub).lean();
  if (!user || !['resident', 'caretaker'].includes(user.role) || !user.societyId ||
      (user.role === 'resident' && !user.roomNumber)) {
    return res.status(401).json(unauthorized);
  }

  req.user = {
    id: user._id,
    name: user.name,
    role: user.role,
    societyId: user.societyId,
    roomNumber: user.roomNumber
  };
  next();
}

function requireRole(role, message) {
  return (req, res, next) => {
    if (req.user.role !== role) return res.status(403).json({ message });
    next();
  };
}

module.exports = { BCRYPT_COST, validPasswordInput, limitLogin, login, requireAuth, requireRole };
