const pool = require('../config/db');

// Upload multiple image buffers directly into MySQL LONGBLOB
exports.uploadImages = async (req, res) => {
  try {
    const listingId = parseInt(req.params.listingId, 10);
    if (!listingId) {
      return res.status(400).json({ message: 'Valid listing ID is required' });
    }

    // Verify listing ownership
    const [listingRows] = await pool.query('SELECT user_id, status, active FROM listings WHERE id = ?', [listingId]);
    if (listingRows.length === 0) {
      return res.status(404).json({ message: 'Listing not found' });
    }
    if (listingRows[0].user_id !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized to add images to this listing' });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No images uploaded' });
    }

    const insertedImages = [];
    for (const file of req.files) {
      const mimeType = file.mimetype || 'image/jpeg';
      const fileName = file.originalname || 'image.jpg';
      const buffer = file.buffer;

      const [result] = await pool.query(
        'INSERT INTO listing_images (listing_id, image_data, mime_type, file_name) VALUES (?, ?, ?, ?)',
        [listingId, buffer, mimeType, fileName]
      );

      insertedImages.push({
        id: result.insertId,
        url: `/api/images/${result.insertId}`,
        file_name: fileName,
      });
    }

    // Photo changes on an approved listing require admin re-verification
    let reverification = false;
    if (listingRows[0].status === 'active' || listingRows[0].active) {
      await pool.query(
        `UPDATE listings
         SET status = 'pending', active = FALSE, rejection_reason = NULL, reviewed_by = NULL, reviewed_at = NULL
         WHERE id = ?`,
        [listingId]
      );
      reverification = true;
    }

    res.status(201).json({
      message: reverification
        ? 'Images uploaded. Listing moved to pending review for admin re-verification.'
        : 'Images uploaded to MySQL database successfully',
      images: insertedImages,
      reverification,
    });
  } catch (error) {
    console.error('Upload images error:', error);
    res.status(500).json({ message: 'Server error uploading images' });
  }
};

// Stream image binary directly from MySQL to client
exports.streamImage = async (req, res) => {
  try {
    const imageId = parseInt(req.params.id, 10);
    if (!imageId) {
      return res.status(400).json({ message: 'Invalid image ID' });
    }

    const [rows] = await pool.query('SELECT image_data, mime_type FROM listing_images WHERE id = ?', [imageId]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Image not found' });
    }

    const image = rows[0];
    res.set({
      'Content-Type': image.mime_type || 'image/jpeg',
      'Cache-Control': 'public, max-age=86400',
    });
    res.send(image.image_data);
  } catch (error) {
    console.error('Stream image error:', error);
    res.status(500).json({ message: 'Error streaming image' });
  }
};

// Get image metadata list for a listing
exports.getListingImages = async (req, res) => {
  try {
    const listingId = parseInt(req.params.listingId, 10);
    const [rows] = await pool.query('SELECT id, file_name, created_at FROM listing_images WHERE listing_id = ? ORDER BY id ASC', [listingId]);
    const images = rows.map((img) => ({
      id: img.id,
      url: `/api/images/${img.id}`,
      file_name: img.file_name,
      created_at: img.created_at,
    }));
    res.json(images);
  } catch (error) {
    console.error('Get listing images error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete single image
exports.deleteImage = async (req, res) => {
  try {
    const imageId = parseInt(req.params.id, 10);
    const [imgRows] = await pool.query(
      `SELECT li.id, li.listing_id, l.user_id, l.status, l.active
       FROM listing_images li
       JOIN listings l ON li.listing_id = l.id
       WHERE li.id = ?`,
      [imageId]
    );

    if (imgRows.length === 0) {
      return res.status(404).json({ message: 'Image not found' });
    }

    if (imgRows[0].user_id !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized to delete this image' });
    }

    await pool.query('DELETE FROM listing_images WHERE id = ?', [imageId]);

    // Removing photos from an approved listing also requires admin re-verification
    if (imgRows[0].status === 'active' || imgRows[0].active) {
      await pool.query(
        `UPDATE listings
         SET status = 'pending', active = FALSE, rejection_reason = NULL, reviewed_by = NULL, reviewed_at = NULL
         WHERE id = ?`,
        [imgRows[0].listing_id]
      );
    }

    res.json({ message: 'Image deleted successfully' });
  } catch (error) {
    console.error('Delete image error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
