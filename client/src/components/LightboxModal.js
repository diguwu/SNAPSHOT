import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { recordDownloadOnApi } from '../services/photoApi';
import { DOWNLOAD_PRESETS, downloadPhoto } from '../utils/downloadPhoto';
import { buildFallbackImage } from '../utils/fallbackImage';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CloseIcon,
  DownloadIcon,
  HeartIcon,
} from './Icons';
import styles from './LightboxModal.module.css';

/**
 * Accessible quick-preview lightbox modal using useEffect for keyboard navigation
 * (Escape to close, Left/Right arrows to step through currently visible photos).
 */
function LightboxModal({
  photo,
  photos,
  isFavorite,
  onToggleFavorite,
  onSelectPhoto,
  onClose,
}) {
  const [imgSrc, setImgSrc] = useState(photo ? photo.imageUrl : '');
  const [selectedPresetId, setSelectedPresetId] = useState(
    DOWNLOAD_PRESETS[0].id
  );
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    if (photo) {
      setImgSrc(photo.imageUrl);
    }
  }, [photo]);

  useEffect(() => {
    if (!photo) return undefined;

    const currentIndex = photos.findIndex((item) => item.id === photo.id);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight' && photos.length > 1) {
        const nextIndex = (currentIndex + 1) % photos.length;
        onSelectPhoto(photos[nextIndex]);
      } else if (event.key === 'ArrowLeft' && photos.length > 1) {
        const prevIndex = (currentIndex - 1 + photos.length) % photos.length;
        onSelectPhoto(photos[prevIndex]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [photo, photos, onClose, onSelectPhoto]);

  if (!photo) return null;

  const currentIndex = photos.findIndex((item) => item.id === photo.id);
  const hasSiblings = photos.length > 1;

  const handlePrev = () => {
    const prevIndex = (currentIndex - 1 + photos.length) % photos.length;
    onSelectPhoto(photos[prevIndex]);
  };

  const handleNext = () => {
    const nextIndex = (currentIndex + 1) % photos.length;
    onSelectPhoto(photos[nextIndex]);
  };

  const handleDownload = async () => {
    if (isDownloading) return;
    const preset =
      DOWNLOAD_PRESETS.find((item) => item.id === selectedPresetId) ||
      DOWNLOAD_PRESETS[0];
    setIsDownloading(true);
    try {
      const result = await downloadPhoto(photo, preset);
      if (result.ok) {
        recordDownloadOnApi(photo.id).catch(() => {});
      }
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-label={`Preview of ${photo.title}`}
      onClick={onClose}
    >
      <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Close preview"
        >
          <CloseIcon />
        </button>

        <div className={styles.mediaPanel}>
          <img
            src={imgSrc}
            alt={photo.title}
            className={styles.image}
            onError={() => setImgSrc(buildFallbackImage(photo))}
          />

          {hasSiblings && (
            <>
              <button
                type="button"
                className={`${styles.navArrow} ${styles.navPrev}`}
                onClick={handlePrev}
                aria-label="Previous photograph"
              >
                <ArrowLeftIcon />
              </button>
              <button
                type="button"
                className={`${styles.navArrow} ${styles.navNext}`}
                onClick={handleNext}
                aria-label="Next photograph"
              >
                <ArrowRightIcon />
              </button>
            </>
          )}
        </div>

        <div className={styles.infoBar}>
          <div>
            <span className={styles.kicker}>
              {photo.category} · {photo.year}
            </span>
            <h2 className={styles.title}>{photo.title}</h2>
            <p className={styles.meta}>
              {photo.photographer} — {photo.location} · {photo.camera}
            </p>
          </div>

          <div className={styles.actions}>
            <div className={styles.downloadGroup}>
              <label htmlFor="lightbox-download-size" className="sr-only">
                Download resolution
              </label>
              <select
                id="lightbox-download-size"
                value={selectedPresetId}
                onChange={(event) => setSelectedPresetId(event.target.value)}
                className={styles.presetSelect}
              >
                {DOWNLOAD_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleDownload}
                disabled={isDownloading}
                className="btn-secondary"
              >
                <DownloadIcon />
                <span>{isDownloading ? 'Saving...' : 'Download'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onToggleFavorite(photo.id)}
              className={`btn-secondary ${isFavorite ? styles.favoritedBtn : ''}`}
            >
              <HeartIcon filled={isFavorite} />
              <span>{isFavorite ? 'Favorited' : 'Favorite'}</span>
            </button>

            <Link
              to={`/photo/${photo.id}`}
              className="btn-primary"
              onClick={onClose}
            >
              Full Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LightboxModal;
