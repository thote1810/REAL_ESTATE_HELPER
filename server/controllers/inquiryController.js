const pool = require('../config/db');
const { sendInquiryEmail } = require('../utils/sendEmail');

// Simple in-memory rate limit: last successful inquiry timestamp per user/IP
const lastInquiryBySender = new Map();
const RATE_LIMIT_MS = 60 * 1000;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/listings/:id/inquiries (authenticated users only)
exports.createInquiry = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: 'Please sign in to send a message to the owner' });
    }

    const listingId = parseInt(req.params.id, 10);
    if (!listingId || Number.isNaN(listingId)) {
      return res.status(400).json({ message: 'Valid listing ID is required' });
    }

    // Rate limit check per logged-in user (falls back to IP)
    const senderKey = `user:${req.user.id}`;
    const now = Date.now();
    const lastTime = lastInquiryBySender.get(senderKey);
    if (lastTime && now - lastTime < RATE_LIMIT_MS) {
      const waitSeconds = Math.ceil((RATE_LIMIT_MS - (now - lastTime)) / 1000);
      return res.status(429).json({
        message: `Please wait ${waitSeconds} seconds before sending another inquiry`,
      });
    }

    const { phone = null, message, tour_window = null } = req.body;
    const cleanMessage = String(message || '').trim();
    const cleanPhone = phone ? String(phone).trim() : null;
    const cleanTourWindow = tour_window ? String(tour_window).trim() : null;

    if (cleanMessage.length < 10) {
      return res.status(400).json({ message: 'Message must be at least 10 characters' });
    }

    // Look up listing and its owner's email
    const [listingRows] = await pool.query(
      `SELECT l.id, l.user_id, l.title, l.address,
              COALESCE(NULLIF(u.email, ''), NULLIF(l.created_by, '')) AS owner_email,
              COALESCE(NULLIF(u.full_name, ''), NULLIF(u.name, ''), NULLIF(l.full_name, ''), 'Property Owner') AS owner_name
       FROM listings l
       LEFT JOIN users u ON l.user_id = u.id
       WHERE l.id = ?`,
      [listingId]
    );
    if (listingRows.length === 0) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    const listing = listingRows[0];
    if (listing.user_id === req.user.id) {
      return res.status(400).json({ message: 'You cannot send an inquiry to your own listing' });
    }

    const ownerEmail = String(listing.owner_email || '').trim().toLowerCase();
    if (!ownerEmail || !EMAIL_REGEX.test(ownerEmail)) {
      return res.status(400).json({ message: 'Listing owner does not have a valid email address' });
    }

    // Always derive sender name and email from the authenticated user's account (locked, non-editable)
    const [senderRows] = await pool.query(
      `SELECT id,
              COALESCE(NULLIF(full_name, ''), NULLIF(name, ''), 'User') AS full_name,
              email
       FROM users
       WHERE id = ?`,
      [req.user.id]
    );
    if (senderRows.length === 0) {
      return res.status(401).json({ message: 'Sender account not found. Please sign in again.' });
    }

    const sender = senderRows[0];
    const senderName = String(sender.full_name || 'User').trim();
    const senderEmail = String(sender.email || '').trim().toLowerCase();
    if (!senderEmail || !EMAIL_REGEX.test(senderEmail)) {
      return res.status(400).json({ message: 'Your account does not have a valid email address' });
    }

    // Send email FIRST: if email delivery fails, do NOT save the inquiry to the DB
    try {
      await sendInquiryEmail({
        to: ownerEmail,
        ownerName: listing.owner_name,
        listingTitle: listing.title || listing.address,
        listingAddress: listing.address,
        senderName,
        senderEmail,
        phone: cleanPhone,
        tourWindow: cleanTourWindow,
        message: cleanMessage,
      });
    } catch (emailError) {
      console.error('Send inquiry email error:', emailError);
      const messageText =
        emailError.status === 500 && emailError.message.includes('Email service')
          ? emailError.message
          : 'Failed to deliver email to the property owner. Your inquiry was not saved. Please check email configuration and try again.';
      return res.status(emailError.status || 500).json({ message: messageText });
    }

    const [result] = await pool.query(
      `INSERT INTO inquiries (listing_id, sender_user_id, name, email, phone, message, tour_window)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        listingId,
        sender.id,
        senderName,
        senderEmail,
        cleanPhone,
        cleanMessage,
        cleanTourWindow,
      ]
    );

    lastInquiryBySender.set(senderKey, now);

    return res.status(201).json({
      id: result.insertId,
      message: 'Message emailed to the property owner successfully',
    });
  } catch (error) {
    console.error('Create inquiry error:', error);
    return res.status(500).json({ message: 'Server error sending inquiry' });
  }
};

// GET /api/listings/:id/inquiries (listing owner only)
exports.getListingInquiries = async (req, res) => {
  try {
    const listingId = parseInt(req.params.id, 10);
    if (!listingId || Number.isNaN(listingId)) {
      return res.status(400).json({ message: 'Valid listing ID is required' });
    }

    const [listingRows] = await pool.query('SELECT user_id FROM listings WHERE id = ?', [listingId]);
    if (listingRows.length === 0) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    if (listingRows[0].user_id !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized: only the listing owner can view inquiries' });
    }

    const [inquiries] = await pool.query(
      `SELECT id, listing_id, sender_user_id, name, email, phone, message, tour_window, created_at, read_at
       FROM inquiries
       WHERE listing_id = ?
       ORDER BY created_at DESC`,
      [listingId]
    );

    return res.json(inquiries);
  } catch (error) {
    console.error('Get listing inquiries error:', error);
    return res.status(500).json({ message: 'Server error fetching inquiries' });
  }
};
