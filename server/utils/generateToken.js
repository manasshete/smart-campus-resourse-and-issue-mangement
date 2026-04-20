import jwt from 'jsonwebtoken';

function requireSecret(name, value) {
  if (!value || typeof value !== 'string') {
    throw Object.assign(new Error(`${name} is missing. Add it to server/.env`), {
      statusCode: 500,
    });
  }
}

export function generateAccessToken(payload) {
  requireSecret('JWT_SECRET', process.env.JWT_SECRET);
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '15m',
  });
}

export function generateRefreshToken(payload) {
  requireSecret('JWT_REFRESH_SECRET', process.env.JWT_REFRESH_SECRET);
  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.REFRESH_TOKEN_EXPIRE || '7d',
  });
}

export function verifyAccessToken(token) {
  requireSecret('JWT_SECRET', process.env.JWT_SECRET);
  return jwt.verify(token, process.env.JWT_SECRET);
}

export function verifyRefreshToken(token) {
  requireSecret('JWT_REFRESH_SECRET', process.env.JWT_REFRESH_SECRET);
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
}
