const pool = require('../config/db');
const { sendListingStatusEmail } = require('../utils/sendEmail');

const ALLOWED_STATUS_FILTERS = new Set(['pending', 'active', 'declined', 'draft', 'archived', 'all']);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// GET /api/admin/stats
exports.getAdminStats = async (req, res) => {
  try {
    const [listingRows] = await pool.query(
      `SELECT
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN status = 'active' AND active = TRUE THEN 1 ELSE 0 END) AS approved,
        SUM(CASE WHEN status = 'declined' THEN 1 ELSE 0 END) AS declined,
        SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) AS drafts,
        SUM(CASE WHEN status = 'archived' THEN 1 ELSE 0 END) AS archived,
        COUNT(*) AS total_listings
       FROM listings`
    );

    const [userRows] = await pool.query('SELECT COUNT(*) AS total_users FROM users');
    const lStats = listingRows[0] || {};

    return res.json({
      pending: Number(lStats.pending) || 0,
      approved: Number(lStats.approved) || 0,
      declined: Number(lStats.declined) || 0,
      drafts: Number(lStats.drafts) || 0,
      archived: Number(lStats.archived) || 0,
      total_listings: Number(lStats.total_listings) || 0,
      total_users: Number(userRows[0]?.total_users) || 0,
    });
  } catch (error) {
    console.error('getAdminStats error:', error);
    return res.status(500).json({ message: 'Server error fetching admin stats' });
  }
};

// GET /api/admin/listings?status=pending|active|declined|draft|archived|all&search=
exports.getAdminListings = async (req, res) => {
  try {
    const rawStatus = String(req.query.status || 'pending').toLowerCase();
    const statusFilter = ALLOWED_STATUS_FILTERS.has(rawStatus) ? rawStatus : 'pending';
    const search = String(req.query.search || '').trim();

    let whereClause = 'WHERE 1=1';
    const params = [];

    if (statusFilter !== 'all') {
      whereClause += ' AND l.status = ?';
      params.push(statusFilter);
    }

    if (search.length > 0) {
      const term = `%${search}%`;
      whereClause += ' AND (l.title LIKE ? OR l.address LIKE ? OR u.email LIKE ? OR u.full_name LIKE ?)';
      params.push(term, term, term, term);
    }

    const [rows] = await pool.query(
      `SELECT l.*,
              COALESCE(NULLIF(u.full_name, ''), NULLIF(u.name, ''), NULLIF(l.full_name, ''), 'Property Owner') AS owner_name,
              COALESCE(NULLIF(u.email, ''), NULLIF(l.created_by, '')) AS owner_email,
              COALESCE(u.profile_image, u.avatar, l.profile_image) AS owner_profile_image,
              (SELECT JSON_ARRAYAGG(JSON_OBJECT('id', li.id, 'url', CONCAT('/api/images/', li.id)))
               FROM listing_images li WHERE li.listing_id = l.id) AS images
       FROM listings l
       LEFT JOIN users u ON l.user_id = u.id
       ${whereClause}
       ORDER BY
         CASE WHEN l.status = 'pending' THEN 0 ELSE 1 END,
         l.created_at DESC,
         l.id DESC`,
      params
    );

    const listings = rows.map((row) => ({
      ...row,
      price: parseFloat(row.price),
      images: Array.isArray(row.images) ? row.images : (row.images ? JSON.parse(row.images) : []),
    }));

    return res.json(listings);
  } catch (error) {
    console.error('getAdminListings error:', error);
    return res.status(500).json({ message: 'Server error fetching listings for review' });
  }
};

// PATCH /api/admin/listings/:id/approve
exports.approveListing = async (req, res) => {
  try {
    const listingId = parseInt(req.params.id, 10);
    if (!listingId || Number.isNaN(listingId)) {
      return res.status(400).json({ message: 'Valid listing ID is required' });
    }

    const [rows] = await pool.query(
      `SELECT l.id, l.title, l.address, l.status,
              COALESCE(NULLIF(u.email, ''), NULLIF(l.created_by, '')) AS owner_email,
              COALESCE(NULLIF(u.full_name, ''), NULLIF(u.name, ''), NULLIF(l.full_name, ''), 'Property Owner') AS owner_name
       FROM listings l
       LEFT JOIN users u ON l.user_id = u.id
       WHERE l.id = ?`,
      [listingId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    const listing = rows[0];

    await pool.query(
      `UPDATE listings
       SET status = 'active',
           active = TRUE,
           rejection_reason = NULL,
           reviewed_by = ?,
           reviewed_at = NOW()
       WHERE id = ?`,
      [req.user.id, listingId]
    );

    let emailSent = false;
    let emailError = null;
    const ownerEmail = String(listing.owner_email || '').trim();
    if (EMAIL_REGEX.test(ownerEmail)) {
      try {
        await sendListingStatusEmail({
          to: ownerEmail,
          ownerName: listing.owner_name,
          listingTitle: listing.title || listing.address,
          listingAddress: listing.address,
          status: 'active',
        });
        emailSent = true;
      } catch (err) {
        console.error('Approve listing email error:', err.message);
        emailError = 'Listing approved, but failed to send email notification to the owner.';
      }
    }

    return res.json({
      message: emailSent
        ? 'Listing approved and owner notified via email'
        : 'Listing approved and is now live',
      id: listingId,
      status: 'active',
      active: true,
      emailSent,
      warning: emailError,
    });
  } catch (error) {
    console.error('approveListing error:', error);
    return res.status(500).json({ message: 'Server error approving listing' });
  }
};

// PATCH /api/admin/listings/:id/decline
exports.declineListing = async (req, res) => {
  try {
    const listingId = parseInt(req.params.id, 10);
    if (!listingId || Number.isNaN(listingId)) {
      return res.status(400).json({ message: 'Valid listing ID is required' });
    }

    const reason = String(req.body.reason || '').trim();
    if (reason.length < 5) {
      return res.status(400).json({
        message: 'A decline reason (at least 5 characters) is required',
      });
    }
    if (reason.length > 1000) {
      return res.status(400).json({
        message: 'Decline reason must be 1000 characters or fewer',
      });
    }

    const [rows] = await pool.query(
      `SELECT l.id, l.title, l.address, l.status,
              COALESCE(NULLIF(u.email, ''), NULLIF(l.created_by, '')) AS owner_email,
              COALESCE(NULLIF(u.full_name, ''), NULLIF(u.name, ''), NULLIF(l.full_name, ''), 'Property Owner') AS owner_name
       FROM listings l
       LEFT JOIN users u ON l.user_id = u.id
       WHERE l.id = ?`,
      [listingId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    const listing = rows[0];

    await pool.query(
      `UPDATE listings
       SET status = 'declined',
           active = FALSE,
           rejection_reason = ?,
           reviewed_by = ?,
           reviewed_at = NOW()
       WHERE id = ?`,
      [reason, req.user.id, listingId]
    );

    let emailSent = false;
    let emailError = null;
    const ownerEmail = String(listing.owner_email || '').trim();
    if (EMAIL_REGEX.test(ownerEmail)) {
      try {
        await sendListingStatusEmail({
          to: ownerEmail,
          ownerName: listing.owner_name,
          listingTitle: listing.title || listing.address,
          listingAddress: listing.address,
          status: 'declined',
          rejectionReason: reason,
        });
        emailSent = true;
      } catch (err) {
        console.error('Decline listing email error:', err.message);
        emailError = 'Listing declined, but failed to send email notification to the owner.';
      }
    }

    return res.json({
      message: emailSent
        ? 'Listing declined and owner notified via email'
        : 'Listing declined',
      id: listingId,
      status: 'declined',
      active: false,
      rejection_reason: reason,
      emailSent,
      warning: emailError,
    });
  } catch (error) {
    console.error('declineListing error:', error);
    return res.status(500).json({ message: 'Server error declining listing' });
  }
};
