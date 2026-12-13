import React from 'react';
import { GALLERY_SUBTITLE } from '../data/photos';

/**
 * Reusable editorial hero header displaying dynamic JavaScript variables
 * and summary counters derived from application state.
 */
function HeroBanner({ totalPhotos, visiblePhotos, favoriteCount, activeCategory }) {
  const headline =
    activeCategory === 'All'
      ? 'Curated Frames & Light'
      : `${activeCategory} Photography`;

  return (
    <section className="hero-banner" aria-labelledby="gallery-heading">
      <div className="hero-banner__content">
        <span className="hero-banner__eyebrow">Curated Photography · Visual Archive</span>
        <h1 id="gallery-heading" className="hero-banner__title">
          {headline}
        </h1>
        <p className="hero-banner__subtitle">{GALLERY_SUBTITLE}</p>
      </div>

      <dl className="hero-banner__stats">
        <div className="stat-box">
          <dt>Archive</dt>
          <dd>{totalPhotos}</dd>
        </div>
        <div className="stat-box">
          <dt>Showing</dt>
          <dd>{visiblePhotos}</dd>
        </div>
        <div className="stat-box">
          <dt>Favorites</dt>
          <dd>{favoriteCount}</dd>
        </div>
      </dl>
    </section>
  );
}

export default HeroBanner;
