# Influencer DD-Platform (DigitalDose)

An enterprise-grade, end-to-end influencer marketing marketplace connecting verified content creators with leading brands across India and global markets.

---

## 📌 Table of Contents
- [Executive Overview](#-executive-overview)
- [System Architecture](#-system-architecture)
- [Technology Stack](#-technology-stack)
- [Repository Structure](#-repository-structure)
- [Core Platform Modules](#-core-platform-modules)
- [Environment Configuration](#-environment-configuration)
- [Getting Started & Local Setup](#-getting-started--local-setup)
- [Production Build & Single-Server Deployment](#-production-build--single-server-deployment)
- [Pre-Seeded Demo Accounts](#-pre-seeded-demo-accounts)
- [REST API Reference Matrix](#-rest-api-reference-matrix)
- [Documentation Portal](#-documentation-portal)

---

## 🌟 Executive Overview

The **Influencer DD-Platform** eliminates friction in creator marketing by providing:
- **Brand Partners**: Launch hyper-targeted multi-channel campaign briefs (Instagram, YouTube, TikTok, X, LinkedIn), review creator pitches, inspect live deliverable proof links, negotiate final pricing with completion bonuses, and release escrow payouts.
- **Influencer Creators**: Explore active campaigns, pitch bespoke deliverable packages with custom quotes, upload live submission URLs, track milestone reviews, and manage earnings ledgers.
- **Super Admins**: Oversee marketplace liquidity, audit brand expenditures, verify creator media kits, arbitrate disputes, and monitor platform-wide analytics.

---

## 🏗️ System Architecture

```
                                 ┌────────────────────────────────────────┐
                                 │       Frontend Client (React 19)       │
                                 │   Vite • Tailwind CSS • AntD • Zustand │
                                 └───────────────────▲────────────────────┘
                                                     │
                                           HTTP / REST + JWT Cookies
                                                     │
                                 ┌───────────────────▼────────────────────┐
                                 │      Backend API (Node / Express 5)    │
                                 │   Express.js • Mongoose • Cloudinary   │
                                 └──────────┬──────────────────┬──────────┘
                                            │                  │
                             ┌──────────────▼──────┐    ┌──────▼──────────┐
                             │   MongoDB Database  │    │  Cloudinary CDN │
                             └─────────────────────┘    └─────────────────┘
```

---

## 🛠️ Technology Stack

### Frontend (`/frontend`)
- **Core Framework**: React 19 (JavaScript ES6+), React Router 8
- **Build Tooling**: Vite 8 with Rolldown/Babel optimizations & code-splitting (`React.lazy`)
- **Styling**: Tailwind CSS v4, PostCSS, Custom Design System
- **UI Components & Icons**: Ant Design (`antd` v6), `@ant-design/icons`
- **Charts & Visuals**: Recharts
- **State Management**: Zustand (`useAuthStore`)
- **HTTP Client**: Axios (with HttpOnly cookie credentials)

### Backend (`/backend-js`)
- **Runtime**: Node.js (ES Modules)
- **Framework**: Express.js 5
- **Database & ODM**: MongoDB with Mongoose 9
- **Authentication**: JWT (JSON Web Tokens) with `cookie-parser` & `bcrypt` salting
- **Media Upload Pipeline**: Multer disk storage + Cloudinary SDK v2
- **Process & Config**: Dotenv, Nodemon

---

## 📁 Repository Structure

```
Influencer DD-platform/
├── backend-js/                     # Express.js REST API Backend
│   ├── src/
│   │   ├── controllers/            # Controller business logic
│   │   │   ├── brand.controller.js
│   │   │   ├── campaign.controller.js
│   │   │   ├── collaboration.controller.js
│   │   │   ├── influencer.controller.js
│   │   │   ├── influencerTask.controller.js
│   │   │   └── user.controller.js
│   │   ├── db/
│   │   │   └── index.js            # MongoDB Mongoose connection
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.js   # JWT verification & Admin RBAC
│   │   │   └── multer.middleware.js # File upload handler
│   │   ├── models/                 # Mongoose schemas
│   │   │   ├── brandProfile.model.js
│   │   │   ├── campaign.model.js
│   │   │   ├── campaignApplication.model.js
│   │   │   ├── collaboration.model.js
│   │   │   ├── influencerProfile.model.js
│   │   │   ├── influencerTask.model.js
│   │   │   └── user.model.js
│   │   ├── routes/                 # Express API routes
│   │   ├── scripts/                # Database seeders (seedData.js)
│   │   ├── utils/                  # Cloudinary & helper utilities
│   │   ├── app.js                  # Express middleware & SPA routing
│   │   └── index.js                # Server entry point
│   ├── package.json
│   └── .env
│
├── frontend/                       # React 19 Client SPA
│   ├── src/
│   │   ├── components/             # Reusable UI & Modal components
│   │   │   ├── collaborations/
│   │   │   │   └── CompleteCollaborationModal.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── pages/                  # Route views
│   │   │   ├── admin/              # Admin governance & oversight
│   │   │   ├── auth/               # Login, Register, Password Reset
│   │   │   ├── brand/              # Brand portal views
│   │   │   ├── influencer/         # Creator portal views
│   │   │   ├── LandingPage.jsx     # Public marketplace landing
│   │   │   ├── PrivacyPolicy.jsx
│   │   │   ├── TermsCondition.jsx
│   │   │   └── Disclosure.jsx
│   │   ├── stores/                 # Zustand state stores (authStore.js)
│   │   ├── utils/                  # API configurations (config.js)
│   │   ├── main.jsx                # App bootstrap & Lazy Routes
│   │   └── index.css               # Global styles & Tailwind
│   ├── package.json
│   └── vite.config.js
│
├── docs/                           # Interactive HTML Documentation Suite
│   ├── index.html                  # Master Documentation Hub
│   ├── auth-and-rbac.html          # Module 01: Auth & RBAC
│   ├── campaign-management.html    # Module 02: Campaigns & Discovery
│   ├── application-management.html # Module 03: Proposals & Applications
│   ├── collaboration-workflow.html # Module 04: Collaborations & Tasks
│   ├── payments-and-escrow.html    # Module 05: Pricing & Escrow
│   ├── profile-and-discovery.html  # Module 06: Profiles & Media Kits
│   └── admin-governance.html       # Module 07: Admin Governance
└── README.md                       # (This file) Complete Project Guide
```

---

## 🚀 Core Platform Modules

### 1. Authentication & Role-Based Access Control
- JWT cookie authentication with automatic password salting (`bcrypt`).
- Instant role provisioning: Auto-creates `BrandProfile` or `InfluencerProfile` upon registration.
- Route security through `verifyJWT` and `verifyAdminJWT` middlewares.

### 2. Campaign Builder & Discovery Engine
- Brands define multi-platform deliverables (Instagram Reels, YouTube Dedicated, TikTok, etc.), budget brackets (`min` / `max`), category tags, and application deadlines.
- Creators filter live opportunities via the authenticated explore dashboard.

### 3. Proposals, Custom Pricing & Application Triage
- Creators submit pitch proposals with custom fee quotes (`proposedPrice`) and portfolio sample links.
- Brands triage applicants (`pending` → `shortlisted` → `accepted` / `rejected`).
- Accepting an application automatically instantiates a `Collaboration` and seeds `InfluencerTask` deliverable items.

### 4. Collaboration Execution & Multi-Platform URL Deliverables
- Creators submit live publication URLs across platforms with notes and timestamps.
- Brands review deliverables with actionable revision requests or milestone approvals.
- Parent collaboration status automatically synchronizes as tasks are completed.

### 5. Final Pricing Negotiation & Escrow Settlement
- Brands review completed work and open the `CompleteCollaborationModal` to lock in the final compensation (`finalAmount`) including bonuses.
- 1-click escrow release updates payment status to `released` / `paid`.

### 6. Creator Media Kits & Cloudinary Asset Engine
- Creators showcase social followers and engagement rates across Instagram, YouTube, TikTok, Twitter/X, and Facebook alongside baseline rate cards.
- Global CDN media storage via Cloudinary.

---

## ⚙️ Environment Configuration

Create a `.env` file in `/backend-js` with the following variables:

```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
MONGODB_DATABASE=influencer_platform
CORS_ORIGIN=*
ACCESS_TOKEN_SECRET=your_jwt_secret_key_here
ACCESS_TOKEN_EXPIRY=7d
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

---

## 💻 Getting Started & Local Setup

### 1. Clone Repository & Install Dependencies
```bash
# Clone repository
git clone https://github.com/your-username/influencer-dd-platform.git
cd "Influencer DD-platform"

# Install backend dependencies
cd backend-js
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Seed Database with Demo Accounts & Campaigns
```bash
cd ../backend-js
npm run seed
```

### 3. Run Development Servers
Open two terminal windows:

**Terminal 1 (Backend - Port 3000):**
```bash
cd backend-js
npm run dev
```

**Terminal 2 (Frontend - Port 5173 with API Proxy):**
```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 🚢 Production Build & Single-Server Deployment

The platform is designed for unified single-server deployment:

1. **Build the Frontend**:
   ```bash
   cd frontend
   npm run build
   ```
   *Compiles code-split chunks to `backend-js/client`.*

2. **Start the Production Express Server**:
   ```bash
   cd ../backend-js
   npm start
   ```
   *Express listens on `PORT` (3000), serving REST APIs at `/api/v1/*` and the React frontend at `/`.*

---

## 🔑 Pre-Seeded Demo Accounts

To reseed at any time, run `npm run seed` in `backend-js`:

| Role | Account Name | Email | Password | Details |
|---|---|---|---|---|
| **Super Admin** | Platform Admin | `admin@gmail.com` | `admin123` | Platform oversight & moderation |
| **Brand** | CultFit Active | `brand.cultfit@example.com` | `pass12345` | Fitness & athletic sportswear |
| **Brand** | Forest Essentials | `brand.forest@example.com` | `pass12345` | Luxury Ayurvedic skincare |
| **Brand** | boAt Lifestyle Tech | `brand.boat@example.com` | `pass12345` | Audio & consumer tech |
| **Brand** | Blue Tokai Coffee | `brand.bluetokai@example.com` | `pass12345` | Artisanal cold brews |
| **Brand** | Nykaa Beauty | `brand.nykaa@example.com` | `pass12345` | Omnichannel cosmetics |
| **Influencer** | Rohan Sharma | `rohan.tech@example.com` | `pass12345` | Tech & Gadget reviewer (420k YT) |
| **Influencer** | Ananya Iyer | `ananya.beauty@example.com` | `pass12345` | Skincare & Beauty (280k IG) |
| **Influencer** | Kabir Mehra | `kabir.fit@example.com` | `pass12345` | Calisthenics Coach (360k IG) |
| **Influencer** | Rhea Kapoor | `rhea.style@example.com` | `pass12345` | Fashion & Styling (220k IG) |
| **Influencer** | Chef Kunal Verma | `kunal.eats@example.com` | `pass12345` | Food & Beverages (350k YT) |
| **Influencer** | Pooja Nair | `pooja.travels@example.com` | `pass12345` | Travel & Filmmaking (250k IG) |

---

## 📡 REST API Reference Matrix

### Authentication (`/api/v1/auth`)
- `POST /register`: Register brand or influencer account.
- `POST /login`: Authenticate and issue HttpOnly JWT cookie.
- `POST /logout`: Clear session cookie.
- `PUT /change-password`: Update authenticated user password.
- `GET /brands`: Super admin overview of registered brand profiles.

### Campaigns (`/api/v1/campaign`)
- `GET /`: List all campaigns with filters.
- `GET /active`: List active marketplace campaigns with populated brand details.
- `POST /create`: Brand creates a new campaign brief.
- `GET /my-campaigns`: Brand retrieves its own campaigns.
- `GET /:id`: Detailed campaign view with applications and tasks.
- `POST /:id/apply`: Influencer applies with pitch quote and deliverables.
- `GET /brand/applications`: Brand retrieves pitches across all campaigns.
- `GET /my-applications`: Influencer retrieves submitted applications.
- `PATCH /application/:applicationId/status`: Brand accepts, rejects, or shortlists applicant.

### Collaborations (`/api/v1/collaborations`)
- `GET /my-collaborations`: Retrieve active deals for logged-in user.
- `GET /:id`: Get collaboration details, tasks, and partner profile.
- `PATCH /:id/status`: Update deal status and finalize payout (`finalAmount`).
- `POST /:id/release-payment`: Brand releases escrow payment to creator.
- `GET /stats/overview`: Aggregated platform deal and payout metrics.

### Deliverable Tasks (`/api/v1/influencer-tasks`)
- `GET /collaboration/:collaborationId`: Get deliverable tasks for a deal.
- `PATCH /:id/submit`: Creator submits live deliverable URLs.
- `PATCH /:id/review`: Brand approves, rejects, or requests revisions on deliverables.

### Profiles (`/api/v1/influencer` & `/api/v1/brand`)
- `GET /api/v1/influencer/discover`: Public & brand creator talent discovery.
- `GET /api/v1/influencer/profile`: Retrieve logged-in creator media kit.
- `PUT /api/v1/influencer/profile`: Update creator bio, rate cards, and avatar.
- `GET /api/v1/brand/profile`: Retrieve brand profile and company logo.
- `PUT /api/v1/brand/profile`: Update brand profile information.

---

## 📖 Documentation Portal

An interactive, responsive HTML documentation suite is available in the [`docs/`](docs/index.html) directory:

- [**Master Documentation Hub**](docs/index.html)
- [Module 01: Authentication & RBAC](docs/auth-and-rbac.html)
- [Module 02: Campaign Lifecycle & Discovery](docs/campaign-management.html)
- [Module 03: Proposals & Applications](docs/application-management.html)
- [Module 04: Collaborations & Deliverables](docs/collaboration-workflow.html)
- [Module 05: Final Pricing & Escrow Settlement](docs/payments-and-escrow.html)
- [Module 06: Profiles, Media Kits & Discovery](docs/profile-and-discovery.html)
- [Module 07: Admin Governance & Oversight](docs/admin-governance.html)

---

## 📄 License
ISC License. Built by DigitalDose Development Team.
