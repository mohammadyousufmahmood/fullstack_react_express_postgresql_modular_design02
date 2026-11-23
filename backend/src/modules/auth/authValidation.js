const AppError = require('../../errors/appError');


const WEAK_PASSWORDS = new Set([
  'password',
  '123456',
  'qwerty',]);


function normalizeEmail(email) {
  if (typeof email !== 'string') {
    throw new AppError(400, 'INVALID_EMAIL', 'Email must be a string');
  }
  const lowerCaseEmail = email.trim().toLowerCase();
  const isValidEmail = lowerCaseEmail.length > 3 && lowerCaseEmail.length < 256
    && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lowerCaseEmail);


    if (!isValidEmail) {
      throw new AppError(400, 'INVALID_EMAIL', 'Invalid email format');
    }


    return lowerCaseEmail;

}


function validatePassword(password , email) {
    if (typeof password !== 'string'  || password.length < 8 || password.length > 128) {
        throw new AppError(400, 'INVALID_PASSWORD', 'Password must be between 8 and 128 characters');
    } 

    if(WEAK_PASSWORDS.has(password.toLowerCase()) || password.toLowerCase().includes(email.toLowerCase())) {
        throw new AppError(400, 'WEAK_PASSWORD', 'Password is too weak, try a different one');
    }

}

function validateLogin(body) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        throw new AppError(400, 'INVALID_LOGIN', 'Invalid login data');
    }

    if( typeof body.email !== 'string' || typeof body.password !== 'string' || body.password.length < 8 || body.password.length > 128) {
        throw new AppError(400, 'INVALID_LOGIN', 'Email and password must be strings and password must be between 8 and 128 characters');
    }


    return {
        email: normalizeEmail(body.email),
        password: body.password,
    };

}


module.exports = {
    normalizeEmail,
    validatePassword,
    validateLogin,
};