# 📸 SNAPSHOT — Interactive Full-Stack Photo Gallery

A modern, full-stack **Photo Gallery & Visual Archive** built with **React (Create React App)**, **Node.js / Express**, and **MongoDB Atlas**. Users can explore curated photography across **Nature**, **Architecture**, **Street**, **Portrait**, and **Minimal** studies, while Administrators manage the archive through a dedicated **Admin Dashboard** and **Upload Studio**.

---

## ✨ Key Features

- **Pre-Load Dual-Role Access Portal:** Split-screen entrance featuring an interactive auto-advancing **Featured Photo Showcase** on the left and switchable **User Login** (with new user registration) & **Admin Login** tabs on the right (`POST /api/auth/login`, `POST /api/auth/register`), backed by HMAC-SHA256 signed tokens and `scrypt` password hashing.
- **Curated Interactive Gallery:** Instant search by title, photographer, location, or tag; category filtering; sorting (*Featured*, *Most Liked*, *Newest*, *Title A–Z*); **Relaxed / Compact** grid density switching; and an accessible **Lightbox Slideshow** (`←` / `→` / `Esc` keyboard support).
- **Real-Time Per-User Favorites & Multi-Format Downloads:** Each user starts with zero favorites and maintains their own persisted shortlist in MongoDB Atlas (`PATCH /api/photos/:id/favorite`, `DELETE /api/auth/favorites`), alongside multi-resolution downloads (*Web 960×720*, *HD Print 1920×1440*, *Square 900×900*, and offline *Vector Poster SVG*) with download tracking (`POST /api/photos/:id/download`).
- **Dynamic Dark & Light Themes:** Warm alabaster and terracotta light palette paired with an obsidian dark theme via a one-click **Sun / Moon** theme toggle (`☀️` / `🌙`) persisted in `localStorage`.
- **Dedicated Admin Dashboard (`/admin`):**
  - 4 live KPI stat cards (*Total Gallery Photos*, *Our Users*, *Collections*, *Our Photographers*).
  - **Our Users Modal:** Lists registered portal users with email and role.
  - **Collections & Photographers Modals:** Category and photographer breakdowns with one-click table filtering.
  - **Manage Photographs:** **Table / Cards** views with search, category filter, sort, split **View** Lightbox modal, **Edit Photograph** modal (`PATCH /api/photos/:id`), **Delete** (`DELETE /api/photos/:id`), and **+ Add New Photo** (`/add` with real-time **Live Card Preview**).

---

## 📸 Screenshots

### 1. Pre-Load Portal (Photo Showcase & Switchable User / Admin Tabs)
| User Login | Admin Login |
| :---: | :---: |
| ![User Login](docs/screenshots/login-user.jpg) | ![Admin Login](docs/screenshots/login-admin.jpg) |

### 2. User Gallery & Personal Favorites
| Curated Gallery | Personal Favorites |
| :---: | :---: |
| ![SNAPSHOT Gallery](docs/screenshots/gallery-page.jpg) | ![User Favorites](docs/screenshots/favorites-page.jpg) |

### 3. Photo Detail, Downloads & Lightbox Preview
| Photo Detail & Download Options | Interactive Lightbox Slideshow |
| :---: | :---: |
| ![Photo Detail](docs/screenshots/photo-detail.jpg) | ![Lightbox Modal](docs/screenshots/lightbox-modal.jpg) |

### 4. Admin Dashboard
![Admin Dashboard](docs/screenshots/admin-dashboard.png)

### 5. Admin Actions — Upload (Live Preview) & Edit
| Upload Photograph (Live Card Preview) | Edit Photograph Modal |
| :---: | :---: |
| ![Add Photo](docs/screenshots/admin-add.jpg) | ![Edit Photo](docs/screenshots/admin-edit.jpg) |

---

## 🗂️ Project Structure

```text
SNAPSHOT/
├── client/                         # React 19 frontend (Create React App)
│   ├── public/                     # Static HTML, manifest, icons
│   └── src/
│       ├── components/             # Navbar, HeroBanner, FilterBar, PhotoGrid, PhotoCard, LightboxModal, CollectionCard, ThemeToggle, Icons
│       ├── data/photos.js          # Fallback starter photos & category accent tokens
│       ├── hooks/useLocalStorage.js# Custom React Hook for persistent state
│       ├── pages/                  # AuthGatePage, GalleryPage, CollectionsPage, FavoritesPage, PhotoDetailPage, AdminDashboardPage, AddPhotoPage, NotFoundPage
│       ├── services/               # authSession.js & photoApi.js (/api proxy)
│       ├── utils/                  # downloadPhoto.js & fallbackImage.js
│       ├── App.jsx                 # Routing, role-based access, theme & API sync
│       ├── main.jsx                # ReactDOM root mount
│       ├── index.js                # CRA entry loader -> main.jsx
│       └── App.test.js             # Frontend unit & integration tests (7 tests)
├── server/                         # Node.js + Express + Mongoose backend
│   ├── src/
│   │   ├── config/db.js            # MongoDB Atlas connection helper
│   │   ├── controllers/            # authController.js & photoController.js
│   │   ├── data/seedPhotos.js      # Auto-seeder for 12 starter photographs
│   │   ├── middleware/             # requireAuth & requireAdmin middleware
│   │   ├── models/                 # Mongoose schemas (Photo, User)
│   │   ├── routes/                 # /api/auth and /api/photos REST endpoints
│   │   ├── utils/authToken.js      # scrypt password hashing & HMAC-SHA256 tokens
│   │   ├── app.js                  # Express app & CORS setup
│   │   ├── seed.js                 # Standalone database seed script
│   │   └── server.js               # Server entry point
│   ├── tests/photos.test.js        # Backend Node test runner suite (3 tests)
│   └── .env.example                # Environment variable template
├── docs/screenshots/               # App screenshots for documentation
├── package.json                    # Root scripts (npm run client, npm run server)
└── README.md
```

---

## 🛠️ Tech Stack

- **Frontend:** React 19, React Router DOM v6, CSS Custom Properties (Light & Dark Themes), CSS Modules, Inline Dynamic Styles
- **Backend:** Node.js, Express 4, Mongoose 8, Node `crypto` (`scrypt` + HMAC-SHA256), CORS, Dotenv
- **Database:** MongoDB Atlas
- **Testing:** Jest, React Testing Library, Node Built-in Test Runner (`node --test`)

---

## 🔌 API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server and MongoDB Atlas connection status |
| `POST` | `/api/auth/login` | Public | User or Admin login + token issue |
| `POST` | `/api/auth/register` | Public | Register a new User account (`role: 'user'`) |
| `GET` | `/api/auth/me` | Authenticated | Fetch active user profile & real-time favorites |
| `DELETE` | `/api/auth/favorites` | Authenticated | Clear signed-in user's favorites |
| `GET` | `/api/auth/users` | Admin | List registered portal users (*Our Users*) |
| `GET` | `/api/photos` | Public | Fetch photos (supports `category`, `search`, `sort`, `favoritesOnly`) |
| `GET` | `/api/photos/:id` | Public | Fetch single photograph by slug or Mongo `_id` |
| `POST` | `/api/photos` | Admin | Publish a new photograph |
| `PATCH` | `/api/photos/:id` | Admin | Update an existing photograph |
| `PATCH` | `/api/photos/:id/favorite` | Authenticated | Toggle per-user favorite & update likes count |
| `POST` | `/api/photos/:id/download` | Authenticated | Increment photograph download count |
| `POST` | `/api/photos/seed` | Admin | Idempotently upsert the 12 starter photographs |
| `DELETE` | `/api/photos/:id` | Admin | Remove a photograph |

---

## 🚀 Setup & Running Locally

### 1. Configure Environment (`server/.env`)
Copy `server/.env.example` to `server/.env` and add your MongoDB Atlas connection string:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/snapshot_gallery?retryWrites=true&w=majority&appName=Cluster0
CLIENT_ORIGIN=http://localhost:3000
AUTO_SEED=true
AUTH_SECRET=your_random_auth_secret
ADMIN_EMAIL=admin@snapshot.dev
ADMIN_PASSWORD=admin123
DEMO_USER_EMAIL=user@snapshot.dev
DEMO_USER_PASSWORD=user123
```

### 2. Install Dependencies
```powershell
npm run install:all
```

### 3. Run Backend & Frontend (from root `SNAPSHOT/`)
- **Start Backend (`server/`):**
  ```powershell
  npm run server
  ```
  > Runs on `http://localhost:5000` and automatically seeds 12 starter photographs into MongoDB Atlas if the collection is empty.

- **Start Frontend (`client/`):**
  ```powershell
  npm run client
  ```
  > Opens `http://localhost:3000` (proxies `/api/*` requests to `http://localhost:5000`).

---

## 🧪 Running Tests

- **Backend tests (`server/`):**
  ```powershell
  npm run test:server
  ```
- **Frontend tests (`client/`):**
  ```powershell
  npm run test:client
  ```
