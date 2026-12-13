import React from 'react';
import CollectionCard from '../components/CollectionCard';
import { CATEGORIES } from '../data/photos';

/**
 * Collections route demonstrating Array.prototype.filter() and .map()
 * to group photographs dynamically by category.
 */
function CollectionsPage({ photos }) {
  const collectionCategories = CATEGORIES.filter((cat) => cat !== 'All');

  return (
    <div className="page-stack">
      <section className="section-header">
        <span className="hero-banner__eyebrow">Curated Sets</span>
        <h1>Thematic Collections</h1>
        <p>
          Browse curated photographs grouped by visual theme and subject.
        </p>
      </section>

      <div className="collections-grid">
        {collectionCategories.map((category) => {
          const categoryPhotos = photos.filter(
            (photo) => photo.category === category
          );
          return (
            <CollectionCard
              key={category}
              category={category}
              photos={categoryPhotos}
            />
          );
        })}
      </div>
    </div>
  );
}

export default CollectionsPage;
