import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeftIcon, DownloadIcon, HeartIcon } from '../components/Icons';
import LightboxModal from '../components/LightboxModal';
import PhotoCard from '../components/PhotoCard';
import { CATEGORY_ACCENTS } from '../data/photos';
import { recordDownloadOnApi } from '../services/photoApi';
import { DOWNLOAD_PRESETS, downloadPhoto } from '../utils/downloadPhoto';
import { buildFallbackImage } from '../utils/fallbackImage';

/**
 * Dynamic route (/photo/:id) reading URL params with useParams(),
 * rendering metadata, inline color palette swatches, download options,
 * and related photos via .filter()/.map().
 */
function PhotoDetailPage({ photos, favoriteIds, onToggleFavorite }) {
  const { id } = useParams();
  const photo = photos.find((item) => item.id === id);
  const [imgSrc, setImgSrc] = useState(photo ? photo.imageUrl : '');
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [activeDownloadId, setActiveDownloadId] = useState(null);
  const [downloadStatus, setDownloadStatus] = useState('');

  useEffect(() => {
    if (photo) {
      setImgSrc(photo.imageUrl);
    }
    setDownloadStatus('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [photo]);

  if (!photo) {
    return (
      <div className="empty-state">
        <h2>Photograph not found</h2>
        <p>The requested frame does not exist in the current archive.</p>
        <Link to="/" className="btn-primary">
          Return to Gallery
        </Link>
      </div>
    );
  }

  const isFavorite = favoriteIds.includes(photo.id);
  const displayLikes = photo.likes;
  const accent = CATEGORY_ACCENTS[photo.category] || {
    bg: '#ece8e1',
    text: '#171614',
    border: '#d6d0c4',
  };

  const relatedPhotos = photos
    .filter((item) => item.category === photo.category && item.id !== photo.id)
    .slice(0, 3);

  const handleDownloadPreset = async (preset) => {
    if (activeDownloadId) return;
    setActiveDownloadId(preset.id);
    setDownloadStatus('');
    try {
      const result = await downloadPhoto(photo, preset);
      if (result.ok) {
        setDownloadStatus(`Downloaded ${result.filename}`);
        recordDownloadOnApi(photo.id).catch(() => {});
      }
    } finally {
      setActiveDownloadId(null);
    }
  };

  return (
    <div className="page-stack">
      <div className="detail-breadcrumb">
        <Link to="/" className="btn-secondary">
          <ArrowLeftIcon />
          <span>Back to Gallery</span>
        </Link>
      </div>

      <article className="detail-layout">
        <div className="detail-layout__media">
          <img
            src={imgSrc}
            alt={`${photo.title} by ${photo.photographer}`}
            onError={() => setImgSrc(buildFallbackImage(photo))}
          />
        </div>

        <div className="detail-layout__info">
          <span
            className="detail-badge"
            style={{
              backgroundColor: accent.bg,
              color: accent.text,
              borderColor: accent.border,
            }}
          >
            {photo.category}
          </span>

          <h1 className="detail-title">{photo.title}</h1>
          <p className="detail-description">{photo.description}</p>

          <dl className="detail-specs">
            <div>
              <dt>Photographer</dt>
              <dd>{photo.photographer}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{photo.location}</dd>
            </div>
            <div>
              <dt>Camera &amp; Lens</dt>
              <dd>{photo.camera}</dd>
            </div>
            <div>
              <dt>Year &amp; Likes</dt>
              <dd>
                {photo.year} · {displayLikes} likes
              </dd>
            </div>
          </dl>

          <div className="detail-palette">
            <span className="detail-section-label">Color Palette</span>
            <div className="swatch-row">
              {photo.palette.map((hex) => (
                <div key={hex} className="swatch-item">
                  <span
                    className="swatch-dot"
                    style={{ backgroundColor: hex }}
                    aria-hidden="true"
                  />
                  <code>{hex}</code>
                </div>
              ))}
            </div>
          </div>

          <div className="detail-tags">
            {photo.tags.map((tag) => (
              <span key={tag} className="tag-pill">
                #{tag}
              </span>
            ))}
          </div>

          <div className="detail-downloads">
            <span className="detail-section-label">Download Options</span>
            <div className="download-options-grid">
              {DOWNLOAD_PRESETS.map((preset) => {
                const isBusy = activeDownloadId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleDownloadPreset(preset)}
                    disabled={Boolean(activeDownloadId)}
                    className="download-option-btn"
                  >
                    <DownloadIcon />
                    <span>{isBusy ? 'Preparing...' : preset.label}</span>
                  </button>
                );
              })}
            </div>
            {downloadStatus && (
              <p className="download-status" role="status">
                {downloadStatus}
              </p>
            )}
          </div>

          <div className="detail-actions">
            <button
              type="button"
              onClick={() => onToggleFavorite(photo.id)}
              className={isFavorite ? 'btn-primary' : 'btn-secondary'}
              aria-pressed={isFavorite}
            >
              <HeartIcon filled={isFavorite} />
              <span>{isFavorite ? 'Saved in Favorites' : 'Add to Favorites'}</span>
            </button>

            <Link
              to={`/?category=${encodeURIComponent(photo.category)}`}
              className="btn-secondary"
            >
              More in {photo.category}
            </Link>
          </div>
        </div>
      </article>

      {relatedPhotos.length > 0 && (
        <section className="related-section" aria-labelledby="related-heading">
          <h2 id="related-heading">More from {photo.category}</h2>
          <div className="photo-grid">
            {relatedPhotos.map((item) => (
              <PhotoCard
                key={item.id}
                photo={item}
                isFavorite={favoriteIds.includes(item.id)}
                onToggleFavorite={onToggleFavorite}
                onOpenLightbox={setLightboxPhoto}
              />
            ))}
          </div>
        </section>
      )}

      <LightboxModal
        photo={lightboxPhoto}
        photos={relatedPhotos}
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

export default PhotoDetailPage;
