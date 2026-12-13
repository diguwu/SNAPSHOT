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
