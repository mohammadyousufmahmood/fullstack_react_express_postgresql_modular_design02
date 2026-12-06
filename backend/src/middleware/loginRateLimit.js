const AppError = require("../errors/appError");
const { env } = require("../config/env");

function createLoginRateLimiter(options = {}) {
  const max = options.max ?? env.loginRateLimitMax;
  const windowMs = options.windowMs ?? env.loginRateLimitWindowMs;
  const hits = new Map(); // This is where the rate limiter stores the login attempt counters.

  return function loginRateLimiter(req, res, next) {

      const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const key = `${req.ip}|${email}`;
    const now = Date.now();
    let entry = hits.get(key);

    if(!entry || entry.expiresAt <= now) {
      entry = { count: 0, expiresAt: now + windowMs };
      hits.set(key, entry);
    }

    entry.count++;

    if(hits.size > 10_000) {
      for (const [k, v] of hits) {
        if(v.expiresAt <= now) {
          hits.delete(k);
        }
      }
    }


    if (entry.count > max) {
      next(new AppError(429, 'TOO_MANY_REQUESTS', 'Too many login attempts. Try again later.'));
      return;
    }

    next();
  };


}


module.exports = createLoginRateLimiter;
