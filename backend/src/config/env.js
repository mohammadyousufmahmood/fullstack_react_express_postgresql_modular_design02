const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "../../.env"), quiet: true });

function required(key) {
  const value = process.env[key];
  if (value === undefined || value === null || value.trim() === "") {
    throw new Error(`Environment variable not found: ${key}`);
  }
  return value;
}

function number(key, fallback) {
  const rawValue = process.env[key];
  if (rawValue === undefined || rawValue === null || rawValue.trim() === "") {
    if (fallback !== undefined) {
      return fallback;
    }
  }

  const value = Number(rawValue);
  if (!Number.isInteger(value) || isNaN(value)) {
    throw new Error(`Environment variable is not a valid integer: ${key}`);
  }

  return value;
}


function boolean(key, fallback) {
  const rawValue = process.env[key];
  if (rawValue.trim().toLocaleLowerCase() === "true") {
      return true;
    }

    return false;
}

const nodeEnv = process.env.NODE_ENV || "development";
const  port = number("PORT", 3000);
const sessionSecret = required("SESSION_SECRET");
const sessionMaxAgeMs = number('SESSION_MAX_AGE_MS', 8 * 60 * 60 * 1000);
const loginRateLimitMax = integer('LOGIN_RATE_LIMIT_MAX', 10);
const loginRateLimitWindowMs = integer('LOGIN_RATE_LIMIT_WINDOW_MS', 15 * 60 * 1000);

if (port < 0 || port > 65535) {
  throw new Error(`Environment variable PORT is out of range: ${port}`);
}

if (sessionSecret.length < 32) {
  throw new Error(`Environment variable SESSION_SECRET must be at least 32 characters long`);
}

if ( nodeEnv === "production" && ( sessionSecret === "default_session_secret" || sessionSecret === "default_session_secret_32_characters_long")) {
  throw new Error(`Environment variable SESSION_SECRET must be changed in production`);
}



if (loginRateLimitMax < 1 || loginRateLimitWindowMs < 1_000) {
  throw new Error('Login rate limit settings are too small');
}

const env = Object.freeze({
  nodeEnv,
  port,
  isProduction: nodeEnv === "production",
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  db: Object.freeze({
    host: required("DB_HOST"),
    port: number("DB_PORT", 5432),
    user: required("DB_USER"),
    password: required("DB_PASSWORD"),
    name: required("DB_NAME"),
  }),
  sessionSecret,
  sessionMaxAgeMs,
  sessionPruneIntervalSeconds: number("SESSION_PRUNE_INTERVAL_SECONDS", 60 * 60), // Default: 1 hour
  loginRateLimitMax,
  loginRateLimitWindowMs,
  trustProxy: boolean("TRUST_PROXY", false),
});


module.exports = { env };