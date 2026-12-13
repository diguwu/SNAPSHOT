import React from 'react';
import { CATEGORIES } from '../data/photos';
import { HeartIcon, SearchIcon } from './Icons';
import styles from './FilterBar.module.css';

/**
 * Reusable interactive toolbar demonstrating HTML-to-JSX form labels (htmlFor),
 * array.map() for category pills, and controlled inputs bound to React state.
 */
function FilterBar({
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  onlyFavorites,
  onToggleOnlyFavorites,
  density,
  onToggleDensity,
  resultCount,
  totalCount,
}) {
  return (
    <section className={styles.wrapper} aria-label="Gallery filters">
      <div className={styles.topRow}>
        <div className={styles.searchGroup}>
          <label htmlFor="gallery-search" className="sr-only">
            Search photos by title, photographer, location, or tag
          </label>
          <span className={styles.searchIcon}>
            <SearchIcon />
          </span>
          <input
            id="gallery-search"
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search title, photographer, location, or tag..."
            className={styles.searchInput}
          />
        </div>

        <div className={styles.controlsGroup}>
          <div className={styles.selectWrap}>
            <label htmlFor="gallery-sort" className={styles.controlLabel}>
              Sort
            </label>
            <select
              id="gallery-sort"
              value={sortBy}
              onChange={(event) => onSortChange(event.target.value)}
              className={styles.select}
            >
              <option value="featured">Featured</option>
              <option value="likes">Most Liked</option>
              <option value="newest">Newest</option>
              <option value="title">Title A–Z</option>
            </select>
          </div>

          <button
            type="button"
            onClick={onToggleOnlyFavorites}
            aria-pressed={onlyFavorites}
            className={`${styles.toggleBtn} ${
              onlyFavorites ? styles.toggleBtnActive : ''
            }`}
          >
            <HeartIcon filled={onlyFavorites} />
            <span>Favorites</span>
          </button>

          <button
            type="button"
            onClick={onToggleDensity}
            aria-pressed={density === 'compact'}
            className={styles.toggleBtn}
            title="Switch grid density"
          >
            <span>{density === 'compact' ? 'Compact Grid' : 'Relaxed Grid'}</span>
          </button>
        </div>
      </div>

      <div className={styles.bottomRow}>
        <div className={styles.categories} role="group" aria-label="Filter by category">
          {CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onSelectCategory(category)}
                aria-pressed={isActive}
                className={`${styles.chip} ${isActive ? styles.chipActive : ''}`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <p className={styles.counter}>
          Showing <strong>{resultCount}</strong> of {totalCount} photographs
        </p>
      </div>
    </section>
  );
}

export default FilterBar;
