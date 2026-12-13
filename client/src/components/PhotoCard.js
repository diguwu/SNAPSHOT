import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORY_ACCENTS } from '../data/photos';
import { recordDownloadOnApi } from '../services/photoApi';
import { downloadPhoto } from '../utils/downloadPhoto';
import { buildFallbackImage } from '../utils/fallbackImage';
import { DownloadIcon, ExpandIcon, HeartIcon } from './Icons';
import styles from './PhotoCard.module.css';

/**
 * Reusable PhotoCard functional component demonstrating:
 * - CSS Modules for locally scoped card styles
 * - Inline JS style objects for dynamic category colors and aspect ratio
 * - React Router Link navigation + interactive favoriting, download, & lightbox preview
 */
function PhotoCard({ photo, isFavorite, onToggleFavorite, onOpenLightbox }) {
  const [imgSrc, setImgSrc] = useState(photo.imageUrl);
  const [isDownloading, setIsDownloading] = useState(false);
  const accent = CATEGORY_ACCENTS[photo.category] || {
    bg: '#ece8e1',
    text: '#171614',
    border: '#d6d0c4',
  };

  const displayLikes = photo.likes;

  const handleQuickDownload = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    try {
      const result = await downloadPhoto(photo);
      if (result.ok) {
        recordDownloadOnApi(photo.id).catch(() => {});
      }
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <article className={styles.card}>
      <div
        className={styles.mediaWrap}
        style={{ aspectRatio: photo.aspectRatio || '4 / 3' }}
      >
        <Link
          to={`/photo/${photo.id}`}
          className={styles.imageLink}
          aria-label={`View details for ${photo.title}`}
        >
          <img
            src={imgSrc}
            alt={`${photo.title} by ${photo.photographer}`}
            loading="lazy"
            className={styles.image}
            onError={() => setImgSrc(buildFallbackImage(photo))}
          />
        </Link>

        <div className={styles.topOverlay}>
          <span
            className={styles.categoryBadge}
            style={{
              backgroundColor: accent.bg,
              color: accent.text,
              borderColor: accent.border,
            }}
          >
            {photo.category}
          </span>

          <div className={styles.actionGroup}>
            <button
              type="button"
              onClick={handleQuickDownload}
              disabled={isDownloading}
              className={styles.iconBtn}
              aria-label={`Download ${photo.title}`}
              title={isDownloading ? 'Downloading...' : 'Download photo'}
            >
              <DownloadIcon />
            </button>

            <button
              type="button"
              onClick={() => onOpenLightbox(photo)}
              className={styles.iconBtn}
              aria-label={`Quick preview ${photo.title}`}
              title="Quick preview"
            >
              <ExpandIcon />
            </button>

            <button
              type="button"
              onClick={() => onToggleFavorite(photo.id)}
              aria-pressed={isFavorite}
              aria-label={
                isFavorite
                  ? `Remove ${photo.title} from favorites`
                  : `Add ${photo.title} to favorites`
              }
              className={`${styles.iconBtn} ${
                isFavorite ? styles.iconBtnFavorited : ''
              }`}
              title={isFavorite ? 'Remove favorite' : 'Add to favorites'}
            >
              <HeartIcon filled={isFavorite} />
            </button>
          </div>
        </div>
      </div>

      <div className={styles.body}>
        <div className={styles.titleRow}>
          <h3 className={styles.title}>
            <Link to={`/photo/${photo.id}`} className={styles.titleLink}>
              {photo.title}
            </Link>
          </h3>
          <span className={styles.likes}>{displayLikes} likes</span>
        </div>

        <p className={styles.meta}>
          {photo.photographer} · {photo.location}
        </p>

        <div className={styles.tagRow}>
          {photo.tags.slice(0, 3).map((tag) => (
            <span key={tag} className={styles.tag}>
              #{tag}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

export default PhotoCard;
