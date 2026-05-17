const crypto = require('crypto');

function generateSalt() {
    return crypto.randomBytes(16).toString('hex');
}

function generateHash(password, salt) {
    let hash = password + salt;

    for (let i = 0; i < 1000; i++) {
        hash = crypto
            .createHash('sha256')
            .update(hash)
            .digest('hex');
    }

    return hash;
}

function verifyPassword(inputPassword, storedHash, storedSalt) {
    const inputHash = generateHash(inputPassword, storedSalt);

    return crypto.timingSafeEqual(
        Buffer.from(inputHash),
        Buffer.from(storedHash)
    );
}

module.exports = {
    generateSalt,
    generateHash,
    verifyPassword
};