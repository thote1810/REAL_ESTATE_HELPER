const pool = require('../config/db');

// GET /api/stats/user — current user stats (requires auth)
exports.getUserStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const [listingStats] = await pool.query(
      `SELECT
        SUM(CASE WHEN active = TRUE AND status = 'active' THEN 1 ELSE 0 END) AS published,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN status = 'declined' THEN 1 ELSE 0 END) AS declined,
        SUM(CASE WHEN status = 'draft' OR (active = FALSE AND status IS NULL) THEN 1 ELSE 0 END) AS drafts,
        SUM(CASE WHEN status = 'archived' THEN 1 ELSE 0 END) AS archived,
        COALESCE(SUM(view_count), 0) AS total_views
       FROM listings
       WHERE user_id = ?`,
      [userId]
    );

    const [inquiryStats] = await pool.query(
      `SELECT COUNT(*) AS inquiries_received
       FROM inquiries i
       JOIN listings l ON i.listing_id = l.id
       WHERE l.user_id = ?`,
      [userId]
    );

    const stats = listingStats[0] || {};
    return res.json({
      published: Number(stats.published) || 0,
      pending: Number(stats.pending) || 0,
      declined: Number(stats.declined) || 0,
      drafts: Number(stats.drafts) || 0,
      archived: Number(stats.archived) || 0,
      inquiries_received: Number(inquiryStats[0]?.inquiries_received) || 0,
      total_views: Number(stats.total_views) || 0,
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    return res.status(500).json({ message: 'Server error fetching user stats' });
  }
};

// GET /api/stats/public — no auth required
exports.getPublicStats = async (req, res) => {
  try {
    const [countRows] = await pool.query(
      `SELECT
        COUNT(*) AS total_listings,
        SUM(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 ELSE 0 END) AS new_this_week
       FROM listings
       WHERE active = TRUE AND status = 'active'`
    );

    const [rentRows] = await pool.query(
      `SELECT price
       FROM listings
       WHERE active = TRUE AND status = 'active' AND type = 'rent' AND price > 0
       ORDER BY price ASC`
    );

    let medianRentPrice = 0;
    if (rentRows.length > 0) {
      const prices = rentRows.map((r) => parseFloat(r.price));
      const mid = Math.floor(prices.length / 2);
      medianRentPrice =
        prices.length % 2 !== 0
          ? prices[mid]
          : (prices[mid - 1] + prices[mid]) / 2;
    }

    return res.json({
      total_listings: Number(countRows[0]?.total_listings) || 0,
      new_this_week: Number(countRows[0]?.new_this_week) || 0,
      median_rent_price: Math.round(medianRentPrice),
    });
  } catch (error) {
    console.error('Get public stats error:', error);
    return res.status(500).json({ message: 'Server error fetching public stats' });
  }
};
