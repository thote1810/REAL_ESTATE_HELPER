const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const mysql = require('mysql2/promise');

dotenv.config();

/**
 * Usage:
 *   Promote existing user to admin:
 *     node scripts/createAdmin.js --email existing@example.com
 *
 *   Create a new admin user (or promote & reset password if email exists):
 *     node scripts/createAdmin.js --email admin@example.com --password YourStrongPassword --name "Site Admin"
 */
function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        args[key] = next;
        i += 1;
      } else {
        args[key] = true;
      }
    }
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const email = String(args.email || process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = String(args.password || process.env.ADMIN_PASSWORD || '');
  const fullName = String(args.name || process.env.ADMIN_NAME || 'Admin').trim();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error('Error: Provide a valid email with --email <email>');
    console.error('Example (promote existing user): node scripts/createAdmin.js --email you@example.com');
    console.error('Example (create new admin):      node scripts/createAdmin.js --email admin@example.com --password StrongPass123 --name "Site Admin"');
    process.exit(1);
  }

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'real_estate_db',
  });

  try {
    const [existing] = await connection.query('SELECT id, email, role FROM users WHERE email = ?', [email]);

    if (existing.length > 0) {
      if (password) {
        if (password.length < 8) {
          console.error('Error: Password must be at least 8 characters long');
          process.exit(1);
        }
        const hash = await bcrypt.hash(password, 10);
        await connection.query(
          `UPDATE users SET role = 'admin', password = ?, full_name = COALESCE(NULLIF(full_name, ''), ?) WHERE id = ?`,
          [hash, fullName, existing[0].id]
        );
        console.log(`Updated existing user "${email}" (ID: ${existing[0].id}) to role="admin" with new password.`);
      } else {
        await connection.query(`UPDATE users SET role = 'admin' WHERE id = ?`, [existing[0].id]);
        console.log(`Promoted existing user "${email}" (ID: ${existing[0].id}) to role="admin".`);
      }
      return;
    }

    if (!password || password.length < 8) {
      console.error(`Error: User "${email}" does not exist yet.`);
      console.error('Pass --password <min-8-chars> (and optional --name "...") to create a new admin account.');
      process.exit(1);
    }

    const hash = await bcrypt.hash(password, 10);
    const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=7F57F1&color=fff`;

    const [result] = await connection.query(
      `INSERT INTO users (full_name, name, email, password, profile_image, avatar, role)
       VALUES (?, ?, ?, ?, ?, ?, 'admin')`,
      [fullName, fullName, email, hash, defaultAvatar, defaultAvatar]
    );

    console.log(`Created new admin account "${email}" (ID: ${result.insertId}).`);
  } finally {
    await connection.end();
  }
}

main().catch((err) => {
  console.error('createAdmin error:', err.message);
  process.exit(1);
});
