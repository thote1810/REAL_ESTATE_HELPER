const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const { initDb } = require('./initDb');

dotenv.config();

// Generate a clean sample SVG image as a buffer for seeding
function createSampleHouseSvg(title, color1, color2) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
    <defs>
      <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#e0f2fe" />
        <stop offset="100%" stop-color="#bae6fd" />
      </linearGradient>
      <linearGradient id="wallGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${color1}" />
        <stop offset="100%" stop-color="${color2}" />
      </linearGradient>
    </defs>
    <rect width="800" height="500" fill="url(#skyGrad)"/>
    <rect y="380" width="800" height="120" fill="#22c55e"/>
    <!-- House -->
    <polygon points="400,100 150,260 650,260" fill="#7F57F1"/>
    <rect x="200" y="260" width="400" height="160" fill="url(#wallGrad)"/>
    <!-- Door -->
    <rect x="360" y="320" width="80" height="100" rx="4" fill="#334155"/>
    <circle cx="425" cy="370" r="5" fill="#facc15"/>
    <!-- Windows -->
    <rect x="240" y="290" width="80" height="60" rx="4" fill="#f8fafc" stroke="#64748b" stroke-width="4"/>
    <rect x="480" y="290" width="80" height="60" rx="4" fill="#f8fafc" stroke="#64748b" stroke-width="4"/>
    <!-- Banner -->
    <rect x="150" y="440" width="500" height="40" rx="20" fill="#0f172a" opacity="0.85"/>
    <text x="400" y="465" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#ffffff">${title}</text>
  </svg>`;
  return Buffer.from(svg, 'utf-8');
}

async function seed() {
  await initDb();

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'real_estate_db',
  });

  try {
    console.log('Seeding initial data into MySQL...');

    // 1. Create or get test agent/seller user
    const [existingUser] = await connection.query('SELECT id, email FROM users WHERE email = ?', ['pooja@estatehub.com']);
    let userId;
    if (existingUser.length === 0) {
      const hash = await bcrypt.hash('password123', 10);
      const [res] = await connection.query(
        'INSERT INTO users (full_name, email, password, profile_image, role, city) VALUES (?, ?, ?, ?, ?, ?)',
        [
          'Pooja Sharma (Property Owner & Investor)',
          'pooja@estatehub.com',
          hash,
          'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
          'seller',
          'Bengaluru',
        ]
      );
      userId = res.insertId;
      console.log('Created sample seller user: pooja@estatehub.com (password: password123)');
    } else {
      userId = existingUser[0].id;
    }

    // 2. Sample listings in INR and Indian locations
    const sampleListings = [
      {
        title: '742 Palm Grove Residency',
        address: '100 Feet Road, Indiranagar, Bengaluru, Karnataka 560038',
        type: 'sale',
        property_type: 'Single Family Residence',
        price: 45000000, // 4.50 Cr
        bedroom: 4,
        bathroom: 3,
        built_in: 2021,
        parking: 2,
        lot_size: 10454,
        area: 2850,
        hoa: 6500,
        ownership_tenure: 'Freehold',
        amenities: JSON.stringify(['Swimming Pool', 'Solar Panels', 'EV Charging', 'Smart Home Integration', 'Hardwood Floors']),
        description: 'Custom-built contemporary architectural residence in prime Indiranagar with open layout, private plunge pool, and Lutron automation.',
        active: true,
      },
      {
        title: 'The Grand View Penthouse',
        address: '80 Feet Road, 4th Block, Koramangala, Bengaluru, Karnataka 560034',
        type: 'sale',
        property_type: 'Penthouse',
        price: 32000000, // 3.20 Cr
        bedroom: 3,
        bathroom: 3,
        built_in: 2022,
        parking: 2,
        lot_size: 0,
        area: 2200,
        hoa: 5000,
        ownership_tenure: 'Freehold',
        amenities: JSON.stringify(['Clubhouse', 'Gym', 'Balcony Skyline View', '24/7 Security']),
        description: 'Sunlit top-floor penthouse with expansive terrace overlooking Koramangala greenery. High-speed elevators and private garage parking.',
        active: true,
      },
      {
        title: 'Serene Villa Gardens',
        address: 'ECC Road, Whitefield, Bengaluru, Karnataka 560066',
        type: 'sale',
        property_type: 'Villa',
        price: 18500000, // 1.85 Cr
        bedroom: 4,
        bathroom: 4,
        built_in: 2020,
        parking: 2,
        lot_size: 3200,
        area: 3100,
        hoa: 4200,
        ownership_tenure: 'Freehold',
        amenities: JSON.stringify(['Private Garden', 'Gated Community', 'Swimming Pool', 'Intercom']),
        description: 'Spacious 4-bedroom independent villa inside a quiet gated township near IT corridors, with private lawn and modular Italian kitchen.',
        active: true,
      },
      {
        title: 'Modern 2BHK City Suite',
        address: 'Lavelle Road, Shanthala Nagar, Bengaluru, Karnataka 560001',
        type: 'rent',
        property_type: 'Apartment',
        price: 45000, // 45,000 / mo
        bedroom: 2,
        bathroom: 2,
        built_in: 2021,
        parking: 1,
        lot_size: 0,
        area: 1250,
        hoa: 2500,
        ownership_tenure: 'Leasehold',
        pets_allowed: true,
        furnished: true,
        available_from: '2025-01-01',
        amenities: JSON.stringify(['Furnished', 'Pets Allowed', 'Balcony', 'Modular Kitchen', 'Power Backup']),
        description: 'Fully furnished central Bengaluru rental apartment steps from UB City and Cubbon Park. High ceilings and air conditioning throughout.',
        active: true,
      },
      {
        title: 'High-Rise Luxury Flat',
        address: 'Outer Ring Road, Bellandur, Bengaluru, Karnataka 560103',
        type: 'rent',
        property_type: 'Apartment',
        price: 65000, // 65,000 / mo
        bedroom: 3,
        bathroom: 3,
        built_in: 2023,
        parking: 2,
        lot_size: 0,
        area: 1750,
        hoa: 3500,
        ownership_tenure: 'Leasehold',
        pets_allowed: true,
        furnished: true,
        available_from: '2025-02-01',
        amenities: JSON.stringify(['Swimming Pool', 'Tennis Court', 'High Speed WiFi', 'EV Charging']),
        description: 'Premium lakeside high-rise apartment with panoramic balconies, modern clubhouse access, and rapid commute to tech parks.',
        active: true,
      },
      {
        title: 'Green Meadows Studio',
        address: 'HSR Layout Sector 2, Bengaluru, Karnataka 560102',
        type: 'rent',
        property_type: 'Studio',
        price: 24000, // 24,000 / mo
        bedroom: 1,
        bathroom: 1,
        built_in: 2022,
        parking: 1,
        lot_size: 0,
        area: 650,
        hoa: 1000,
        ownership_tenure: 'Leasehold',
        pets_allowed: false,
        furnished: true,
        available_from: '2025-01-15',
        amenities: JSON.stringify(['Furnished', 'WiFi Included', 'Power Backup']),
        description: 'Cozy and modern studio space in prime HSR Layout, walking distance to cafes, supermarkets, and metro connection.',
        active: true,
      },
    ];

    for (const prop of sampleListings) {
      const [exists] = await connection.query('SELECT id FROM listings WHERE address = ?', [prop.address]);
      let listingId;
      if (exists.length === 0) {
        const [res] = await connection.query(
          `INSERT INTO listings 
            (user_id, created_by, full_name, profile_image, title, address, type, property_type, price, bedroom, bathroom, built_in, year_built, parking, lot_size, area, hoa, hoa_fee, ownership_tenure, pets_allowed, furnished, available_from, amenities, description, active, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            userId,
            'pooja@estatehub.com',
            'Pooja Sharma',
            'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
            prop.title,
            prop.address,
            prop.type,
            prop.property_type,
            prop.price,
            prop.bedroom,
            prop.bathroom,
            prop.built_in,
            prop.built_in,
            prop.parking,
            prop.lot_size,
            prop.area,
            prop.hoa,
            prop.hoa,
            prop.ownership_tenure,
            Boolean(prop.pets_allowed),
            Boolean(prop.furnished),
            prop.available_from || null,
            prop.amenities || null,
            prop.description,
            prop.active,
            prop.active ? 'active' : 'draft',
          ]
        );
        listingId = res.insertId;
        console.log(`Seeded listing: ${prop.title} - ${prop.address} (ID: ${listingId})`);

        // Insert sample image BLOB directly into MySQL
        const imgBuffer = createSampleHouseSvg(prop.title, '#7f57f1', '#663ad7');
        await connection.query(
          'INSERT INTO listing_images (listing_id, image_data, mime_type, file_name) VALUES (?, ?, ?, ?)',
          [listingId, imgBuffer, 'image/svg+xml', 'main-photo.svg']
        );
      }
    }

    // 3. Seed sample favorites and an inquiry
    const [allListings] = await connection.query('SELECT id FROM listings ORDER BY id ASC LIMIT 3');
    for (const row of allListings.slice(0, 2)) {
      await connection.query(
        'INSERT IGNORE INTO favorites (user_id, listing_id) VALUES (?, ?)',
        [userId, row.id]
      );
    }

    if (allListings.length > 0) {
      const targetListingId = allListings[0].id;
      const [existingInquiry] = await connection.query(
        'SELECT id FROM inquiries WHERE listing_id = ? LIMIT 1',
        [targetListingId]
      );
      if (existingInquiry.length === 0) {
        await connection.query(
          `INSERT INTO inquiries (listing_id, sender_user_id, name, email, phone, message, tour_window)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            targetListingId,
            null,
            'Vikram Seth',
            'vikram.seth@example.com',
            '+91 98765 43210',
            'Hi Pooja, I am interested in viewing this property. Is it available for a private tour this Saturday?',
            'Sat Morning',
          ]
        );
        console.log(`Seeded sample inquiry for listing ID: ${targetListingId}`);
      }
    }

    console.log('SUCCESS: Seed data and MySQL image BLOBs created successfully!');
  } catch (err) {
    console.error('Seed error:', err);
  } finally {
    await connection.end();
  }
}

if (require.main === module) {
  seed();
}

module.exports = { seed };