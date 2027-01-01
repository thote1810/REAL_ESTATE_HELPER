const pool = require('../config/db');

// Step 1: Create a draft listing with address
exports.createDraft = async (req, res) => {
  try {
    const { address, title } = req.body;
    if (!address || !String(address).trim()) {
      return res.status(400).json({ message: 'Address is required' });
    }

    const userId = req.user.id;
    const userEmail = req.user.email;
    const userFullName = req.user.full_name || '';
    const userProfileImage = req.user.profile_image || '';
    const cleanAddress = String(address).trim();
    const resolvedTitle = title && String(title).trim()
      ? String(title).trim()
      : cleanAddress.split('\n')[0].trim();

    try {
      const [result] = await pool.query(
        `INSERT INTO listings (user_id, created_by, full_name, profile_image, title, address, active, status)
         VALUES (?, ?, ?, ?, ?, ?, false, 'draft')`,
        [userId, userEmail, userFullName, userProfileImage, resolvedTitle, cleanAddress]
      );

      res.status(201).json({
        message: 'Draft listing created successfully',
        id: result.insertId,
      });
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ message: 'This address is already listed' });
      }
      throw err;
    }
  } catch (error) {
    console.error('Create draft error:', error);
    res.status(500).json({ message: 'Server error creating listing' });
  }
};

// Step 2: Update listing specs and Save / Publish
exports.updateListing = async (req, res) => {
  try {
    const listingId = parseInt(req.params.id, 10);
    const userId = req.user.id;

    // Verify ownership and fetch current status for verification rules
    const [existing] = await pool.query('SELECT user_id, status, active FROM listings WHERE id = ?', [listingId]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Listing not found' });
    }
    if (existing[0].user_id !== userId) {
      return res.status(403).json({ message: 'Unauthorized: you can only edit your own listings' });
    }

    const {
      type = 'sale',
      property_type = 'Single Family House',
      price = 0,
      bedroom = 0,
      bathroom = 0,
      built_in = 0,
      year_built = null,
      parking = 0,
      lot_size = 0,
      area = 0,
      hoa = 0,
      hoa_fee = null,
      description = '',
      title,
      amenities = null,
      ownership_tenure = null,
      pets_allowed = false,
      furnished = false,
      available_from = null,
      active = false,
    } = req.body;

    // Normalize type to lowercase 'sale' or 'rent'
    const normalizedType = type === 'rent' ? 'rent' : 'sale';
    const wantsSubmitForReview = Boolean(active);
    const wasApproved = existing[0].status === 'active' || Boolean(existing[0].active);

    // Owners can NEVER directly activate a listing — publishing or editing an approved listing
    // always sends it to 'pending' for admin verification.
    const nextStatus = wantsSubmitForReview || wasApproved ? 'pending' : 'draft';
    const isActive = false;
    const clearReviewMeta = nextStatus === 'pending' || nextStatus === 'draft';
    const resolvedYearBuilt = year_built || (built_in && parseInt(built_in, 10) >= 1901 ? parseInt(built_in, 10) : null);
    const resolvedBuiltIn = parseInt(built_in, 10) || (resolvedYearBuilt ? parseInt(resolvedYearBuilt, 10) : 0);
    const resolvedHoaFee = hoa_fee !== null && hoa_fee !== '' ? parseFloat(hoa_fee) : (parseFloat(hoa) || 0);
    const resolvedHoa = parseFloat(hoa) || resolvedHoaFee || 0;
    const serializedAmenities = amenities !== null && amenities !== undefined
      ? (typeof amenities === 'string' ? amenities : JSON.stringify(amenities))
      : null;

    await pool.query(
      `UPDATE listings SET
        type = ?,
        property_type = ?,
        price = ?,
        bedroom = ?,
        bathroom = ?,
        built_in = ?,
        year_built = ?,
        parking = ?,
        lot_size = ?,
        area = ?,
        hoa = ?,
        hoa_fee = ?,
        description = ?,
        title = COALESCE(?, title),
        amenities = COALESCE(?, amenities),
        ownership_tenure = ?,
        pets_allowed = ?,
        furnished = ?,
        available_from = ?,
        active = ?,
        status = ?,
        rejection_reason = CASE WHEN ? THEN NULL ELSE rejection_reason END,
        reviewed_by = CASE WHEN ? THEN NULL ELSE reviewed_by END,
        reviewed_at = CASE WHEN ? THEN NULL ELSE reviewed_at END
       WHERE id = ?`,
      [
        normalizedType,
        property_type,
        parseFloat(price) || 0,
        parseInt(bedroom, 10) || 0,
        parseInt(bathroom, 10) || 0,
        resolvedBuiltIn,
        resolvedYearBuilt,
        parseInt(parking, 10) || 0,
        parseFloat(lot_size) || 0,
        parseFloat(area) || 0,
        resolvedHoa,
        resolvedHoaFee,
        description,
        title ? String(title).trim() : null,
        serializedAmenities,
        ownership_tenure ? String(ownership_tenure).trim() : null,
        Boolean(pets_allowed),
        Boolean(furnished),
        available_from ? String(available_from).slice(0, 10) : null,
        isActive,
        nextStatus,
        clearReviewMeta,
        clearReviewMeta,
        clearReviewMeta,
        listingId,
      ]
    );

    const responseMessage =
      nextStatus === 'pending'
        ? wasApproved
          ? 'Changes saved. Your listing has been sent for admin re-verification before going live again.'
          : 'Listing submitted for admin verification. It will go live once approved.'
        : 'Draft saved successfully';

    res.json({
      message: responseMessage,
      id: listingId,
      active: isActive,
      status: nextStatus,
      reverification: wasApproved,
    });
  } catch (error) {
    console.error('Update listing error:', error);
    res.status(500).json({ message: 'Server error updating listing' });
  }
};

// Get marketplace listings with filters, search, sorting, and pagination
exports.getListings = async (req, res) => {
  try {
    const {
      type = 'sale',
      property_type,
      min_bedroom,
      min_bathroom,
      min_parking,
      min_price,
      max_price,
      pets_allowed,
      furnished,
      search,
      sort = 'newest',
      page = 1,
      limit = 12,
    } = req.query;

    let whereClause = "WHERE l.active = true AND l.status = 'active' AND l.type = ?";
    const params = [type];

    if (property_type && property_type !== 'All') {
      const types = String(property_type)
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t && t !== 'All');
      if (types.length === 1) {
        whereClause += ' AND l.property_type = ?';
        params.push(types[0]);
      } else if (types.length > 1) {
        whereClause += ` AND l.property_type IN (${types.map(() => '?').join(', ')})`;
        params.push(...types);
      }
    }

    if (pets_allowed === 'true' || pets_allowed === '1') {
      whereClause += ' AND l.pets_allowed = TRUE';
    }

    if (furnished === 'true' || furnished === '1') {
      whereClause += ' AND l.furnished = TRUE';
    }

    if (min_bedroom && parseInt(min_bedroom, 10) > 0) {
      whereClause += ' AND l.bedroom >= ?';
      params.push(parseInt(min_bedroom, 10));
    }

    if (min_bathroom && parseInt(min_bathroom, 10) > 0) {
      whereClause += ' AND l.bathroom >= ?';
      params.push(parseInt(min_bathroom, 10));
    }

    if (min_parking && parseInt(min_parking, 10) > 0) {
      whereClause += ' AND l.parking >= ?';
      params.push(parseInt(min_parking, 10));
    }

    if (min_price !== undefined && min_price !== '' && !Number.isNaN(parseFloat(min_price))) {
      whereClause += ' AND l.price >= ?';
      params.push(parseFloat(min_price));
    }

    if (max_price !== undefined && max_price !== '' && !Number.isNaN(parseFloat(max_price))) {
      whereClause += ' AND l.price <= ?';
      params.push(parseFloat(max_price));
    }

    if (search && search.trim().length > 0) {
      const term = `%${search.trim()}%`;
      whereClause += ' AND (l.address LIKE ? OR l.title LIKE ?)';
      params.push(term, term);
    }

    let orderBy = 'ORDER BY l.created_at DESC, l.id DESC';
    if (sort === 'price_asc') {
      orderBy = 'ORDER BY l.price ASC, l.id DESC';
    } else if (sort === 'price_desc') {
      orderBy = 'ORDER BY l.price DESC, l.id DESC';
    }

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
    const offset = (parsedPage - 1) * parsedLimit;

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM listings l ${whereClause}`,
      params
    );
    const total = Number(countRows[0]?.total) || 0;
    const totalPages = Math.max(1, Math.ceil(total / parsedLimit));

    const query = `
      SELECT l.*,
        (SELECT JSON_ARRAYAGG(JSON_OBJECT('id', li.id, 'url', CONCAT('/api/images/', li.id)))
         FROM listing_images li WHERE li.listing_id = l.id) AS images
      FROM listings l
      ${whereClause}
      ${orderBy}
      LIMIT ? OFFSET ?
    `;

    const [rows] = await pool.query(query, [...params, parsedLimit, offset]);

    const listings = rows.map((row) => ({
      ...row,
      price: parseFloat(row.price),
      images: Array.isArray(row.images) ? row.images : (row.images ? JSON.parse(row.images) : []),
      is_favorited: false,
    }));

    res.json({
      listings,
      total,
      page: parsedPage,
      totalPages,
    });
  } catch (error) {
    console.error('Get listings error:', error);
    res.status(500).json({ message: 'Server error fetching listings' });
  }
};

// Get single listing by ID
exports.getListingById = async (req, res) => {
  try {
    const listingId = parseInt(req.params.id, 10);
    const userId = req.user ? req.user.id : null;

    const [rows] = await pool.query(
      `SELECT l.*,
              u.full_name AS owner_name,
              u.email AS owner_email,
              u.profile_image AS owner_profile_image,
              u.role AS owner_role,
              u.city AS owner_city,
              u.created_at AS owner_created_at
       FROM listings l
       LEFT JOIN users u ON l.user_id = u.id
       WHERE l.id = ?`,
      [listingId]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    const listing = rows[0];
    const isOwner = userId === listing.user_id;

    let isAdmin = false;
    if (userId) {
      const [roleRows] = await pool.query('SELECT role FROM users WHERE id = ?', [userId]);
      isAdmin = roleRows.length > 0 && roleRows[0].role === 'admin';
    }

    // If listing is not active/approved and requester is neither owner nor admin, hide it
    const isPubliclyLive = Boolean(listing.active) && listing.status === 'active';
    if (!isPubliclyLive && !isOwner && !isAdmin) {
      return res.status(403).json({
        message: 'This listing is not available (it may be pending admin verification or unpublished)',
      });
    }

    // Increment view_count only for public non-owner, non-admin views
    if (!isOwner && !isAdmin) {
      await pool.query('UPDATE listings SET view_count = view_count + 1 WHERE id = ?', [listingId]);
      listing.view_count = (listing.view_count || 0) + 1;
    }

    // Fetch images
    const [imageRows] = await pool.query(
      'SELECT id, file_name, created_at FROM listing_images WHERE listing_id = ? ORDER BY id ASC',
      [listingId]
    );

    const images = imageRows.map((img) => ({
      id: img.id,
      url: `/api/images/${img.id}`,
      file_name: img.file_name,
    }));

    let parsedAmenities = [];
    if (Array.isArray(listing.amenities)) {
      parsedAmenities = listing.amenities;
    } else if (typeof listing.amenities === 'string' && listing.amenities.trim()) {
      try {
        parsedAmenities = JSON.parse(listing.amenities);
      } catch {
        parsedAmenities = [];
      }
    }

    res.json({
      ...listing,
      price: parseFloat(listing.price),
      amenities: parsedAmenities,
      images,
      is_owner: isOwner,
      is_admin: isAdmin,
    });
  } catch (error) {
    console.error('Get listing by ID error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Toggle archive status on a listing (owner only)
exports.archiveListing = async (req, res) => {
  try {
    const listingId = parseInt(req.params.id, 10);
    const userId = req.user.id;

    const [rows] = await pool.query(
      'SELECT user_id, status, active, reviewed_at, rejection_reason FROM listings WHERE id = ?',
      [listingId]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Listing not found' });
    }
    if (rows[0].user_id !== userId) {
      return res.status(403).json({ message: 'Unauthorized: you can only archive your own listings' });
    }

    const row = rows[0];
    const isCurrentlyArchived = row.status === 'archived';
    let newStatus;
    let newActive;
    let responseMessage;

    if (isCurrentlyArchived) {
      // Never allow archive -> restore to bypass admin verification
      if (row.rejection_reason) {
        newStatus = 'declined';
        newActive = false;
        responseMessage = 'Listing restored as declined. Please edit and resubmit for verification.';
      } else if (row.reviewed_at) {
        newStatus = 'active';
        newActive = true;
        responseMessage = 'Listing restored to active';
      } else {
        newStatus = 'draft';
        newActive = false;
        responseMessage = 'Listing restored as draft. Submit it for admin verification to publish.';
      }
    } else {
      newStatus = 'archived';
      newActive = false;
      responseMessage = 'Listing archived successfully';
    }

    await pool.query('UPDATE listings SET status = ?, active = ? WHERE id = ?', [
      newStatus,
      newActive,
      listingId,
    ]);

    res.json({
      message: responseMessage,
      id: listingId,
      status: newStatus,
      active: newActive,
    });
  } catch (error) {
    console.error('Archive listing error:', error);
    res.status(500).json({ message: 'Server error toggling archive status' });
  }
};

// Get current user's listings (drafts + published)
exports.getUserListings = async (req, res) => {
  try {
    const userId = req.user.id;
    const [rows] = await pool.query(
      `SELECT l.*,
        (SELECT COUNT(*) FROM inquiries i WHERE i.listing_id = l.id) AS inquiry_count,
        (SELECT JSON_ARRAYAGG(JSON_OBJECT('id', li.id, 'url', CONCAT('/api/images/', li.id)))
         FROM listing_images li WHERE li.listing_id = l.id) AS images
       FROM listings l
       WHERE l.user_id = ?
       ORDER BY l.id DESC`,
      [userId]
    );

    const listings = rows.map((row) => ({
      ...row,
      price: parseFloat(row.price),
      images: Array.isArray(row.images) ? row.images : (row.images ? JSON.parse(row.images) : []),
    }));

    res.json(listings);
  } catch (error) {
    console.error('Get user listings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete listing (cascades image BLOBs from MySQL)
exports.deleteListing = async (req, res) => {
  try {
    const listingId = parseInt(req.params.id, 10);
    const userId = req.user.id;

    const [rows] = await pool.query('SELECT user_id FROM listings WHERE id = ?', [listingId]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Listing not found' });
    }
    if (rows[0].user_id !== userId) {
      return res.status(403).json({ message: 'Unauthorized to delete this listing' });
    }

    await pool.query('DELETE FROM listings WHERE id = ?', [listingId]);
    res.json({ message: 'Listing and all associated images deleted successfully from database' });
  } catch (error) {
    console.error('Delete listing error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
