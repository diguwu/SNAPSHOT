import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import FilterBar from '../components/FilterBar';
import HeroBanner from '../components/HeroBanner';
import LightboxModal from '../components/LightboxModal';
import PhotoGrid from '../components/PhotoGrid';
import { CATEGORIES } from '../data/photos';

/**
 * Main gallery route managing search, category filtering, sorting,
 * grid density, and lightbox modal state with React Hooks.
 */
function GalleryPage({ photos, favoriteIds, onToggleFavorite }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category');

  const [selectedCategory, setSelectedCategory] = useState(
    CATEGORIES.includes(initialCategory) ? initialCategory : 'All'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [density, setDensity] = useState('comfortable');
  const [lightboxPhoto, setLightboxPhoto] = useState(null);

  useEffect(() => {
    const paramCategory = searchParams.get('category');
    if (paramCategory && CATEGORIES.includes(paramCategory)) {
      setSelectedCategory(paramCategory);
    }
  }, [searchParams]);

  const handleSelectCategory = (category) => {
    setSelectedCategory(category);
    if (category === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category });
    }
  };

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    setSortBy('featured');
    setOnlyFavorites(false);
    setSearchParams({});
  };

  const filteredPhotos = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const matching = photos.filter((photo) => {
      if (selectedCategory !== 'All' && photo.category !== selectedCategory) {
        return false;
      }

      if (onlyFavorites && !favoriteIds.includes(photo.id)) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      const searchableText = [
        photo.title,
        photo.photographer,
        photo.location,
        photo.category,
        ...photo.tags,
      ]
        .join(' ')
        .toLowerCase();

      return searchableText.includes(normalizedQuery);
    });

    return [...matching].sort((a, b) => {
      if (sortBy === 'likes') {
        const aLikes = a.likes + (favoriteIds.includes(a.id) ? 1 : 0);
        const bLikes = b.likes + (favoriteIds.includes(b.id) ? 1 : 0);
        return bLikes - aLikes;
      }
      if (sortBy === 'newest') {
        return b.year - a.year;
      }
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      return Number(b.featured) - Number(a.featured);
    });
  }, [photos, selectedCategory, searchQuery, onlyFavorites, sortBy, favoriteIds]);

  return (
    <div className="page-stack">
      <HeroBanner
        totalPhotos={photos.length}
        visiblePhotos={filteredPhotos.length}
        favoriteCount={favoriteIds.length}
        activeCategory={selectedCategory}
      />

      <FilterBar
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        sortBy={sortBy}
        onSortChange={setSortBy}
        onlyFavorites={onlyFavorites}
        onToggleOnlyFavorites={() => setOnlyFavorites((prev) => !prev)}
        density={density}
        onToggleDensity={() =>
          setDensity((prev) => (prev === 'comfortable' ? 'compact' : 'comfortable'))
        }
        resultCount={filteredPhotos.length}
        totalCount={photos.length}
      />

      <PhotoGrid
        photos={filteredPhotos}
        favoriteIds={favoriteIds}
        onToggleFavorite={onToggleFavorite}
        onOpenLightbox={setLightboxPhoto}
        density={density}
        onResetFilters={handleResetFilters}
      />

      <LightboxModal
        photo={lightboxPhoto}
        photos={filteredPhotos}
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

export default GalleryPage;
