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
