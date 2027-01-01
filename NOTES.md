# Developer Notes & Technology Decisions

## Stack
- **Database**: MySQL 8.0 (Local instance running on Windows Service `MySQL80`, port 3306, database `real_estate_db`, user `root`, password `root`)
- **Backend**: Node.js v24 + Express.js v4 + mysql2 v3 + bcryptjs + jsonwebtoken + multer
- **Frontend**: React.js 19 + Vite 8 + Tailwind CSS v4 + React Router v7 + Lucide Icons

## Image Storage in MySQL (LONGBLOB)
- Images are not saved in external cloud buckets or S3.
- Table `listing_images` defines `image_data LONGBLOB NOT NULL`, capable of holding up to 4GB of raw binary data per row.
- `multer.memoryStorage()` buffers uploaded files into memory.
- `GET /api/images/:id` streams the image binary from MySQL directly to the browser with `Content-Type: image/jpeg` (or png) and 24-hour HTTP cache headers.
- Foreign Key constraint `ON DELETE CASCADE` ensures that deleting a listing instantly purges all related image BLOBs from MySQL.

## Decisions Applied
- **D1**: Pure snake_case database schema (`user_id`, `created_by`, `full_name`, `property_type`, `lot_size`, `image_data`).
- **D2**: Listing `type` stored as `'sale'` or `'rent'`.
- **D3**: Public access allowed for viewing marketplace feeds and listing details; authentication required for adding, editing, or deleting listings.
- **D4**: Modern React Router hooks (`useParams()`, `useNavigate()`, `useLocation()`).
