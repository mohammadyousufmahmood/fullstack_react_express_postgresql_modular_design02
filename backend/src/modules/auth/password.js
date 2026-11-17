const crypto = require('crypto');
const argon2 = require('argon2');



// npm install argon2

const HASH_OPTIONS = Object.freeze({
  type: argon2.argon2id,
  memoryCost: 2_456,
  timeCost: 5,
  parallelism: 1,
});


let dummyHashPromise = null;


function dummyHash() {
  if (!dummyHashPromise) {
    dummyHashPromise = argon2.hash(crypto.randomBytes(32).toString('hex'), HASH_OPTIONS);
  }
  return dummyHashPromise;
}


function hashPassword(password) {
    return argon2.hash(password, HASH_OPTIONS);
}


async function verifyPassword(hashedPassword, password) {

    try {
        const hash = hashedPassword ?? (await dummyHash());
        const isMatch = await argon2.verify(hash, password);
        return Boolean(isMatch) && isMatch;

    } catch (error) {
        return false;
    }
}


module.exports = {
    hashPassword,
    verifyPassword,
};
