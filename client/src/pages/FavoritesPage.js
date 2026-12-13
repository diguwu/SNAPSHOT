import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import LightboxModal from '../components/LightboxModal';
import PhotoGrid from '../components/PhotoGrid';

/**
 * Favorites route reading persistent favorited IDs from App state (backed by localStorage).
 */
function FavoritesPage({
  photos,
  favoriteIds,
  onToggleFavorite,
  onClearFavorites,
}) {
  const [lightboxPhoto, setLightboxPhoto] = useState(null);

  const favoritePhotos = photos.filter((photo) =>
    favoriteIds.includes(photo.id)
  );

  return (
    <div className="page-stack">
      <section className="section-header section-header--split">
        <div>
          <span className="hero-banner__eyebrow">Saved Selection</span>
          <h1>Your Favorite Frames</h1>
          <p>
            {favoritePhotos.length > 0
              ? `You have saved ${favoritePhotos.length} ${
                  favoritePhotos.length === 1 ? 'photograph' : 'photographs'
                } to your personal shortlist.`
              : 'Tap the heart icon on any photograph to build your shortlist.'}
          </p>
        </div>

        <div className="section-header__actions">
          {favoritePhotos.length > 0 && (
            <button
              type="button"
              className="btn-secondary"
              onClick={onClearFavorites}
            >
              Clear Favorites
            </button>
          )}
          <Link to="/" className="btn-primary">
            Browse Gallery
          </Link>
        </div>
      </section>

      <PhotoGrid
        photos={favoritePhotos}
        favoriteIds={favoriteIds}
        onToggleFavorite={onToggleFavorite}
        onOpenLightbox={setLightboxPhoto}
        emptyTitle="No favorites saved yet"
        emptyDescription="Explore the gallery and click the heart button on any image to save it here."
      />

      <LightboxModal
        photo={lightboxPhoto}
        photos={favoritePhotos}
        isFavorite={
          lightboxPhoto ? favoriteIds.includes(lightboxPhoto.id) : false
        }
        onToggleFavorite={onToggleFavorite}
        onSelectPhoto={setLightboxPhoto}
        onClose={() => setLightboxPhoto(null)}
      />
    </div>
  );
}

export default FavoritesPage;
