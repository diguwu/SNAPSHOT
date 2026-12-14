# SNAPSHOT — Full-Stack Photo Gallery Documentation

**Author:** `diguwu` (`digbijoyat2005@gmail.com`)  
**Repository:** https://github.com/diguwu/SNAPSHOT.git  
**Stack:** React 19 (Create React App), Node.js, Express 4, Mongoose 8, MongoDB Atlas

---

## 1. Project Structure

```text
SNAPSHOT/
├── client/                         # React 19 frontend (Create React App)
│   ├── public/                     # Static HTML, manifest, icons
│   │   ├── favicon.ico
│   │   ├── index.html
│   │   ├── logo192.png
│   │   ├── logo512.png
│   │   ├── manifest.json
│   │   └── robots.txt
│   ├── src/
│   │   ├── components/             # Reusable functional components & CSS Modules
│   │   │   ├── CollectionCard.js
│   │   │   ├── FilterBar.js
│   │   │   ├── FilterBar.module.css
│   │   │   ├── HeroBanner.js
│   │   │   ├── Icons.js
│   │   │   ├── LightboxModal.js
│   │   │   ├── LightboxModal.module.css
│   │   │   ├── Navbar.js
│   │   │   ├── Navbar.module.css
│   │   │   ├── PhotoCard.js
│   │   │   ├── PhotoCard.module.css
│   │   │   ├── PhotoGrid.js
│   │   │   └── ThemeToggle.js
│   │   ├── data/
│   │   │   └── photos.js           # Curated fallback dataset & category accents
│   │   ├── hooks/
│   │   │   └── useLocalStorage.js  # Custom React Hook for persistent state
│   │   ├── pages/                  # Routed views
│   │   │   ├── AddPhotoPage.js
│   │   │   ├── AddPhotoPage.module.css
│   │   │   ├── AdminDashboardPage.js
│   │   │   ├── AdminDashboardPage.module.css
│   │   │   ├── AuthGatePage.js
│   │   │   ├── AuthGatePage.module.css
│   │   │   ├── CollectionsPage.js
│   │   │   ├── FavoritesPage.js
│   │   │   ├── GalleryPage.js
│   │   │   ├── NotFoundPage.js
│   │   │   └── PhotoDetailPage.js
│   │   ├── services/
│   │   │   ├── authSession.js      # Portal authentication & offline fallback
│   │   │   └── photoApi.js         # REST API client (/api proxy)
│   │   ├── utils/
│   │   │   ├── downloadPhoto.js    # Multi-format Blob & SVG downloader
│   │   │   └── fallbackImage.js    # Deterministic offline SVG generator
│   │   ├── App.css
│   │   ├── App.jsx                 # Root routing, auth gate, theme & state sync
│   │   ├── App.test.js             # Frontend Jest + Testing Library suite (8 tests)
│   │   ├── index.css               # Global Light/Dark CSS variables
│   │   ├── index.js                # CRA entry loader -> main.jsx
│   │   ├── main.jsx                # ReactDOM root mount with BrowserRouter
│   │   ├── reportWebVitals.js
│   │   └── setupTests.js
│   ├── .gitignore
│   ├── package-lock.json
│   └── package.json
├── server/                         # Node.js + Express + MongoDB Atlas backend
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js               # Mongoose connection helper & health status
│   │   ├── controllers/
│   │   │   ├── authController.js   # Login, register, profile, users, clear favorites
│   │   │   └── photoController.js  # Photo CRUD, per-user favorites, downloads, seed
│   │   ├── data/
│   │   │   └── seedPhotos.js       # 12 curated starter photographs
│   │   ├── middleware/
│   │   │   └── authMiddleware.js   # requireAuth & requireAdmin RBAC middleware
│   │   ├── models/
│   │   │   ├── Photo.js            # Mongoose Photo schema
│   │   │   └── User.js             # Mongoose User schema (with favoritePhotoIds)
│   │   ├── routes/
│   │   │   ├── authRoutes.js       # /api/auth endpoints
│   │   │   └── photoRoutes.js      # /api/photos endpoints
│   │   ├── utils/
│   │   │   └── authToken.js        # scrypt hashing & HMAC-SHA256 tokens
│   │   ├── app.js                  # Express app, CORS, health & error middleware
│   │   ├── seed.js                 # Standalone database seed script
│   │   └── server.js               # Server entry point
│   ├── tests/
│   │   └── photos.test.js          # Backend API tests (3 tests via node --test)
│   ├── .env.example
│   ├── .gitignore
│   ├── package-lock.json
│   └── package.json
├── docs/
│   └── screenshots/                # Application screenshots
├── .gitignore
├── LICENSE                         # MIT License
├── package.json                    # Root scripts (npm run client, npm run server)
└── README.md
```

---

## 2. Frontend (`client/`)

### 2.1 `client/package.json`

Configures Create React App (`react-scripts` `5.0.1`), React `19.3.1`, `react-router-dom` `^6.30.6`, Testing Library packages, and the development `"proxy": "http://localhost:5000"` to forward `/api/*` requests to the Express backend.

```json
{
  "name": "snapshot-gallery-client",
  "version": "0.1.0",
  "private": true,
  "proxy": "http://localhost:5000",
  "dependencies": {
    "@testing-library/dom": "^10.4.2",
    "@testing-library/jest-dom": "^6.9.1",
    "@testing-library/react": "^16.3.3",
    "@testing-library/user-event": "^13.5.0",
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "react-router-dom": "^6.30.6",
    "react-scripts": "5.0.1",
    "web-vitals": "^2.1.4"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject"
  },
  "eslintConfig": {
    "extends": [
      "react-app",
      "react-app/jest"
    ]
  },
  "browserslist": {
    "production": [
      ">0.2%",
      "not dead",
      "not op_mini all"
    ],
    "development": [
      "last 1 chrome version",
      "last 1 firefox version",
      "last 1 safari version"
    ]
  }
}
```

### 2.2 `client/src/main.jsx`

Mounts the React application into `#root` using `ReactDOM.createRoot` wrapped in `React.StrictMode` and `BrowserRouter`. (`client/src/index.js` imports `./main.jsx` for Create React App entry resolution.)

```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './index.css';
import reportWebVitals from './reportWebVitals';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

reportWebVitals();
```

### 2.3 `client/src/App.jsx`

Manages the pre-load User/Admin portal gate (`AuthGatePage`), Light/Dark theme persistence (`data-theme`), per-user real-time favorites (`snapshot_favorites_by_user`), Express/MongoDB Atlas synchronization, refresh handling, and role-protected React Router routes.

```jsx
import React, { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import { INITIAL_PHOTOS } from './data/photos';
import { useLocalStorage } from './hooks/useLocalStorage';
import AddPhotoPage from './pages/AddPhotoPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AuthGatePage from './pages/AuthGatePage';
import CollectionsPage from './pages/CollectionsPage';
import FavoritesPage from './pages/FavoritesPage';
import GalleryPage from './pages/GalleryPage';
import NotFoundPage from './pages/NotFoundPage';
import PhotoDetailPage from './pages/PhotoDetailPage';
import {
  AUTH_STORAGE_KEY,
  clearFavoritesOnApi,
  createPhotoOnApi,
  deletePhotoOnApi,
  fetchCurrentUserFromApi,
  fetchPhotosFromApi,
  toggleFavoriteOnApi,
  updatePhotoOnApi,
} from './services/photoApi';
import './App.css';

/**
 * Root App component showing the pre-load User & Admin Login Portal
 * before mounting the authenticated Gallery & Admin Panel routes.
 */
function App() {
  const navigate = useNavigate();
  const [authSession, setAuthSession] = useLocalStorage(AUTH_STORAGE_KEY, null);
  const [theme, setTheme] = useLocalStorage('snapshot_theme', 'light');
  const [photos, setPhotos] = useState(INITIAL_PHOTOS);
  const [apiConnected, setApiConnected] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);
  const [favoritesByUser, setFavoritesByUser] = useLocalStorage(
    'snapshot_favorites_by_user',
    {}
  );

  const currentUser = authSession?.user || null;
  const userKey = currentUser?.email || '';
  const favoriteIds = userKey ? favoritesByUser[userKey] || [] : [];
  const isAdmin = currentUser?.role === 'admin';

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  useEffect(() => {
    if (!currentUser) return undefined;

    let ignore = false;

    async function loadPhotos() {
      try {
        const [remotePhotos, remoteUser] = await Promise.all([
          fetchPhotosFromApi(),
          fetchCurrentUserFromApi().catch(() => null),
        ]);
        if (ignore) return;
        setApiConnected(true);
        if (remotePhotos.length > 0) {
          setPhotos(remotePhotos);
        }
        if (remoteUser && Array.isArray(remoteUser.favoritePhotoIds)) {
          setFavoritesByUser((prev) => ({
            ...prev,
            [remoteUser.email]: remoteUser.favoritePhotoIds,
          }));
        }
      } catch {
        if (!ignore) {
          setApiConnected(false);
        }
      }
    }

    loadPhotos();
    return () => {
      ignore = true;
    };
  }, [currentUser, refreshTick, setFavoritesByUser]);

  const handleAuthenticated = (session) => {
    setAuthSession(session);
    if (session?.user?.email && Array.isArray(session.user.favoritePhotoIds)) {
      setFavoritesByUser((prev) => ({
        ...prev,
        [session.user.email]: session.user.favoritePhotoIds,
      }));
    }
    navigate(session?.user?.role === 'admin' ? '/admin' : '/', {
      replace: true,
    });
  };

  const handleRefresh = () => {
    setRefreshTick((prev) => prev + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    setAuthSession(null);
    navigate('/', { replace: true });
  };

  const handleToggleFavorite = (photoId) => {
    if (!userKey) return;
    const currentFavs = favoritesByUser[userKey] || [];
    const nextFavorite = !currentFavs.includes(photoId);

    setFavoritesByUser((prev) => {
      const existing = prev[userKey] || [];
      const updated = nextFavorite
        ? [...existing, photoId]
        : existing.filter((id) => id !== photoId);
      return { ...prev, [userKey]: updated };
    });

    if (apiConnected) {
      toggleFavoriteOnApi(photoId, nextFavorite)
        .then(({ photo: updatedPhoto, favoritePhotoIds }) => {
          if (updatedPhoto) {
            setPhotos((prev) =>
              prev.map((item) =>
                item.id === updatedPhoto.id ? updatedPhoto : item
              )
            );
          }
          if (Array.isArray(favoritePhotoIds)) {
            setFavoritesByUser((prev) => ({
              ...prev,
              [userKey]: favoritePhotoIds,
            }));
          }
        })
        .catch(() => {});
    } else {
      setPhotos((prev) =>
        prev.map((item) =>
          item.id === photoId
            ? {
                ...item,
                likes: Math.max(0, (item.likes || 0) + (nextFavorite ? 1 : -1)),
              }
            : item
        )
      );
    }
  };

  const handleAddPhoto = async (payload) => {
    if (apiConnected) {
      const created = await createPhotoOnApi(payload);
      setPhotos((prev) => [created, ...prev]);
      return created;
    }

    const slug = String(payload.title || 'photo')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const localPhoto = {
      id: `${slug}-${Date.now().toString(36)}`,
      title: payload.title.trim(),
      photographer: payload.photographer.trim(),
      location: payload.location?.trim() || 'Studio Archive',
      category: payload.category,
      aspectRatio: '4 / 3',
      camera: payload.camera?.trim() || 'Digital Archive',
      year: Number(payload.year) || new Date().getFullYear(),
      likes: 0,
      downloads: 0,
      featured: false,
      palette: ['#2c4a3e', '#88a898', '#e6dfd3'],
      imageUrl: payload.imageUrl.trim(),
      description: payload.description?.trim() || '',
      tags: String(payload.tags || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };
    setPhotos((prev) => [localPhoto, ...prev]);
    return localPhoto;
  };

  const handleUpdatePhoto = async (photoId, updates) => {
    if (apiConnected) {
      const updated = await updatePhotoOnApi(photoId, updates);
      setPhotos((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      return updated;
    }

    let nextRecord = null;
    setPhotos((prev) =>
      prev.map((item) => {
        if (item.id !== photoId) return item;
        nextRecord = { ...item, ...updates };
        return nextRecord;
      })
    );
    return nextRecord;
  };

  const handleToggleFeatured = async (photo) => {
    return handleUpdatePhoto(photo.id, { featured: !photo.featured });
  };

  const handleDeletePhoto = async (photoId) => {
    if (apiConnected) {
      await deletePhotoOnApi(photoId);
    }
    setPhotos((prev) => prev.filter((item) => item.id !== photoId));
    setFavoritesByUser((prev) => {
      const next = {};
      for (const [email, ids] of Object.entries(prev)) {
        next[email] = ids.filter((id) => id !== photoId);
      }
      return next;
    });
  };

  const handleClearFavorites = () => {
    if (!userKey) return;
    setFavoritesByUser((prev) => ({ ...prev, [userKey]: [] }));
    if (apiConnected) {
      clearFavoritesOnApi().catch(() => {});
    }
  };

  if (!currentUser) {
    return (
      <AuthGatePage
        onAuthenticated={handleAuthenticated}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />
    );
  }

  return (
    <div className="app-shell">
      <Navbar
        favoriteCount={favoriteIds.length}
        currentUser={currentUser}
        onLogout={handleLogout}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onRefresh={handleRefresh}
      />

      <main className="container app-main">
        <Routes>
          <Route
            path="/"
            element={
              isAdmin ? (
                <Navigate to="/admin" replace />
              ) : (
                <GalleryPage
                  key={refreshTick}
                  photos={photos}
                  favoriteIds={favoriteIds}
                  onToggleFavorite={handleToggleFavorite}
                />
              )
            }
          />
          <Route
            path="/collections"
            element={
              isAdmin ? (
                <Navigate to="/admin" replace />
              ) : (
                <CollectionsPage photos={photos} />
              )
            }
          />
          <Route
            path="/favorites"
            element={
              isAdmin ? (
                <Navigate to="/admin" replace />
              ) : (
                <FavoritesPage
                  photos={photos}
                  favoriteIds={favoriteIds}
                  onToggleFavorite={handleToggleFavorite}
                  onClearFavorites={handleClearFavorites}
                />
              )
            }
          />
          <Route
            path="/admin"
            element={
              isAdmin ? (
                <AdminDashboardPage
                  key={refreshTick}
                  photos={photos}
                  currentUser={currentUser}
                  onUpdatePhoto={handleUpdatePhoto}
                  onToggleFeatured={handleToggleFeatured}
                  onDeletePhoto={handleDeletePhoto}
                />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/add"
            element={
              isAdmin ? (
                <AddPhotoPage
                  onAddPhoto={handleAddPhoto}
                  apiConnected={apiConnected}
                />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/photo/:id"
            element={
              isAdmin ? (
                <Navigate to="/admin" replace />
              ) : (
                <PhotoDetailPage
                  photos={photos}
                  favoriteIds={favoriteIds}
                  onToggleFavorite={handleToggleFavorite}
                />
              )
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <footer className="app-footer">
        <div className="container app-footer__inner">
          <span>SNAPSHOT · Photo Gallery</span>
          <span>Curated Visual Archive</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
```

### 2.4 `client/src/components/CollectionCard.js`

Reusable functional component displaying each thematic category card using the lead photograph, dynamic inline accent badge, unique photographer list via `Set`/`map`, and fallback image support.

```jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORY_ACCENTS } from '../data/photos';
import { buildFallbackImage } from '../utils/fallbackImage';

/**
 * Reusable CollectionCard functional component displaying a category preview
 * computed dynamically from filtered photo arrays and inline accent styling.
 */
function CollectionCard({ category, photos }) {
  const leadPhoto = photos[0];
  const [imgSrc, setImgSrc] = useState(leadPhoto ? leadPhoto.imageUrl : '');
  const accent = CATEGORY_ACCENTS[category] || {
    bg: '#ece8e1',
    text: '#171614',
    border: '#d6d0c4',
  };

  return (
    <article className="collection-card">
      {leadPhoto && (
        <div className="collection-card__media">
          <img
            src={imgSrc}
            alt={`${category} collection cover`}
            loading="lazy"
            onError={() => setImgSrc(buildFallbackImage(leadPhoto))}
          />
          <span
            className="collection-card__pill"
            style={{
              backgroundColor: accent.bg,
              color: accent.text,
              borderColor: accent.border,
            }}
          >
            {photos.length} {photos.length === 1 ? 'photo' : 'photos'}
          </span>
        </div>
      )}

      <div className="collection-card__body">
        <h3>{category}</h3>
        <p>
          Featuring work by{' '}
          {[...new Set(photos.map((item) => item.photographer))].join(', ')}.
        </p>
        <Link
          to={`/?category=${encodeURIComponent(category)}`}
          className="btn-secondary"
        >
          Explore {category}
        </Link>
      </div>
    </article>
  );
}

export default CollectionCard;
```

---

## 3. Backend (`server/`)

### 3.1 `server/package.json`

Defines the Express/Mongoose API package scripts (`start`, `dev`, `seed`, `test`) and dependencies (`express`, `mongoose`, `cors`, `dotenv`, `nodemon`).

```json
{
  "name": "snapshot-gallery-server",
  "version": "1.0.0",
  "description": "Node.js, Express, and MongoDB Atlas REST API for the SNAPSHOT React Photo Gallery",
  "main": "src/server.js",
  "scripts": {
    "start": "node src/server.js",
    "dev": "nodemon src/server.js",
    "seed": "node src/seed.js",
    "test": "node --test tests/photos.test.js"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "dotenv": "^16.4.7",
    "express": "^4.21.2",
    "mongoose": "^8.9.5"
  },
  "devDependencies": {
    "nodemon": "^3.1.9"
  }
}
```

### 3.2 `server/src/config/db.js`

Handles connecting Mongoose to MongoDB Atlas via `MONGODB_URI` and exposes `getDatabaseStatus()` for `/api/health`.

```javascript
const mongoose = require('mongoose');

/**
 * Connects Mongoose to MongoDB Atlas using the MONGODB_URI environment variable.
 */
async function connectDB(uri) {
  if (!uri) {
    throw new Error(
      'MONGODB_URI is not set. Add your MongoDB Atlas connection string to server/.env'
    );
  }

  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  return conn;
}

function getDatabaseStatus() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return states[mongoose.connection.readyState] || 'unknown';
}

module.exports = { connectDB, getDatabaseStatus };
```

### 3.3 `server/src/app.js`

Configures the Express application with CORS, JSON parsing, `/api/health`, `/api/auth`, `/api/photos`, 404 fallback, and centralized Mongoose/HTTP error handling.

```javascript
const cors = require('cors');
const express = require('express');
const { getDatabaseStatus } = require('./config/db');
const { createAuthRouter } = require('./routes/authRoutes');
const { createPhotoRouter } = require('./routes/photoRoutes');

function createApp({ PhotoModel, UserModel, clientOrigin = '*' } = {}) {
  const app = express();

  app.use(
    cors({
      origin: clientOrigin === '*' ? true : clientOrigin.split(','),
      credentials: true,
    })
  );
  app.use(express.json({ limit: '5mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'snapshot-gallery-api',
      database: getDatabaseStatus(),
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', createAuthRouter(UserModel));
  app.use('/api/photos', createPhotoRouter(PhotoModel, UserModel));

  app.use((_req, res) => {
    res.status(404).json({ error: 'API route not found' });
  });

  app.use((err, _req, res, _next) => {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Duplicate record identifier' });
    }
    const status = err.statusCode || 500;
    return res.status(status).json({
      error: err.message || 'Internal server error',
    });
  });

  return app;
}

module.exports = { createApp };
```

### 3.4 `server/src/seed.js`

Standalone CLI script (`npm run seed`) that connects to MongoDB Atlas, idempotently upserts the 12 starter photographs via `bulkWrite`, and disconnects cleanly.

```javascript
require('dotenv').config();
const mongoose = require('mongoose');
const { connectDB } = require('./config/db');
const { SEED_PHOTOS } = require('./data/seedPhotos');
const { Photo } = require('./models/Photo');

async function runSeed() {
  try {
    await connectDB(process.env.MONGODB_URI);
    const operations = SEED_PHOTOS.map((photo) => ({
      updateOne: {
        filter: { id: photo.id },
        update: { $setOnInsert: photo },
        upsert: true,
      },
    }));
    await Photo.bulkWrite(operations);
    const total = await Photo.countDocuments();
    console.log(`MongoDB Atlas seed complete. Total photos: ${total}`);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

runSeed();
```

### 3.5 `server/src/server.js`

Server entry point (`npm run server` / `npm run server:prod`) that connects to MongoDB Atlas, auto-seeds starter photos if the collection is empty, and starts listening on `PORT` (`5000`).

```javascript
require('dotenv').config();
const { createApp } = require('./app');
const { connectDB } = require('./config/db');
const { SEED_PHOTOS } = require('./data/seedPhotos');
const { Photo } = require('./models/Photo');

const PORT = Number(process.env.PORT) || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:3000';
const AUTO_SEED = process.env.AUTO_SEED !== 'false';

async function startServer() {
  try {
    await connectDB(process.env.MONGODB_URI);
    console.log('Connected to MongoDB Atlas');

    if (AUTO_SEED) {
      const existingCount = await Photo.countDocuments();
      if (existingCount === 0) {
        await Photo.insertMany(SEED_PHOTOS);
        console.log(`Seeded ${SEED_PHOTOS.length} starter photographs.`);
      }
    }

    const app = createApp({ clientOrigin: CLIENT_ORIGIN });
    app.listen(PORT, () => {
      console.log(`SNAPSHOT Express API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
```

### 3.6 `server/src/models/Photo.js`

Defines the Mongoose `Photo` schema with category enum validation, slug generation helper (`slugifyTitle`), text search indexes, likes/downloads counters, and JSON serializer transform.

```javascript
const mongoose = require('mongoose');

const VALID_CATEGORIES = [
  'Nature',
  'Architecture',
  'Street',
  'Portrait',
  'Minimal',
];

function slugifyTitle(title) {
  return String(title || 'photo')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const photoSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Photo title is required'],
      trim: true,
      maxlength: 120,
    },
    photographer: {
      type: String,
      required: [true, 'Photographer name is required'],
      trim: true,
      maxlength: 80,
    },
    location: {
      type: String,
      trim: true,
      default: 'Studio Archive',
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: VALID_CATEGORIES,
        message: `Category must be one of: ${VALID_CATEGORIES.join(', ')}`,
      },
      index: true,
    },
    aspectRatio: {
      type: String,
      default: '4 / 3',
    },
    camera: {
      type: String,
      trim: true,
      default: 'Digital Archive',
    },
    year: {
      type: Number,
      default: () => new Date().getFullYear(),
      min: 1900,
      max: 2100,
    },
    likes: {
      type: Number,
      default: 0,
      min: 0,
    },
    downloads: {
      type: Number,
      default: 0,
      min: 0,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    isFavorite: {
      type: Boolean,
      default: false,
    },
    palette: {
      type: [String],
      default: ['#2c4a3e', '#88a898', '#e6dfd3'],
    },
    imageUrl: {
      type: String,
      required: [true, 'Image URL is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

photoSchema.index({
  title: 'text',
  photographer: 'text',
  location: 'text',
  tags: 'text',
});

const Photo = mongoose.model('Photo', photoSchema);

module.exports = { Photo, VALID_CATEGORIES, slugifyTitle };
```

### 3.7 `server/src/models/User.js`

Defines the Mongoose `User` schema with unique lowercase emails, hashed passwords (`passwordHash`), `user` / `admin` roles, per-user `favoritePhotoIds`, and automatic removal of `passwordHash` in JSON output.

```javascript
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    favoritePhotoIds: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

const User = mongoose.model('User', userSchema);

module.exports = { User };
```

---

## 4. Screenshots

### 4.1 Pre-Load Portal (User Login & Admin Login)

![User Login](screenshots/login-user.jpg)

![Admin Login](screenshots/login-admin.jpg)

### 4.2 User Gallery & Personal Favorites

![SNAPSHOT Gallery](screenshots/gallery-page.jpg)

![Personal Favorites](screenshots/favorites-page.jpg)

### 4.3 Photo Detail, Downloads & Lightbox Modal

![Photo Detail and Download Options](screenshots/photo-detail.jpg)

![Lightbox Slideshow Modal](screenshots/lightbox-modal.jpg)

### 4.4 Admin Dashboard, Upload (Live Preview) & Edit Modal

![Admin Dashboard](screenshots/admin-dashboard.png)

![Upload Photograph with Live Card Preview](screenshots/admin-add.jpg)

![Edit Photograph Modal](screenshots/admin-edit.jpg)
