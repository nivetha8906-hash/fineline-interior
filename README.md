# FineLine Interior

**Inspired living. Inspired spaces.**

A complete, production-ready MERN website for an interior design studio: a premium public
site (home, about, services, filterable portfolio with project pages, testimonials, contact
enquiry form) and a secure admin dashboard that manages every piece of content through a
REST API backed by MongoDB.

---

## 1. Technology

| Layer      | Stack |
|------------|-------|
| Frontend   | React 18 + Vite, Tailwind CSS, React Router, Lucide icons, Axios, Framer Motion |
| Backend    | Node.js, Express, REST API, JWT auth, bcryptjs |
| Database   | MongoDB + Mongoose |
| Images     | Multer + Cloudinary (falls back to local `/uploads` in development) |

### Brand palette

| Token | Hex | Use |
|---|---|---|
| Deep Forest Green | `#0F1F17` | Hero overlays, admin sidebar, footer |
| Forest Green | `#1E3A2E` | Dark sections, primary hover states |
| Olive Green | `#3E5A3F` | Primary buttons and accents |
| Sage Green | `#6B7F67` | Labels, secondary text, rules |
| Soft Sage | `#C7CBB8` | Highlights on dark backgrounds |
| Charcoal Olive | `#3D4337` | Body copy |
| Bone / Linen | `#F7F5F0` / `#EFEBE3` | Page and section backgrounds |

Typography: **Cormorant Garamond** (display) paired with **Jost** (UI / body).
The FineLine monogram is drawn as vector line-art in `src/components/Logo.jsx`.

---

## 2. Project structure

```
fineline-interior/
├── package.json                 # convenience scripts for both apps
├── backend/
│   ├── config/                  # db.js, cloudinary.js
│   ├── controllers/             # auth, projects, services, testimonials, enquiries,
│   │                            # categories, settings, dashboard, uploads
│   ├── middleware/              # auth (JWT), upload (multer), errorHandler
│   ├── models/                  # Admin, Project, Category, Service, Testimonial,
│   │                            # Enquiry, WebsiteSettings
│   ├── routes/                  # one router per resource
│   ├── scripts/seed.js          # admin + demo content
│   ├── uploads/                 # local image storage (dev fallback)
│   ├── utils/                   # helpers, validation, storage
│   ├── .env.example
│   └── server.js
└── frontend/
    ├── src/
    │   ├── admin/               # Login, Dashboard, Projects, ProjectForm, Services,
    │   │                        # Testimonials, Enquiries, Categories, Settings, Account
    │   │   └── components/      # form fields, modal, confirm dialog, uploader, tables
    │   ├── components/          # Navbar, Footer, cards, slider, before/after, feedback
    │   ├── context/             # Auth, Toast notifications, Site settings
    │   ├── hooks/               # useApi, useTitle
    │   ├── layouts/             # PublicLayout, AdminLayout
    │   ├── pages/               # Home, About, Services, Portfolio, ProjectDetail,
    │   │                        # Contact, NotFound
    │   ├── services/            # Axios client + typed API helpers
    │   ├── utils/               # helpers, constants
    │   ├── App.jsx              # routes + protected admin routes
    │   └── index.css            # design system (Tailwind layers)
    ├── .env.example
    └── vite.config.js
```

---

## 3. Getting started

### Prerequisites
- Node.js 18 or newer
- MongoDB 6+ running locally **or** a free MongoDB Atlas cluster

### 3.1 Install

```bash
cd fineline-interior
npm run install:all          # installs backend and frontend dependencies
```

### 3.2 Configure the backend

```bash
cd backend
cp .env.example .env
```

Edit `.env`:

| Variable | Required | Description |
|---|---|---|
| `PORT` | no | API port (default `5000`) |
| `NODE_ENV` | no | `development` / `production` |
| `MONGODB_URI` | **yes** | e.g. `mongodb://127.0.0.1:27017/fineline_interior` or an Atlas SRV string |
| `JWT_SECRET` | **yes** | Long random string — generate with `openssl rand -hex 48` |
| `JWT_EXPIRES_IN` | no | Token lifetime (default `7d`) |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | for seeding | Initial admin account |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | no | When set, uploads go to Cloudinary; otherwise to `backend/uploads` |
| `CLIENT_URL` | no | Frontend origin allowed by CORS in production |

### 3.3 MongoDB setup

**Local:**
```bash
# macOS (Homebrew)
brew tap mongodb/brew && brew install mongodb-community && brew services start mongodb-community
# Ubuntu
sudo systemctl start mongod
```
The database `fineline_interior` is created automatically on first write.

**Atlas:** create a free cluster → *Database Access* add a user → *Network Access* allow your IP
→ *Connect → Drivers* and copy the connection string into `MONGODB_URI`
(replace `<password>` and add the database name: `…/fineline_interior?retryWrites=true&w=majority`).

### 3.4 Create the admin account and demo content

```bash
cd backend
npm run seed                       # creates the admin + 8 projects, 7 services, 6 testimonials
npm run seed -- --reset-admin      # later: reset the admin password to ADMIN_PASSWORD
```

The seed script prints the admin email. Credentials come **only** from `.env` —
they are never hard-coded in the frontend.

### 3.5 Run

Two terminals:

```bash
# terminal 1 — API on http://localhost:5000
cd fineline-interior/backend && npm run dev

# terminal 2 — website on http://localhost:3000
cd fineline-interior/frontend && npm run dev
```

- Website: <http://localhost:3000>
- Admin: <http://localhost:3000/admin/login>
- API health: <http://localhost:5000/api/health>

The Vite dev server proxies `/api` and `/uploads` to the backend, so no CORS setup is
needed locally.

### 3.6 Frontend environment

`frontend/.env.example` → `frontend/.env` (optional in development):

```
VITE_API_URL=/api                # proxied to the backend
# production: VITE_API_URL=https://api.yourdomain.com/api
```

---

## 4. Features

### Public website
- Sticky navigation that turns solid on scroll, full-screen mobile menu
- Full-bleed hero, brand intro, featured projects, services overview, why-choose-us,
  four-step process, testimonial carousel, consultation CTA
- About page: brand story, vision, mission, philosophy, reasons to choose the studio
- Services page with alternating image/text sections and an enquiry button per service
- Portfolio: category filters, debounced search, pagination, empty/error states
- Project detail: meta panel, highlights, gallery, **drag-to-compare before/after slider**
  and related projects
- Testimonials with star ratings and optional photographs
- Contact: validated enquiry form saved to MongoDB, clickable phone / WhatsApp / email /
  Instagram / Google Maps links, floating WhatsApp button on every page
- Custom 404 page; smooth scrolling; reduced-motion support; lazy-loaded imagery

### Admin dashboard (`/admin`)
- JWT login (bcrypt-hashed passwords, tokens verified server-side on every request)
- Overview: totals for projects, services, testimonials and enquiries, enquiry pipeline,
  recent enquiries and projects, quick actions
- Projects: search, category filter, featured toggle, publish/hide toggle, delete with
  confirmation, full editor with drag-and-drop image upload, previews and a completion
  checklist, multi-image gallery, before/after images, highlights, display order
- Services: create/edit/delete in a modal, image upload, custom icon, features, pricing
- Testimonials: add/edit/delete with rating, photo and publish state
- Enquiries: status tabs (New / Contacted / In Progress / Completed), search, pagination,
  detail drawer with click-to-call/email/WhatsApp and internal notes
- Categories: add, rename (slug regenerates), delete blocked while projects use them
- Website settings: contact details, social links, statistics used across the site
- Account: update display name, change password
- Toast notifications for success/failure, loading skeletons and empty states throughout

---

## 5. REST API

Public routes are open; routes marked 🔒 require `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/auth/login` | Admin login → `{ token, admin }` |
| GET | `/api/auth/me` | 🔒 Current admin |
| PUT | `/api/auth/profile` | 🔒 Update name |
| PUT | `/api/auth/password` | 🔒 Change password |
| GET | `/api/projects` | List — `category, search, featured, page, limit` |
| GET | `/api/projects/slug/:slug` | Project + related projects |
| GET | `/api/projects/admin` | 🔒 All projects incl. hidden |
| GET | `/api/projects/admin/:id` | 🔒 Single project |
| POST / PUT / DELETE | `/api/projects/:id?` | 🔒 Create / update / delete |
| PATCH | `/api/projects/:id/featured` | 🔒 Toggle homepage feature |
| GET | `/api/categories` | Categories with project counts |
| POST / PUT / DELETE | `/api/categories/:id?` | 🔒 Manage categories |
| GET | `/api/services` | List services (`?all=true` includes hidden) |
| POST / PUT / DELETE | `/api/services/:id?` | 🔒 Manage services |
| GET | `/api/testimonials` | List (`?all=true`, `?search=`, pagination) |
| POST / PUT / DELETE | `/api/testimonials/:id?` | 🔒 Manage testimonials |
| POST | `/api/enquiries` | Submit the contact form |
| GET | `/api/enquiries` | 🔒 List — `status, search, page, limit` |
| PUT / DELETE | `/api/enquiries/:id` | 🔒 Update status/notes, delete |
| GET | `/api/settings` | Website/business settings |
| PUT | `/api/settings` | 🔒 Update settings |
| POST | `/api/uploads` | 🔒 `multipart/form-data`, field `images` (max 10 × 6 MB) |
| GET | `/api/admin/stats` | 🔒 Dashboard statistics |

All responses use the shape `{ success, data, message?, pagination? }`.
Errors return `{ success: false, message, details? }` with the correct status code.

---

## 6. Data models

- **Admin** — name, unique email, bcrypt password (hidden by default), role, lastLoginAt
- **Project** — title, unique slug, category ref, location, year, area, style, duration,
  client, short & full description, cover image, gallery images, before/after,
  highlights, featured, published, order
- **Category** — name, unique slug, description
- **Service** — title, slug, descriptions, image, icon, features, startingPrice, order, published
- **Testimonial** — name, location, review, rating (1–5), photo, projectType, published, order
- **Enquiry** — name, phone, email, service, projectLocation, message,
  status (New / Contacted / In Progress / Completed), notes
- **WebsiteSettings** — singleton with company details, social links, statistics

All collections use Mongoose validation and `timestamps`.

---

## 7. Image uploads

- Development: images are written to `backend/uploads` and served at `/uploads/<file>`.
- Production: set the three `CLOUDINARY_*` variables and uploads are streamed to
  Cloudinary (`fineline-interior` folder, auto format/quality) with the secure URL stored.
- The admin image fields also accept a pasted URL (used by the seeded Unsplash and Pexels photos).

---

## 8. Production deployment

### Backend (Render, Railway, Fly.io, VPS…)
1. Set environment variables: `MONGODB_URI`, `JWT_SECRET`, `NODE_ENV=production`,
   `CLIENT_URL=https://your-domain.com`, and the `CLOUDINARY_*` keys.
2. Build/start command: `npm install` → `npm start`.
3. Run `npm run seed` once (or on a one-off shell) to create the admin.
4. Enable HTTPS and keep `/uploads` on persistent disk if you are not using Cloudinary.

### Frontend (Vercel, Netlify, Cloudflare Pages, Nginx…)
1. Set `VITE_API_URL=https://your-api-domain.com/api` in the build environment.
2. Build command `npm run build`, output directory `dist`.
3. For client-side routing, rewrite all unknown paths to `/index.html`
   (Vercel: `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`).
4. `npm run build` also works behind any static host; `dist/` is completely static.

### Security checklist
- Use a long random `JWT_SECRET`; never commit `.env` files (already git-ignored).
- Change the seeded admin password after the first sign-in (Admin → My account).
- Admin credentials exist only in the backend environment / database.
- Helmet headers, CORS allow-list in production, 6 MB upload limit and MIME filtering,
  and database validation on every write.

---

## 9. Useful commands

```bash
npm run install:all        # install both apps
npm run dev:backend        # nodemon API
npm run dev:frontend       # Vite dev server
npm run seed               # seed admin + demo content
npm run seed -- --reset-admin   # reset the admin password from .env
npm run build:frontend     # production build of the website
```
