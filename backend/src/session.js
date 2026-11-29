const session = require("express-session");
const PgSession = require("connect-pg-simple")(session);
const { pool } = require("./db/pool");
const { env } = require("./config/env");
const logger = require("./lib/logger");

const SESSION_COOKIE_NAME = "sid";

function sessionOptions() {
  return {
    httpOnly: true, // Ensures the cookie is not accessible via JavaScript
    secure: env.NODE_ENV === "production", // Ensures the cookie is only sent over HTTPS in production
    sameSite: "lax", // Allows certain cross-site navigations. Cross-Site Request Forgery (CSRF)
    path: "/", // Cookie is valid for the entire domain
    maxAge: env.sessionMaxAgeMs, 
  }
}

function clearSessionOptions() {
  const {maxAge, ...options} = sessionOptions();
  return options;
}

function createSessionMiddleware() {
  const sessionStore = new PgSession({
    pool: pool,
    tableName: "sessions", 
    createTableIfMissing: false,
    pruneSessionInterval:  env.sessionPruneIntervalSeconds, // 	Periodically removes expired sessions
    error: (...args) => {
      logger.error("Session store error:", {
        message: args.map( arg => (arg instanceof Error ? arg.message : String(arg))).join(" "),
      });
    }
  });

  const middleware = session({
    store: sessionStore,
    name: SESSION_COOKIE_NAME,
    secret: env.sessionSecret,
    resave: false, // Avoids re-saving session if it hasn't changed
    saveUninitialized: false, // Avoids saving uninitialized sessions
    cookie: sessionOptions(),
  });

  return middleware;
}

module.exports = {
  SESSION_COOKIE_NAME,
  sessionOptions,
  clearSessionOptions,
  createSessionMiddleware,
};
