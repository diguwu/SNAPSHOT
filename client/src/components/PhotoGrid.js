import React from 'react';
import PhotoCard from './PhotoCard';

/**
 * Reusable grid container using Array.prototype.map() to render PhotoCard components
 * and graceful empty-state UI when filters yield zero photos.
 */
function PhotoGrid({
  photos,
  favoriteIds,
  onToggleFavorite,
  onOpenLightbox,
  density = 'comfortable',
  emptyTitle = 'No photographs match your filters',
  emptyDescription = 'Try clearing your search query or switching back to all categories.',
  onResetFilters,
}) {
  if (photos.length === 0) {
    return (
      <div className="empty-state" role="status">
        <h3>{emptyTitle}</h3>
        <p>{emptyDescription}</p>
        {onResetFilters && (
          <button
            type="button"
            className="btn-primary"
            onClick={onResetFilters}
          >
            Reset Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      className={`photo-grid ${
        density === 'compact' ? 'photo-grid--compact' : ''
      }`}
    >
      {photos.map((photo) => (
        <PhotoCard
          key={photo.id}
          photo={photo}
          isFavorite={favoriteIds.includes(photo.id)}
          onToggleFavorite={onToggleFavorite}
          onOpenLightbox={onOpenLightbox}
        />
      ))}
    </div>
  );
}

export default PhotoGrid;
