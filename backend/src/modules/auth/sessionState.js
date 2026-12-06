const crypto = require('crypto');


function regenerateSessionState(request) {
    return new Promise((resolve, reject) => {
        // request.session.regenerate((err) => ( err ? reject(err) : resolve(crypto.randomBytes(16).toString('hex'))));
        request.session.regenerate((err) => ( err ? reject(err) : resolve()));
    });
}


function destroySessionState(request) {
    return new Promise((resolve, reject) => {
        if (!request.session) {
            resolve();
            return;
        }
        request.session.destroy((err) => ( err ? reject(err) : resolve()));
    });

}


function issueCSRFToken(request) {
    const token = crypto.randomBytes(32).toString('base64url');
    request.session.csrfToken = token;
    return token;
}


module.exports = {
    regenerateSessionState,
    destroySessionState,
    issueCSRFToken
};