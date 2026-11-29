const express = require('express');
const db = require('../db');
const { sendOtpEmail } = require('../mailer');
const { generateOtp, hashOtp, checkOtp, maskEmail } = require('../utils/otpHelper');

const router = express.Router();
const MAX_ATTEMPTS = 3;

async function findCustomer(mobile) {
  const [rows] = await db.query('SELECT * FROM customers WHERE mobile = ?', [mobile]);
  return rows[0];
}

// Send an OTP to the customer's email
router.post('/send', async (req, res) => {
  try {
    const customer = await findCustomer((req.body.mobile || '').trim());
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found. Add the customer first.' });
    }

    // An OTP made in the last 30 seconds is still unused: ask the owner to wait
    const [recent] = await db.query(
      `SELECT id FROM otp_codes
       WHERE email = ? AND used = 0 AND expires_at > DATE_ADD(NOW(), INTERVAL 270 SECOND)`,
      [customer.email]
    );
    if (recent.length > 0) {
      return res.status(429).json({ error: 'An OTP was just sent. Wait 30 seconds and try again.' });
    }

    const otp = generateOtp();
    const demo = process.env.OTP_DEMO === 'true';

    if (demo) {
      console.log('DEMO OTP for ' + customer.email + ': ' + otp);
    } else {
      await sendOtpEmail(customer.email, otp, req.session.owner.shop_name);
    }

    // Cancel older codes, then save the new one (hashed, valid 5 minutes)
    await db.query('UPDATE otp_codes SET used = 1 WHERE email = ? AND used = 0', [customer.email]);
    await db.query(
      'INSERT INTO otp_codes (email, otp_hash, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 5 MINUTE))',
      [customer.email, await hashOtp(otp)]
    );

    const result = { message: 'OTP sent to ' + maskEmail(customer.email) };
    if (demo) result.demoOtp = otp;
    res.json(result);
  } catch (err) {
    console.error('OTP send error:', err.message);
    res.status(500).json({ error: 'Could not send the email. Check EMAIL_USER and EMAIL_PASS in .env' });
  }
});

// Check the OTP typed by the owner
router.post('/verify', async (req, res) => {
  try {
    const otp = (req.body.otp || '').trim();
    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({ error: 'Enter the 6-digit OTP' });
    }

    const customer = await findCustomer((req.body.mobile || '').trim());
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    const [codes] = await db.query(
      `SELECT * FROM otp_codes
       WHERE email = ? AND used = 0 AND expires_at > NOW()
       ORDER BY id DESC LIMIT 1`,
      [customer.email]
    );
    if (codes.length === 0) {
      return res.status(400).json({ error: 'OTP expired or not sent. Send a new OTP.' });
    }

    const code = codes[0];

    if (code.attempts >= MAX_ATTEMPTS) {
      await db.query('UPDATE otp_codes SET used = 1 WHERE id = ?', [code.id]);
      return res.status(429).json({ error: 'Too many wrong attempts. Send a new OTP.' });
    }

    const correct = await checkOtp(otp, code.otp_hash);
    if (!correct) {
      await db.query('UPDATE otp_codes SET attempts = attempts + 1 WHERE id = ?', [code.id]);
      const left = MAX_ATTEMPTS - (code.attempts + 1);
      const text = left > 0 ? 'Wrong OTP. ' + left + ' attempt(s) left.' : 'Wrong OTP. Send a new OTP.';
      return res.status(400).json({ error: text });
    }

    await db.query('UPDATE otp_codes SET used = 1 WHERE id = ?', [code.id]);
    await db.query('UPDATE customers SET verified = 1 WHERE id = ?', [customer.id]);

    // The billing page will check this before saving a bill
    req.session.verifiedCustomerId = customer.id;

    res.json({ message: 'Customer verified', customerId: customer.id });
  } catch (err) {
    res.status(500).json({ error: 'Could not verify OTP' });
  }
});

module.exports = router;