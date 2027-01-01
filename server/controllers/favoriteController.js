const pool = require('../config/db');

// POST /api/favorites/:listingId — toggle (add if not exists, remove if exists)
exports.toggleFavorite = async (req, res) => {
  try {
    const listingId = parseInt(req.params.listingId, 10);
    const userId = req.user.id;

    if (!listingId || Number.isNaN(listingId)) {
      return res.status(400).json({ message: 'Valid listing ID is required' });
    }

    const [listingRows] = await pool.query('SELECT id FROM listings WHERE id = ?', [listingId]);
    if (listingRows.length === 0) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    const [existing] = await pool.query(
      'SELECT id FROM favorites WHERE user_id = ? AND listing_id = ?',
      [userId, listingId]
    );

    if (existing.length > 0) {
      await pool.query('DELETE FROM favorites WHERE id = ?', [existing[0].id]);
      return res.json({ favorited: false });
    }

    await pool.query('INSERT INTO favorites (user_id, listing_id) VALUES (?, ?)', [userId, listingId]);
    return res.json({ favorited: true });
  } catch (error) {
    console.error('Toggle favorite error:', error);
    return res.status(500).json({ message: 'Server error toggling favorite' });
  }
};

// GET /api/favorites — list user's favorites with full listing data
exports.getFavorites = async (req, res) => {
  try {
    const userId = req.user.id;
    const [rows] = await pool.query(
      `SELECT l.*,
        f.created_at AS favorited_at,
        (SELECT JSON_ARRAYAGG(JSON_OBJECT('id', li.id, 'url', CONCAT('/api/images/', li.id)))
         FROM listing_images li WHERE li.listing_id = l.id) AS images
       FROM favorites f
       JOIN listings l ON f.listing_id = l.id
       WHERE f.user_id = ?
       ORDER BY f.created_at DESC`,
      [userId]
    );

    const listings = rows.map((row) => ({
      ...row,
      price: parseFloat(row.price),
      images: Array.isArray(row.images) ? row.images : (row.images ? JSON.parse(row.images) : []),
      is_favorited: true,
    }));

    return res.json(listings);
  } catch (error) {
    console.error('Get favorites error:', error);
    return res.status(500).json({ message: 'Server error fetching favorites' });
  }
};

// GET /api/favorites/ids — just the listing IDs the user has favorited
exports.getFavoriteIds = async (req, res) => {
  try {
    const userId = req.user.id;
    const [rows] = await pool.query('SELECT listing_id FROM favorites WHERE user_id = ?', [userId]);
    return res.json(rows.map((r) => r.listing_id));
  } catch (error) {
    console.error('Get favorite IDs error:', error);
    return res.status(500).json({ message: 'Server error fetching favorite IDs' });
  }
};
