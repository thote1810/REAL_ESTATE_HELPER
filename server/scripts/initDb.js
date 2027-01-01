const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

async function ensureColumn(connection, dbName, tableName, columnName, columnDef) {
  const [cols] = await connection.query(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [dbName, tableName, columnName]
  );
  if (cols.length === 0) {
    console.log(`Adding column "${columnName}" to "${tableName}"...`);
    await connection.query(`ALTER TABLE \`${tableName}\` ADD COLUMN ${columnDef}`);
  }
}

async function initDb() {
  console.log('Connecting to MySQL...');
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
  });

  try {
    const dbName = process.env.DB_NAME || 'real_estate_db';
    console.log(`Ensuring database "${dbName}" exists...`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    await connection.query(`USE \`${dbName}\``);

    console.log('Creating "users" table...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        full_name VARCHAR(100) NOT NULL,
        email VARCHAR(150) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        profile_image VARCHAR(255) DEFAULT NULL,
        role ENUM('buyer', 'seller') DEFAULT 'buyer',
        city VARCHAR(100) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log('Creating "listings" table...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS listings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        created_by VARCHAR(150) NOT NULL,
        full_name VARCHAR(100),
        profile_image VARCHAR(255),
        address VARCHAR(255) NOT NULL UNIQUE,
        type ENUM('sale', 'rent') NOT NULL DEFAULT 'sale',
        property_type VARCHAR(100) DEFAULT 'Single Family House',
        price DECIMAL(12, 2) NOT NULL DEFAULT 0,
        bedroom INT DEFAULT 0,
        bathroom INT DEFAULT 0,
        built_in INT DEFAULT 0,
        parking INT DEFAULT 0,
        lot_size DECIMAL(10, 2) DEFAULT 0,
        area DECIMAL(10, 2) DEFAULT 0,
        hoa DECIMAL(10, 2) DEFAULT 0,
        description TEXT,
        active BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    console.log('Creating "listing_images" table with LONGBLOB support...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS listing_images (
        id INT AUTO_INCREMENT PRIMARY KEY,
        listing_id INT NOT NULL,
        image_data LONGBLOB NOT NULL,
        mime_type VARCHAR(50) NOT NULL DEFAULT 'image/jpeg',
        file_name VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE
      )
    `);

    console.log('Creating "favorites" table...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS favorites (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        listing_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_favorite (user_id, listing_id),
        FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    console.log('Creating "inquiries" table...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS inquiries (
        id INT AUTO_INCREMENT PRIMARY KEY,
        listing_id INT NOT NULL,
        sender_user_id INT NULL,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(20),
        message TEXT NOT NULL,
        tour_window VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        read_at TIMESTAMP NULL,
        FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE,
        FOREIGN KEY (sender_user_id) REFERENCES users(id) ON DELETE SET NULL
      )
    `);

    console.log('Creating "pending_signups" table...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS pending_signups (
        id INT AUTO_INCREMENT PRIMARY KEY,
        full_name VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        role ENUM('buyer', 'seller') NOT NULL DEFAULT 'buyer',
        city VARCHAR(100) NULL,
        otp_hash VARCHAR(255) NOT NULL,
        attempts INT NOT NULL DEFAULT 0,
        expires_at DATETIME NOT NULL,
        last_sent_at DATETIME NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_pending_signups_expires_at (expires_at)
      )
    `);

    // Ensure columns on users (support both legacy Sequelize and new MERN schema)
    await ensureColumn(connection, dbName, 'users', 'full_name', 'full_name VARCHAR(100) NULL');
    await ensureColumn(connection, dbName, 'users', 'profile_image', 'profile_image VARCHAR(255) NULL');
    await ensureColumn(connection, dbName, 'users', 'role', "role ENUM('buyer','seller','admin') DEFAULT 'buyer'");
    await ensureColumn(connection, dbName, 'users', 'city', 'city VARCHAR(100) NULL');
    await ensureColumn(connection, dbName, 'users', 'created_at', 'created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP');

    // Fix default values if legacy columns exist
    const [userCols] = await connection.query(
      `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users'`,
      [dbName]
    );
    const uColNames = userCols.map((c) => c.COLUMN_NAME);
    if (uColNames.includes('name')) {
      await connection.query(`ALTER TABLE users MODIFY COLUMN name VARCHAR(100) NULL DEFAULT ''`);
      await connection.query(`UPDATE users SET full_name = name WHERE (full_name IS NULL OR full_name = '') AND name IS NOT NULL AND name != ''`);
      await connection.query(`UPDATE users SET name = full_name WHERE (name IS NULL OR name = '') AND full_name IS NOT NULL AND full_name != ''`);
    }
    if (uColNames.includes('avatar')) {
      await connection.query(`UPDATE users SET profile_image = avatar WHERE profile_image IS NULL AND avatar IS NOT NULL`);
      await connection.query(`UPDATE users SET avatar = profile_image WHERE avatar IS NULL AND profile_image IS NOT NULL`);
    }
    if (uColNames.includes('createdAt')) {
      await connection.query(`ALTER TABLE users MODIFY COLUMN createdAt DATETIME DEFAULT CURRENT_TIMESTAMP`);
    }
    if (uColNames.includes('updatedAt')) {
      await connection.query(`ALTER TABLE users MODIFY COLUMN updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`);
    }

    // Ensure new columns on listings
    await ensureColumn(connection, dbName, 'listings', 'title', 'title VARCHAR(255) NULL');
    await ensureColumn(connection, dbName, 'listings', 'description', 'description TEXT NULL');
    await ensureColumn(connection, dbName, 'listings', 'amenities', 'amenities JSON NULL');
    await ensureColumn(connection, dbName, 'listings', 'status', "status ENUM('active','draft','pending','declined','archived') DEFAULT 'draft'");
    await ensureColumn(connection, dbName, 'listings', 'view_count', 'view_count INT DEFAULT 0');
    await ensureColumn(connection, dbName, 'listings', 'rejection_reason', 'rejection_reason TEXT NULL');
    await ensureColumn(connection, dbName, 'listings', 'reviewed_by', 'reviewed_by INT NULL');
    await ensureColumn(connection, dbName, 'listings', 'reviewed_at', 'reviewed_at DATETIME NULL');
    await ensureColumn(connection, dbName, 'listings', 'property_type', "property_type VARCHAR(100) DEFAULT 'Single Family House'");
    const [propTypeCol] = await connection.query(
      `SELECT DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'listings' AND COLUMN_NAME = 'property_type'`,
      [dbName]
    );
    if (propTypeCol.length > 0 && propTypeCol[0].DATA_TYPE === 'enum') {
      console.log('Altering "property_type" from ENUM to VARCHAR(100)...');
      await connection.query(
        `ALTER TABLE listings MODIFY COLUMN property_type VARCHAR(100) NULL DEFAULT 'Single Family House'`
      );
    }
    await ensureColumn(connection, dbName, 'listings', 'hoa_fee', 'hoa_fee DECIMAL(12,2) NULL');
    await ensureColumn(connection, dbName, 'listings', 'year_built', 'year_built YEAR NULL');
    await ensureColumn(connection, dbName, 'listings', 'lot_size', 'lot_size DECIMAL(10,2) NULL');
    await ensureColumn(connection, dbName, 'listings', 'ownership_tenure', 'ownership_tenure VARCHAR(50) NULL');
    await ensureColumn(connection, dbName, 'listings', 'pets_allowed', 'pets_allowed BOOLEAN DEFAULT FALSE');
    await ensureColumn(connection, dbName, 'listings', 'furnished', 'furnished BOOLEAN DEFAULT FALSE');
    await ensureColumn(connection, dbName, 'listings', 'available_from', 'available_from DATE NULL');

    // Ensure status ENUM supports pending and declined for admin verification
    const [statusCol] = await connection.query(
      `SELECT COLUMN_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'listings' AND COLUMN_NAME = 'status'`,
      [dbName]
    );
    if (
      statusCol.length > 0 &&
      (!statusCol[0].COLUMN_TYPE.includes("'pending'") || !statusCol[0].COLUMN_TYPE.includes("'declined'"))
    ) {
      console.log('Altering "listings.status" ENUM to include pending and declined...');
      await connection.query(
        `ALTER TABLE listings MODIFY COLUMN status ENUM('active','draft','pending','declined','archived') DEFAULT 'draft'`
      );
    }

    // Sync status for existing active listings
    await connection.query(
      `UPDATE listings SET status = 'active' WHERE active = TRUE AND (status IS NULL OR status = 'draft')`
    );

    // Drop legacy map coordinate columns if present from older schemas
    const [listingCols] = await connection.query(
      `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'listings' AND COLUMN_NAME IN ('latitude', 'longitude')`,
      [dbName]
    );
    for (const col of listingCols) {
      console.log(`Dropping legacy column "${col.COLUMN_NAME}" from "listings"...`);
      await connection.query(`ALTER TABLE listings DROP COLUMN \`${col.COLUMN_NAME}\``);
    }

    console.log('SUCCESS: All tables and columns created and verified in MySQL!');
  } catch (error) {
    console.error('ERROR initializing database:', error.message);
    throw error;
  } finally {
    await connection.end();
  }
}

if (require.main === module) {
  initDb().catch(() => process.exit(1));
}

module.exports = { initDb };
