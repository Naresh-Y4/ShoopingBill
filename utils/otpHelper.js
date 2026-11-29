const crypto = require('crypto');
const bcrypt = require('bcryptjs');

// Random 6-digit code
function generateOtp() {
  return String(crypto.randomInt(100000, 1000000));
}

// The OTP is stored scrambled (hashed), never as plain text
function hashOtp(otp) {
  return bcrypt.hash(otp, 8);
}

function checkOtp(otp, hash) {
  return bcrypt.compare(otp, hash);
}

// ravi@gmail.com becomes ra****@gmail.com
function maskEmail(email) {
  const parts = email.split('@');
  return parts[0].slice(0, 2) + '****@' + parts[1];
}

module.exports = { generateOtp, hashOtp, checkOtp, maskEmail };