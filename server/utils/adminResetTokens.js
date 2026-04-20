import crypto from 'crypto';

const store = new Map();

export function mintResetToken() {
  const token = crypto.randomBytes(24).toString('hex');
  store.set(token, Date.now() + 5 * 60 * 1000);
  return token;
}

export function consumeResetToken(token) {
  if (!token || typeof token !== 'string') return false;
  const exp = store.get(token);
  if (!exp || Date.now() > exp) {
    store.delete(token);
    return false;
  }
  store.delete(token);
  return true;
}
