const AppError = require("../errors/appError");
const { findActiveById } = require('../modules/users/usersRepository');
const { destroySessionState } = require('../modules/auth/sessionState');
const { SESSION_COOKIE_NAME,clearSessionOptions } = require('../session');

async function requireAuth(req, res, next) {
  try {
    if(!req.session?.userId) {
      throw new AppError(401, "UNAUTHENTICATED", "Authentication required");
    }

    const user = await findActiveById(req.session.userId);
    if(!user) {
        await destroySessionState(req);
        res.clearCookie(SESSION_COOKIE_NAME, clearSessionOptions());
              throw new AppError(401, 'UNAUTHENTICATED', 'Authentication required');
    }

    req.user = {id: user.id, email: user.email};
    next();

  } catch (err) {
    next(new AppError(401, "UNAUTHENTICATED", "Authentication required"));
  }
}


module.exports = requireAuth;
