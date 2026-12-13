# Ankit Raj — Software Engineer Portfolio (MERN Stack)

A full-stack, production-ready software engineering portfolio and owner-only content management system built on the **MERN Stack** (**MongoDB, Express.js, React, Node.js**) with TypeScript, Vite, Tailwind CSS, and Mongoose ODM.

---

## Technology Stack

### Frontend
- **React 19** + **Vite** + **TypeScript**
- **Tailwind CSS v4** (Lavender & Sky Blue global theme tokens)
- **React Router v7** (SPA routing: `/`, `/projects/:slug`, `/admin/login`, `/admin`)
- **Motion** (`motion/react` — Framer Motion animations)
- **Lucide React** (icons)

### Backend
- **Node.js** + **Express.js** + **TypeScript**
- **REST API** architecture (`config/`, `controllers/`, `models/`, `routes/`, `middleware/`, `services/`, `utils/`)
- **Helmet**, strict origin **CORS**, **express-rate-limit**, **Zod** input validation, **Multer** safe file uploads

### Database & Authentication
- **MongoDB** + **Mongoose ODM** (9 schemas: `Admin`, `Profile`, `Project`, `Skill`, `Experience`, `Education`, `Certification`, `Achievement`, `ContactMessage`)
- Local persistent JSON fallback (`server/data/portfolio-db.json`) when `MONGODB_URI` is unset in local development
- Owner-only **JWT** authentication (`Authorization: Bearer`, held strictly in React memory) + **bcrypt** password hashing (no public registration)

---

## Folder Structure

```text
.
├── index.html                        # SEO metadata, OpenGraph, JSON-LD, typography
├── public/
│   ├── images/portfolio-bg.webp      # Custom lavender-blue grid background
│   ├── favicon.svg                   # Monogram favicon
│   ├── robots.txt                    # Search crawler directives
│   └── sitemap.xml                   # Public route sitemap
├── src/                              # React + Vite frontend
│   ├── assets/images/                # Profile portrait & static visual assets
│   ├── components/                   # Navbar, Footer, ProjectVisual, admin panels
│   ├── context/                      # In-memory JWT AuthContext
│   ├── hooks/                        # usePortfolio data hook
│   ├── pages/                        # HomePage, ProjectDetailPage, AdminLoginPage, AdminDashboardPage, NotFoundPage
│   ├── sections/                     # Hero, About, Experience, Projects, Skills, Education, Achievements, Contact
│   ├── services/                     # Typed REST API client (src/services/api.ts)
│   ├── types/                        # Shared TypeScript interfaces
│   ├── App.tsx
│   ├── index.css                     # Tailwind CSS v4 + global theme variables
│   └── main.tsx
├── server/
│   └── src/
│       ├── config/                   # Environment config (env.ts) & Mongoose connection (db.ts)
│       ├── controllers/              # MVC controllers (portfolio, contact, auth, admin)
│       ├── data/                     # Initial portfolio seed records
│       ├── middleware/               # JWT auth, rate limiters, Multer uploads, API error handler
│       ├── models/                   # 9 Mongoose schemas & indexes
│       ├── routes/                   # Modular routers (publicRoutes, authRoutes, adminRoutes, index)
│       ├── services/                 # Repository layer (MongoDB + local development store)
│       ├── utils/                    # Zod schemas, sanitizers, PDF résumé generator, admin seed CLI
│       └── app.ts                    # Express application factory (Helmet, CORS, JSON, routes)
├── server.ts                         # Full-stack Express + Vite server entry point
├── vercel.json                       # Vercel frontend SPA deployment config
├── render.yaml                       # Render backend deployment blueprint
├── .env.example                      # Documented environment variable placeholders
├── .gitignore
└── package.json
```

---

## Prerequisites

- **Node.js** v20+ (v22 recommended)
- **npm** v10+
- **MongoDB Atlas** cluster (or local MongoDB instance) for production persistence

---

## Installation & Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Add your `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD_HASH` in `.env` (never commit `.env`).

3. **Start the full-stack development server (port 3000):**
   ```bash
   npm run dev
   ```
   - Public portfolio: `http://localhost:3000`
   - Owner dashboard: `http://localhost:3000/admin`
   - Health endpoint: `http://localhost:3000/api/health`

4. **Type-check, build, and run in production mode:**
   ```bash
   npm run lint
   npm run build
   npm run start
   ```

---

## Environment Variables

### Frontend (Vercel / Vite)
| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_URL` | Split hosting only | Base URL of your Render backend (e.g. `https://ankit-raj-portfolio-api.onrender.com`). Leave empty when served from the same origin. |

### Backend (Render / Node.js)
| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | Optional | HTTP port for Express (default `3000`; auto-provided by Render). |
| `NODE_ENV` | Production | Set to `production` in deployed environments. |
| `MONGODB_URI` | Production | MongoDB Atlas connection string (`mongodb+srv://...`). If omitted locally, uses `server/data/portfolio-db.json`. |
| `JWT_SECRET` | Production | 64-character random hex secret for signing admin JWTs. |
| `CLIENT_URL` | Split hosting | Allowed frontend origin(s) for CORS (comma-separated, e.g. `https://ankit-raj.vercel.app`). |
| `ADMIN_EMAIL` | Recommended | Owner sign-in email for `/admin/login`. |
| `ADMIN_PASSWORD_HASH` | Recommended | Bcrypt hash of the owner password (`npm run seed:admin -- --hash "YourStrongPassword123!"`). |

---

## REST API Reference

### Public Read-Only & Contact Endpoints
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Server health check & active storage mode (`mongodb` or `local`) |
| `GET` | `/api/portfolio` | Full portfolio payload (profile, projects, skills, experiences, education, certifications, achievements) |
| `GET` | `/api/profile` | Public profile & social links |
| `GET` | `/api/projects` | Ordered list of portfolio projects |
| `GET` | `/api/projects/:slug` | Single project details by slug |
| `GET` | `/api/skills` | Technical skills grouped by category |
| `GET` | `/api/experiences` | Experience & leadership timeline |
| `GET` | `/api/education` | Education entries |
| `GET` | `/api/certifications` | Verified certifications |
| `GET` | `/api/achievements` | Achievements & competition honors |
| `GET` | `/api/resume/download` | Downloads uploaded custom PDF or live auto-generated PDF résumé |
| `POST` | `/api/contact` | Validated, rate-limited, honeypot-protected contact form submission saved to MongoDB |

### Owner-Only Auth Endpoints (No Public Registration)
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/auth/status` | Checks whether owner credentials are initialized |
| `POST` | `/api/auth/setup` | One-time initial owner setup (permanently locks once claimed or when env credentials are set) |
| `POST` | `/api/auth/login` | Owner sign-in returning a signed JWT Bearer token |
| `GET` | `/api/auth/me` | Verifies current owner JWT session |

### Protected Owner CMS Endpoints (`Authorization: Bearer <token>`)
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/admin/overview` | Counts, storage mode, and recent contact messages |
| `PUT` | `/api/admin/profile` | Update hero, about, education metadata, and social links |
| `POST / PUT / DELETE` | `/api/admin/projects` (`/:id`) | Create, update, or delete projects |
| `POST / PUT / DELETE` | `/api/admin/skills` (`/:id`) | Create, update, or delete technical skills |
| `POST / PUT / DELETE` | `/api/admin/experiences` (`/:id`) | Create, update, or delete experience entries |
| `POST / PUT / DELETE` | `/api/admin/education` (`/:id`) | Create, update, or delete education entries |
| `POST / PUT / DELETE` | `/api/admin/certifications` (`/:id`) | Create, update, or delete certifications |
| `POST / PUT / DELETE` | `/api/admin/achievements` (`/:id`) | Create, update, or delete achievements |
| `GET / PATCH / DELETE` | `/api/admin/messages` (`/:id/read`, `/:id`) | List, mark read/unread, or delete contact submissions |
| `POST` | `/api/admin/upload/image` | Upload JPG/PNG/WebP assets (5 MB max) |
| `POST / DELETE` | `/api/admin/upload/resume` | Upload custom PDF résumé (10 MB max) or reset to auto-generated PDF |

---

## Deployment Instructions

### 1. Database — MongoDB Atlas
1. Create a free **M0** cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, create a database user with **Read and write to any database** permissions.
3. Under **Network Access**, allow access from your Render service IPs (or `0.0.0.0/0` for dynamic cloud IPs).
4. Copy the connection string (`mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/ankit_portfolio?retryWrites=true&w=majority`).
5. On first boot with `MONGODB_URI`, the server automatically seeds your initial portfolio collections if empty.

### 2. Backend — Render
1. Push this repository to GitHub.
2. In Render, choose **New + -> Blueprint** (uses `render.yaml`) or create a **Web Service**:
   - **Build Command:** `npm install --include=dev && npm run build`
   - **Start Command:** `npm run start`
   - **Health Check Path:** `/api/health`
3. Add environment variables in Render:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your-mongodb-atlas-uri>`
   - `JWT_SECRET=<64-char-random-hex>`
   - `ADMIN_EMAIL=<your-admin-email>`
   - `ADMIN_PASSWORD_HASH=<bcrypt-hash-from-seed-cli>`
   - `CLIENT_URL=<your-vercel-url>` (update right after Vercel deployment)
4. Deploy and confirm `https://<your-render-service>.onrender.com/api/health` returns `"storage": "mongodb"`.

### 3. Frontend — Vercel
1. Import the GitHub repository in [Vercel](https://vercel.com).
2. Framework preset: **Vite** (`vercel.json` handles SPA client routing automatically).
3. Add the environment variable:
   - `VITE_API_URL=https://<your-render-service>.onrender.com`
4. Deploy, then copy your live Vercel URL into Render's `CLIENT_URL` variable so CORS allows authenticated admin requests.
