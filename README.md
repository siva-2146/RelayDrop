# RelayDrop — Community-Based Peer-to-Peer Delivery Platform

RelayDrop is a full-stack MERN application connecting senders of small permitted parcels with verified travellers already heading along the same route.

## Features

- **3 Role-Based Workspaces**: Sender/Receiver (`user`), Traveller (`traveller`), and Operations Administrator (`admin` — never exposed via public registration).
- **Smart Delivery Matching**: Scores and ranks journeys by pickup proximity, OSRM road-route corridor deviation, travel date/departure compatibility, and parcel size/weight capacity.
- **Interactive Maps & Routing**: OpenStreetMap + React Leaflet interactive location pickers, route comparisons, Nominatim geocoding, and OSRM road route geometry via `/api/geo`.
- **Two-Stage Hashed OTP Verification**: Separate bcrypt-hashed, expiring Pickup OTP and Receiver-only Delivery OTP verified on the backend.
- **Real-Time & Persistent Notifications**: Socket.IO instant notifications backed by MongoDB notification history.
- **Trust, Safety & Admin Operations**: Permitted-parcel rules, traveller verification workflow, ratings & reviews, complaint reporting, dispute resolution, account suspension, and analytics dashboards.

## Project Structure

```text
relaydrop/
├── client/                  # React + Vite + Tailwind CSS + React Leaflet
│   └── src/
│       ├── components/      # Navbar, Footer, RouteMap, LocationField, ProtectedRoute, StatusBadge
│       ├── context/         # AuthContext (JWT + Socket.IO lifecycle)
│       ├── layouts/         # PublicLayout, DashboardLayout
│       ├── pages/
│       │   ├── public/      # LandingPage, AboutPage, HowItWorksPage, ContactPage
│       │   ├── auth/        # LoginPage, RegisterPage, AdminLoginPage
│       │   ├── user/        # UserDashboard, CreateDeliveryRequestPage, MyRequestsPage, FindTravellersPage, DeliveryTrackingPage
│       │   ├── traveller/   # TravellerDashboard, PublishJourneyPage, AvailableRequestsPage, MatchingDeliveriesPage, ActiveDeliveriesPage, DeliveryHistoryPage, EarningsSummaryPage
│       │   ├── shared/      # DeliveryDetailsPage, ProfileVerificationPage, NotificationsPage, ReviewsPage
│       │   └── admin/       # AdminDashboard, UserManagementPage, TravellerVerificationPage, DeliveryManagementPage, ComplaintManagementPage, ReportsAnalyticsPage
│       └── services/        # Axios API client
└── server/                  # Node.js + Express + Mongoose + Socket.IO
    ├── config/              # env.js, db.js (MongoDB + dev MongoMemoryServer fallback), cloudinary.js
    ├── controllers/         # auth, user, delivery, journey, matching, otp, notification, review, complaint, admin
    ├── middleware/          # auth.js (JWT + RBAC), upload.js (Multer), errorHandler.js
    ├── models/              # User, DeliveryRequest, Journey, Delivery, Review, Complaint, Notification, ContactMessage
    ├── routes/              # REST API routes under /api/*
    ├── services/            # geoService.js (Nominatim + OSRM), matchingService.js, otpService.js, notificationService.js
    ├── tests/               # Integration tests (node --test)
    └── utils/               # ApiError, apiResponse, asyncHandler, seed.js
```

## Getting Started

### 1. Environment Configuration

Copy the example environment files if needed:
- `server/.env.example` -> `server/.env`
- `client/.env.example` -> `client/.env`

**Development Fallbacks:**
- **MongoDB**: Connects to `MONGO_URI`. If no local MongoDB daemon is running and `USE_MEMORY_DB_FALLBACK=true` (development only), `mongodb-memory-server` starts automatically.
- **OTP Provider**: `OTP_PROVIDER=mock` prints OTPs to server logs and displays role-authorized dev OTP previews in Delivery Details.
- **Email / Password Reset (`nodemailer`)**: Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM` in `server/.env` to send real forgot-password OTP emails. When SMTP credentials are omitted in development, `nodemailer` falls back to `jsonTransport`, logs the OTP in the server console, and shows a dev preview banner on `/forgot-password`.
- **Cloudinary**: If `CLOUDINARY_*` credentials are omitted, uploaded parcel/profile/complaint images are stored in `server/uploads/` and served at `/uploads`.

### 2. Install & Seed Sample Data

```bash
cd relaydrop/server
npm install
npm run seed   # Optional: creates sample dev accounts (Admin, Sender, Receiver, Travellers)
```

```bash
cd relaydrop/client
npm install
```

### 3. Run Development Servers

```bash
# Terminal 1 (Backend on http://localhost:5000)
cd relaydrop/server
npm run dev

# Terminal 2 (Frontend on http://localhost:5173)
cd relaydrop/client
npm run dev
```

### 4. Run Integration Tests & Production Build

```bash
cd relaydrop/server
npm test

cd relaydrop/client
npm run build
```
