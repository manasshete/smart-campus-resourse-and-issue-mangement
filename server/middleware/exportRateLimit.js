/** Simple in-memory rate limit for CSV exports: 10/hour per admin user id. */
const buckets = new Map();

const WINDOW_MS = 60 * 60 * 1000;
const MAX = 10;

export function exportRateLimit(req, res, next) {
  const uid = req.user?.id || 'anon';
  const now = Date.now();
  let b = buckets.get(uid);
  if (!b || now > b.resetAt) {
    b = { count: 0, resetAt: now + WINDOW_MS };
    buckets.set(uid, b);
  }
  if (b.count >= MAX) {
    return res.status(429).json({
      success: false,
      error: 'Export rate limit exceeded (10 per hour). Try again later.',
    });
  }
  b.count += 1;
  next();
}
