# Real Estate Marketplace (MERN Stack with MySQL)

A full-stack real-estate marketplace built entirely on the **M(MySQL)ERN Stack**:
- **MySQL 8.0**: Relational database for users, listings, and full binary image storage via `LONGBLOB`.
- **Express.js**: REST API with JWT authentication and binary image streaming.
- **React.js (Vite)**: Responsive single-page application with Tailwind CSS.
- **Node.js**: Backend JavaScript runtime.

---

## Key Features
1. **Responsive Property Grid**:
   - Full-width 3-column listing card grid with pagination.
   - Quick preview cards with photo, price, specs, favorite toggle, and direct "View Detail" links.
2. **Search & Multi-Filters**:
   - Search by address, city, or neighborhood with instant query matching.
   - Filters for Bedroom count (1+ to 5+), Bathroom count (1+ to 5+), Parking spots, and Property Type (Single Family, Townhouse, Condo).
3. **100% MySQL Binary Image Storage**:
   - Multiple property photos are uploaded and stored directly inside MySQL `LONGBLOB` columns.
   - Express streams image binaries via `/api/images/:id` with aggressive caching.
   - Automated cascade deletion wipes image BLOBs when a listing is deleted.
4. **2-Step Listing Creation**:
   - **Step 1**: Property address entry -> creates draft.
   - **Step 2**: Full property specifications + drag-and-drop multi-photo uploader -> Save Draft or Publish.
5. **Listing Detail Page**:
   - Photo carousel slider.
   - Detailed property facts grid (Beds, Baths, Area, Built-in, Parking, HOA, etc.).
   - Property address and neighborhood details.
   - Agent contact card with direct `mailto:` inquiry generator.
6. **User Dashboard & My Listings**:
   - Manage your listings with "Published" vs "Draft" status badges.
   - View, Edit, and Delete listings with confirmation modal.

---

## Quick Start Guide

### 1. Database Setup (Already Configured)
MySQL is running locally with database `real_estate_db`, username `root`, password `root`.
To re-initialize or seed sample listings at any time:
```bash
cd server
npm run init-db
npm run seed
```

### 2. Start the Backend Server (Express + MySQL)
```bash
cd server
npm install
npm run dev
```
The backend starts on `http://localhost:5000`.
Health check: `http://localhost:5000/api/health`.

### 3. Start the Frontend Client (React.js)
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Demo Credentials
To test agent features right away:
* **Email**: `agent@estatehub.com`
* **Password**: `password123`
Or simply click **Sign Up** to create your own account!
