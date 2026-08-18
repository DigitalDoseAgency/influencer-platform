# Project Context: Influencer DD-Platform (DigitalDose)

An end-to-end influencer marketing and brand collaboration platform connecting verified creators with brands across India and global markets.

---

## 📌 Executive Summary & Architecture

The **Influencer DD-Platform** provides a streamlined marketplace where:
- **Brands** can create targeted marketing campaigns, discover creators, review applicant pitches, manage deliverables, specify finalized payout prices in completion modals, and release escrow payments.
- **Influencers** can explore active brand briefs, submit proposals with custom pricing/deliverables, upload live submission proof links, track verification status, and manage earnings.
- **Admins** maintain platform integrity, oversee disputes, verify influencer profiles, and inspect analytical metrics.

```
                  ┌──────────────────────────────────────────────────┐
                  │                 Frontend (React)                 │
                  │   Vite • Tailwind CSS • Ant Design • Zustand     │
                  └───────────────▲───────────────────▲──────────────┘
                                  │                   │
                               HTTP/REST API      Auth / JWT
                                  │                   │
                  ┌───────────────▼───────────────────▼──────────────┐
                  │              Backend-JS (Node.js/Express)        │
                  │   Express.js • Mongoose • JWT • Cloudinary       │
                  └─────────────────────────┬────────────────────────┘
                                            │
                                  ┌─────────▼─────────┐
                                  │   MongoDB Database│
                                  └───────────────────┘
```

---

## 🛠️ Technology Stack

### Frontend (`/frontend`)
- **Core**: React 19, JavaScript (ES6+), React Router 7
- **Styling**: Tailwind CSS, PostCSS, Vanilla CSS
- **Component UI & Icons**: Ant Design (`antd`), `@ant-design/icons`
- **State Management**: Zustand (`useAuthStore`)
- **API Client**: Axios (with HTTP-only cookies and credentials support)
- **Tooling**: Vite, Rollup/Rolldown

### Backend (`/backend-js`)
- **Runtime**: Node.js (ES Modules)
- **Framework**: Express.js 5
- **Database & ODM**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens) with `cookie-parser` & `bcrypt` password hashing
- **File Uploads & Media**: Multer (disk storage) + Cloudinary SDK
- **Development Tooling**: Nodemon, Dotenv

---

## 📁 Repository Directory Structure

```
Influencer DD-platform/
├── backend-js/
│   ├── src/
│   │   ├── controllers/            # Business logic handlers
│   │   │   ├── brand.controller.js
│   │   │   ├── campaign.controller.js
│   │   │   ├── collaboration.controller.js
│   │   │   ├── influencer.controller.js
│   │   │   ├── influencerTask.controller.js
│   │   │   └── user.controller.js
│   │   ├── db/
│   │   │   └── index.js            # MongoDB database connection
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.js   # JWT authentication & role authorization
│   │   │   └── multer.middleware.js # File upload handling
│   │   ├── models/                 # Mongoose schemas & data models
│   │   │   ├── brandProfile.model.js
│   │   │   ├── campaign.model.js
│   │   │   ├── campaignApplication.model.js
│   │   │   ├── collaboration.model.js
│   │   │   ├── influencerProfile.model.js
│   │   │   ├── influencerTask.model.js
│   │   │   └── user.model.js
│   │   ├── routes/                 # API endpoints & route definitions
│   │   │   ├── brand.route.js
│   │   │   ├── campaign.route.js
│   │   │   ├── collaboration.route.js
│   │   │   ├── influencer.routes.js
│   │   │   ├── influencerTask.route.js
│   │   │   └── user.route.js
│   │   ├── scripts/                # Database seeders
│   │   │   ├── seedAdmin.js
│   │   │   └── seedData.js
│   │   ├── utils/                  # Cloudinary, error handling, helpers
│   │   ├── app.js                  # Express app setup, CORS, middleware
│   │   └── index.js                # Server entry point
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── assets/                 # SVGs, images, static assets
│   │   ├── components/             # Reusable UI components
│   │   │   ├── collaborations/
│   │   │   │   └── CompleteCollaborationModal.jsx  # Final price & completion modal
│   │   │   ├── Navbar.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── pages/                  # Route views
│   │   │   ├── admin/              # Admin dashboard & management views
│   │   │   ├── auth/               # Login, Register, Password Reset
│   │   │   ├── brand/              # Brand portal (Campaigns, Collaborations, Payments, etc.)
│   │   │   │   ├── CampaignApplications.jsx
│   │   │   │   ├── Campaigns.jsx
│   │   │   │   ├── CollaborationDetails.jsx
│   │   │   │   ├── Collaborations.jsx
│   │   │   │   ├── CreateCampaign.jsx
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── DiscoverInfluencer.jsx
│   │   │   │   ├── InfluencerProfileView.jsx
│   │   │   │   ├── Payments.jsx
│   │   │   │   ├── Profile.jsx
│   │   │   │   └── Settings.jsx
│   │   │   ├── influencer/         # Influencer portal
│   │   │   │   ├── Applications.jsx
│   │   │   │   ├── Campaings.jsx
│   │   │   │   ├── CollaborationDetails.jsx
│   │   │   │   ├── Collaborations.jsx
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── Payments.jsx
│   │   │   │   ├── Profile.jsx
│   │   │   │   └── Settings.jsx
│   │   │   ├── Disclosure.jsx
│   │   │   ├── LandingPage.jsx
│   │   │   ├── PrivacyPolicy.jsx
│   │   │   └── TermsCondition.jsx
│   │   ├── stores/                 # Zustand state stores (authStore.js)
│   │   ├── utils/                  # Config, API routes map (`config.js`)
│   │   ├── AppAdmin.jsx
│   │   ├── AppBrand.jsx
│   │   ├── AppInfluencer.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
└── context.md                      # (This file) Complete project reference
```

---

## 🗄️ Database Schemas & Models

### 1. `User` (`user.model.js`)
- `name`: String (required)
- `email`: String (required, unique, lowercase, trimmed)
- `password`: String (hashed with bcrypt)
- `role`: Enum `["admin", "brand", "influencer"]` (default: `"influencer"`)
- `status`: Enum `["active", "inactive", "pending"]`
- `profileImage`: String (Cloudinary URL / avatar)

### 2. `BrandProfile` (`brandProfile.model.js`)
- `userId`: Ref `Users` (required, unique)
- `companyName`: String
- `description`: String
- `location`: String
- `contactPhone`: String
- `Image`: String (Brand logo URL)

### 3. `InfluencerProfile` (`influencerProfile.model.js`)
- `userId`: Ref `Users` (required, unique)
- `bio`: String
- `category`: Array of Strings (e.g. `["Tech", "Fitness", "Beauty"]`)
- `location`, `languages`: Strings / Arrays
- `socialPlatforms`: Detailed follower counts & engagement rates for **Instagram**, **YouTube**, **TikTok**, **X (Twitter)**, **Facebook**
- `pricing`: `{ post: Number, reel: Number, story: Number }`
- `verification`: Enum `["unverified", "pending", "verified"]`
- `work`: Array of portfolio samples `{ title, url, engagement }`

### 4. `Campaign` (`campaign.model.js`)
- `brandId`: Ref `Users` (required)
- `name`: String (required)
- `description`: String
- `category`: String
- `budget`: `{ min: Number, max: Number }`
- `platforms`: Array of Strings (`Instagram`, `YouTube`, `TikTok`, `LinkedIn`, etc.)
- `contentTypes`: Array of Strings (`Reels`, `Post`, `Story Set`, `Dedicated Video`)
- `requirements`, `targetAudience`: Strings
- `startDate`, `endDate`, `applicationDeadline`: Dates
- `status`: Enum `["draft", "active", "completed", "cancelled"]`

### 5. `CampaignApplication` (`campaignApplication.model.js`)
- `campaignId`: Ref `Campaigns` (required)
- `influencerId`: Ref `Users` (required)
- `message`, `pitch`: Strings
- `proposedDeliverables`: String
- `proposedPrice`: Number
- `portfolioSampleUrl`: String
- `status`: Enum `["pending", "shortlisted", "accepted", "rejected", "withdrawn"]`
- `appliedAt`: Date

### 6. `Collaboration` (`collaboration.model.js`)
- `campaignId`: Ref `Campaigns` (required)
- `brandId`: Ref `Users` (required)
- `influencerId`: Ref `Users` (required)
- `applicationId`: Ref `CampaignApplications`
- `agreedAmount`: Number (initial contract fee agreed upon acceptance)
- `finalAmount`: Number (finalized payout amount specified by brand upon completion)
- `completionNotes`: String (brand remarks/bonus rationale)
- `completedAt`: Date
- `startDate`, `endDate`: Dates
- `status`: Enum `["active", "submitted", "approved", "completed", "rejected", "cancelled"]`
- `paymentStatus`: Enum `["pending", "in_escrow", "released", "paid", "refunded"]`
- `paidAt`: Date

### 7. `InfluencerTask` (`influencerTask.model.js`)
- `campaignId`, `influencerId`, `collaborationId`: References
- `title`, `deliverableType`: Strings
- `submissions`: Array of `{ platform, url, submittedAt, notes }`
- `status`: Enum `["pending", "in_progress", "submitted", "approved", "revision_requested", "rejected", "completed"]`
- `feedback`: String (review feedback from brand)

---

## 🔄 Core Collaboration & Payout Lifecycle

```mermaid
graph TD
    A[Brand Creates Campaign] --> B[Influencers Submit Applications]
    B --> C[Brand Accepts Application]
    C --> D[Collaboration Created: Status = Active, Payment = In Escrow]
    D --> E[Influencer Uploads Deliverable Submission Links]
    E --> F[Brand Reviews Task: Approve / Request Revision / Reject]
    F -->|All Deliverables Approved| G[Brand Clicks 'Complete & Specify Final Price']
    G --> H[Modal Opens: Sets Final Price + Optional Notes & Bonus]
    H --> I[Collaboration Status = Completed with Final Amount]
    I --> J[Brand Releases Payout to Creator via Payments Dashboard]
    J --> K[Payment Status = Released / Paid]
```

---

## 📡 API Endpoints Overview

### Authentication (`/api/v1/auth`)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/auth/register` | Register new user account (`brand` or `influencer`) |
| POST | `/api/v1/auth/login` | Login and issue JWT cookie |
| POST | `/api/v1/auth/logout` | Clear auth cookie |
| POST | `/api/v1/auth/change-password` | Change user password |

### Campaigns (`/api/v1/campaign`)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/campaign` | List all public campaigns |
| GET | `/api/v1/campaign/active` | List active campaigns |
| POST | `/api/v1/campaign/create` | Brand creates a new campaign |
| GET | `/api/v1/campaign/my-campaigns` | Brand retrieves own campaigns |
| GET | `/api/v1/campaign/my-applications`| Influencer retrieves submitted applications |
| GET | `/api/v1/campaign/:id` | Get campaign details |
| POST | `/api/v1/campaign/:id/apply` | Influencer applies to campaign |
| PATCH | `/api/v1/campaign/application/:appId/status` | Update application status (`accepted`, `rejected`, etc.) |

### Collaborations (`/api/v1/collaborations`)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/collaborations/my-collaborations` | Fetch collaborations for authenticated brand or creator |
| GET | `/api/v1/collaborations/:id` | Get collaboration details, tasks, and profile data |
| POST | `/api/v1/collaborations` | Create collaboration |
| PATCH | `/api/v1/collaborations/:id` | Update collaboration terms |
| PATCH | `/api/v1/collaborations/:id/status` | Update status (`completed`, `active`, etc.) & set `finalAmount` / `completionNotes` |
| POST | `/api/v1/collaborations/:id/release-payment` | Brand releases payment to creator |
| GET | `/api/v1/collaborations/stats/overview` | Aggregated collaboration counts and payout metrics |

### Influencer Tasks (`/api/v1/influencer-tasks`)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/influencer-tasks/collaboration/:collabId` | Get all deliverable tasks for a deal |
| POST | `/api/v1/influencer-tasks/:id/submit` | Influencer submits deliverable proof URLs |
| PATCH | `/api/v1/influencer-tasks/:id/review` | Brand approves or requests revision on task |

---

## 🔐 Default Demo Accounts & Seed Credentials

To reseed the database at any time, run `npm run seed` in `/backend-js`.

| Role | Email | Password | Details |
|---|---|---|---|
| **Super Admin** | `admin@gmail.com` | `admin123` | Platform oversight & user management |
| **Brand (CultFit Active)** | `brand.cultfit@example.com` | `pass12345` | Fitness & activewear campaigns |
| **Brand (Forest Essentials)** | `brand.forest@example.com` | `pass12345` | Ayurvedic skincare & beauty |
| **Brand (boAt Lifestyle)** | `brand.boat@example.com` | `pass12345` | Audio & consumer tech |
| **Brand (Blue Tokai)** | `brand.bluetokai@example.com` | `pass12345` | Specialty coffee & beverages |
| **Brand (Nykaa Beauty)** | `brand.nykaa@example.com` | `pass12345` | Omnichannel beauty & cosmetics |
| **Influencer (Rohan Sharma)** | `rohan.tech@example.com` | `pass12345` | Tech & Gadget reviewer (420k YT) |
| **Influencer (Ananya Iyer)** | `ananya.beauty@example.com` | `pass12345` | Ayurvedic Skincare creator (280k IG) |
| **Influencer (Kabir Mehra)** | `kabir.fit@example.com` | `pass12345` | Calisthenics & Strength coach (360k IG) |
| **Influencer (Rhea Kapoor)** | `rhea.style@example.com` | `pass12345` | Indo-Western styling creator (220k IG) |
| **Influencer (Kunal Verma)** | `kunal.eats@example.com` | `pass12345` | Street food & cold brew creator (350k YT) |
| **Influencer (Pooja Nair)** | `pooja.travels@example.com` | `pass12345` | Himalayan trail filmmaker (250k IG) |

---

## 🚀 Running the Project Locally

### 1. Backend Setup
```bash
cd backend-js
npm install
npm run seed     # Seeds initial accounts, campaigns, and collaborations
npm run dev      # Starts server on http://localhost:3000
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev      # Starts Vite dev server on http://localhost:5173
```
