const { pool } = require("../../db/pool");
const AppError = require("../../errors/appError");
const {
  findByEmail,
  findActiveById,
  insertUser,
  assignRole,
} = require("../users/usersRepository");
const { hashPassword, verifyPassword } = require("./password");
const { normalizeEmail, validatePassword } = require("./authValidation");

function invalidCredentialsError() {
  return new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password.");
}

async function authenticate(email, password) {
  const user = await findByEmail(email);
  const isPasswordValid = await verifyPassword(user?.password_hash, password);

  if (!user || !isPasswordValid || !user.is_active) {
    throw invalidCredentialsError();
  }

  return {
    id: user.id,
    email: user.email,
    // role: user.role,
    // is_active: user.is_active
  };
}

async function createAccount({ email, password, roleName }) {
  const normalizedEmail = normalizeEmail(email);
  validatePassword(password, normalizedEmail);
  const passwordHash = await hashPassword(password);
  const dbConnection = await pool.connect();

  try {
    dbConnection.query("BEGIN");
    const user = await insertUser(dbConnection, email, passwordHash);
    const assignedRole = await assignRole(dbConnection, user.id, roleName);
    if (!assignedRole) {
      throw new AppError(
        400,
        "ROLE_ASSIGNMENT_FAILED",
        "Failed to assign role to user.",
      );
    }

    dbConnection.query("COMMIT");
    return {
      id: user.id,
      email: user.email,
      role: assignedRole.role,
    };
  } catch (error) {
    dbConnection.query("ROLLBACK");
    if (error.code === "23505") {
      throw new AppError(409, "EMAIL_ALREADY_EXISTS", "Email already exists.");
    }
    throw error;
  } finally {
    dbConnection.release();
  }
}

module.exports = {
  authenticate,
  createAccount,
};
