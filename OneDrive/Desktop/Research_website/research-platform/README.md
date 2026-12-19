# Meridian Press & Research Institute — Research Publication & Academic Journal Platform

A production-ready full-stack MERN academic research publishing, journal management, and manuscript submission platform.

## Technology Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router DOM, Axios, Lucide React, Framer Motion, React Hook Form, Recharts
- **Backend:** Node.js, Express 4, MongoDB, Mongoose, JWT (`httpOnly` cookies), `bcryptjs`, Multer, Cloudinary (with local `/uploads` fallback), Nodemailer (with simulation log fallback), Helmet, CORS, Express Rate Limit, Express Mongo Sanitize, Sanitize-HTML

---

## Project Structure

```text
research-platform/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── src/
│       ├── components/
│       │   ├── common/          # BrandLogo, RichTextEditor
│       │   ├── research/        # PaperCard
│       │   └── seo/             # SeoHead (meta, OG, canonical, JSON-LD)
│       ├── context/             # SiteContext, AuthContext
│       ├── layouts/             # PublicLayout, AdminLayout
│       ├── pages/
│       │   ├── public/          # Home, ResearchCatalog, ResearchDetail, SubmitPaper,
│       │   │                    # TrackSubmission, Journals, JournalDetail, Authors,
│       │   │                    # EditorialBoard, Blogs, BlogDetail, Announcements,
│       │   │                    # Events, PolicyPage, Faqs, Contact
│       │   └── admin/           # AdminLogin, AdminDashboard, AdminPapers, AdminPaperForm,
│       │                        # AdminSubmissions, AdminTaxonomyPages, AdminJournals,
│       │                        # AdminBlogs, AdminEngagementPages, AdminSettingsPages
│       ├── routes/              # ProtectedAdminRoute
│       ├── services/            # Axios API client
│       └── utils/               # Citations (APA/MLA/Chicago/BibTeX/RIS), format helpers
├── server/
│   ├── config/                  # MongoDB & Cloudinary config
│   ├── controllers/             # Auth, Research, Submissions, Journals, Blogs, Taxonomy,
│   │                            # Engagement, Settings/Analytics, SEO (sitemap/robots)
│   ├── middleware/              # JWT auth, rate limiters, PDF/image upload validation, errors
│   ├── models/                  # 16 Mongoose models with indexes & validation
│   ├── routes/                  # publicRoutes, adminRoutes, seoRoutes
│   ├── scripts/                 # seedAdmin.js, seedDemo.js
│   ├── services/                # storageService, emailService, activityService
│   ├── uploads/                 # Local storage fallback
│   ├── utils/                   # Sanitization & unique slug/ID generators
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

---

## Setup & Installation

### 1. Install Dependencies

```bash
cd research-platform/server
npm install

cd ../client
npm install
```

### 2. Configure Environment Variables

Copy `server/.env.example` to `server/.env` and update the secrets:

```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
SITE_URL=http://localhost:5173

MONGO_URI=mongodb://127.0.0.1:27017/meridian_research_platform

JWT_SECRET=replace_with_a_long_random_64_char_secret_string
JWT_EXPIRES_IN=7d

ADMIN_NAME=Chief Editor
ADMIN_EMAIL=admin@meridianresearch.org
ADMIN_PASSWORD=ChangeMe!SecureAdmin2026

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
EMAIL_FROM="Meridian Press Editorial Office <editorial@meridianresearch.org>"
ADMIN_NOTIFICATION_EMAIL=editorial@meridianresearch.org
```

> **Note:** If Cloudinary credentials are omitted in local development, uploaded PDFs and images are stored securely in `server/uploads/` with strict magic-byte validation. If SMTP credentials are omitted, email notifications are logged cleanly to the server console.

### 3. MongoDB Setup & Seeding

Ensure MongoDB is running locally or provide a MongoDB Atlas `MONGO_URI`.

Initialize the Admin account (configured via `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env` — public admin registration is disabled):

```bash
cd research-platform/server
npm run seed:admin
```

Seed the 10 research categories, editorial policies, and clearly labeled demonstration records:

```bash
npm run seed:demo
```

### 4. Development Startup

Start the backend API server (port `5000`):

```bash
cd research-platform/server
npm run dev
```

Start the frontend Vite dev server (port `5173`):

```bash
cd research-platform/client
npm run dev
```

- Public Website: `http://localhost:5173`
- Admin Editorial Console: `http://localhost:5173/admin/login`

---

## Production Deployment

1. Build the React frontend:
   ```bash
   cd research-platform/client
   npm run build
   ```
2. Set `NODE_ENV=production`, a strong `JWT_SECRET`, production `MONGO_URI`, `CLIENT_URL`, `SITE_URL`, Cloudinary credentials, and SMTP credentials in `server/.env`.
3. Run `npm run seed:admin` once on the production environment.
4. Start the Express server (which serves the API, `/sitemap.xml`, `/robots.txt`, and `client/dist`):
   ```bash
   cd research-platform/server
   npm start
   ```
