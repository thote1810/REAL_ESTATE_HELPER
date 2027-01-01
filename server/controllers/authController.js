const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { sendOtpEmail } = require('../utils/sendEmail');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret_jwt_real_estate_key_2026';
const OTP_EXPIRY_MINUTES = 5;
const OTP_RESEND_COOLDOWN_SECONDS = 60;
const MAX_OTP_ATTEMPTS = 5;

function generateToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      profile_image: user.profile_image,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function generateOtp() {
  return crypto.randomInt(100000, 1000000).toString();
}

function normalizeEmail(email) {
  return String(email || '').toLowerCase().trim();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 100;
}

async function cleanupExpiredPendingSignups() {
  await pool.query('DELETE FROM pending_signups WHERE expires_at <= NOW()');
}

// Step 1: Validate signup data, store pending signup with hashed password & OTP, send email
exports.sendSignupOtp = async (req, res) => {
  try {
    const { full_name, email, password, role = 'buyer', city = null } = req.body;
    const cleanName = String(full_name || '').trim();
    const cleanEmail = normalizeEmail(email);

    if (!cleanName || !cleanEmail || !password) {
      return res.status(400).json({ message: 'Full name, email, and password are required' });
    }
    if (cleanName.length > 100) {
      return res.status(400).json({ message: 'Full name must be 100 characters or fewer' });
    }
    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters long' });
    }

    const normalizedRole = role === 'seller' ? 'seller' : 'buyer';
    const cleanCity = city ? String(city).trim().slice(0, 100) : null;

    await cleanupExpiredPendingSignups();

    const [existingUsers] = await pool.query('SELECT id FROM users WHERE email = ?', [cleanEmail]);
    if (existingUsers.length > 0) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    // Enforce 60-second cooldown if a pending signup already exists for this email
    const [existingPending] = await pool.query(
      `SELECT id, TIMESTAMPDIFF(SECOND, last_sent_at, NOW()) AS seconds_since_sent
       FROM pending_signups
       WHERE email = ?`,
      [cleanEmail]
    );

    if (existingPending.length > 0) {
      const elapsed = Number(existingPending[0].seconds_since_sent);
      if (elapsed < OTP_RESEND_COOLDOWN_SECONDS) {
        const retryAfter = OTP_RESEND_COOLDOWN_SECONDS - elapsed;
        return res.status(429).json({
          message: `Please wait ${retryAfter} seconds before requesting a new OTP`,
          retryAfter,
        });
      }
    }

    const otp = generateOtp();
    const [passwordHash, otpHash] = await Promise.all([
      bcrypt.hash(password, 10),
      bcrypt.hash(otp, 10),
    ]);

    // Send email before saving/overwriting pending row so failed sends don't lock the user into cooldown
    await sendOtpEmail({ to: cleanEmail, fullName: cleanName, otp });

    await pool.query(
      `INSERT INTO pending_signups (full_name, email, password_hash, role, city, otp_hash, attempts, expires_at, last_sent_at)
       VALUES (?, ?, ?, ?, ?, ?, 0, DATE_ADD(NOW(), INTERVAL ? MINUTE), NOW())
       ON DUPLICATE KEY UPDATE
         full_name = VALUES(full_name),
         password_hash = VALUES(password_hash),
         role = VALUES(role),
         city = VALUES(city),
         otp_hash = VALUES(otp_hash),
         attempts = 0,
         expires_at = VALUES(expires_at),
         last_sent_at = NOW()`,
      [cleanName, cleanEmail, passwordHash, normalizedRole, cleanCity, otpHash, OTP_EXPIRY_MINUTES]
    );

    res.status(200).json({
      message: 'Verification code sent to your email',
      email: cleanEmail,
      expiresInSeconds: OTP_EXPIRY_MINUTES * 60,
      resendCooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
    });
  } catch (error) {
    console.error('sendSignupOtp error:', error);
    const status = error.status || 500;
    const message = error.status === 500 && error.message.includes('Email service')
      ? error.message
      : 'Failed to send verification email. Please check email configuration and try again.';
    res.status(status).json({ message });
  }
};

// Step 2: Resend a fresh 6-digit OTP for an existing pending signup (60s cooldown)
exports.resendSignupOtp = async (req, res) => {
  try {
    const cleanEmail = normalizeEmail(req.body.email);
    if (!cleanEmail || !isValidEmail(cleanEmail)) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }

    await cleanupExpiredPendingSignups();

    const [existingUsers] = await pool.query('SELECT id FROM users WHERE email = ?', [cleanEmail]);
    if (existingUsers.length > 0) {
      await pool.query('DELETE FROM pending_signups WHERE email = ?', [cleanEmail]);
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    const [rows] = await pool.query(
      `SELECT id, full_name, TIMESTAMPDIFF(SECOND, last_sent_at, NOW()) AS seconds_since_sent
       FROM pending_signups
       WHERE email = ?`,
      [cleanEmail]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        message: 'Signup session expired or not found. Please submit the signup form again.',
      });
    }

    const pending = rows[0];
    const elapsed = Number(pending.seconds_since_sent);
    if (elapsed < OTP_RESEND_COOLDOWN_SECONDS) {
      const retryAfter = OTP_RESEND_COOLDOWN_SECONDS - elapsed;
      return res.status(429).json({
        message: `Please wait ${retryAfter} seconds before resending the OTP`,
        retryAfter,
      });
    }

    const otp = generateOtp();
    const otpHash = await bcrypt.hash(otp, 10);

    await sendOtpEmail({ to: cleanEmail, fullName: pending.full_name, otp });

    await pool.query(
      `UPDATE pending_signups
       SET otp_hash = ?,
           attempts = 0,
           expires_at = DATE_ADD(NOW(), INTERVAL ? MINUTE),
           last_sent_at = NOW()
       WHERE id = ?`,
      [otpHash, OTP_EXPIRY_MINUTES, pending.id]
    );

    res.status(200).json({
      message: 'A new verification code has been sent to your email',
      email: cleanEmail,
      expiresInSeconds: OTP_EXPIRY_MINUTES * 60,
      resendCooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
    });
  } catch (error) {
    console.error('resendSignupOtp error:', error);
    res.status(500).json({ message: 'Failed to resend verification email. Please try again.' });
  }
};

// Step 3: Verify OTP and create the user in `users` ONLY if valid
exports.verifySignupOtp = async (req, res) => {
  try {
    const cleanEmail = normalizeEmail(req.body.email);
    const cleanOtp = String(req.body.otp || '').trim();

    if (!cleanEmail || !/^\d{6}$/.test(cleanOtp)) {
      return res.status(400).json({ message: 'Please enter a valid 6-digit verification code' });
    }

    await cleanupExpiredPendingSignups();

    const [rows] = await pool.query(
      `SELECT id, full_name, email, password_hash, role, city, otp_hash, attempts, expires_at
       FROM pending_signups
       WHERE email = ?`,
      [cleanEmail]
    );

    if (rows.length === 0) {
      return res.status(400).json({
        message: 'Verification code expired or not found. Please sign up again.',
      });
    }

    const pending = rows[0];

    if (pending.attempts >= MAX_OTP_ATTEMPTS) {
      await pool.query('DELETE FROM pending_signups WHERE id = ?', [pending.id]);
      return res.status(429).json({
        message: 'Too many invalid attempts. Please restart signup to get a new code.',
      });
    }

    const isOtpValid = await bcrypt.compare(cleanOtp, pending.otp_hash);
    if (!isOtpValid) {
      const nextAttempts = pending.attempts + 1;
      if (nextAttempts >= MAX_OTP_ATTEMPTS) {
        await pool.query('DELETE FROM pending_signups WHERE id = ?', [pending.id]);
        return res.status(429).json({
          message: 'Maximum wrong attempts reached (5/5). Please restart signup to request a new code.',
        });
      }

      await pool.query('UPDATE pending_signups SET attempts = ? WHERE id = ?', [
        nextAttempts,
        pending.id,
      ]);

      const remaining = MAX_OTP_ATTEMPTS - nextAttempts;
      return res.status(400).json({
        message: `Invalid verification code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`,
      });
    }

    // Double-check email is still not registered (race condition guard)
    const [existingUsers] = await pool.query('SELECT id FROM users WHERE email = ?', [cleanEmail]);
    if (existingUsers.length > 0) {
      await pool.query('DELETE FROM pending_signups WHERE id = ?', [pending.id]);
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
      pending.full_name
    )}&background=7F57F1&color=fff`;

    let result;
    try {
      [result] = await pool.query(
        'INSERT INTO users (full_name, name, email, password, profile_image, avatar, role, city) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [
          pending.full_name,
          pending.full_name,
          pending.email,
          pending.password_hash,
          defaultAvatar,
          defaultAvatar,
          pending.role,
          pending.city,
        ]
      );
    } catch (insertErr) {
      if (insertErr.code === 'ER_DUP_ENTRY') {
        await pool.query('DELETE FROM pending_signups WHERE id = ?', [pending.id]);
        return res.status(400).json({ message: 'An account with this email already exists' });
      }
      throw insertErr;
    }

    await pool.query('DELETE FROM pending_signups WHERE id = ?', [pending.id]);

    const [createdRows] = await pool.query(
      `SELECT id,
              COALESCE(full_name, name) AS full_name,
              email,
              COALESCE(profile_image, avatar) AS profile_image,
              role,
              city,
              COALESCE(created_at, createdAt) AS created_at
       FROM users WHERE id = ?`,
      [result.insertId]
    );

    const user = createdRows[0] || {
      id: result.insertId,
      full_name: pending.full_name,
      email: pending.email,
      profile_image: defaultAvatar,
      role: pending.role,
      city: pending.city,
      created_at: new Date(),
    };

    const token = generateToken(user);
    res.status(201).json({ token, user });
  } catch (error) {
    console.error('verifySignupOtp error:', error);
    res.status(500).json({ message: 'Server error verifying code' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const cleanEmail = normalizeEmail(email);
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [cleanEmail]);
    if (rows.length === 0) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
      user.full_name || user.name || 'User'
    )}&background=7F57F1&color=fff`;

    const userData = {
      id: user.id,
      email: user.email,
      full_name: user.full_name || user.name || 'User',
      name: user.full_name || user.name || 'User',
      profile_image: user.profile_image || user.avatar || defaultAvatar,
      role: user.role || 'buyer',
      city: user.city || null,
      created_at: user.created_at || user.createdAt,
    };

    const token = generateToken(userData);
    res.json({ token, user: userData });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
};

exports.getMe = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id,
              COALESCE(full_name, name) AS full_name,
              COALESCE(name, full_name) AS name,
              email,
              COALESCE(profile_image, avatar) AS profile_image,
              role,
              city,
              COALESCE(created_at, createdAt) AS created_at
       FROM users WHERE id = ?`,
      [req.user.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('getMe error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
