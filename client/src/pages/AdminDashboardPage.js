import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CloseIcon,
  DownloadIcon,
  EditIcon,
  EyeIcon,
  SearchIcon,
  TrashIcon,
} from '../components/Icons';
import { CATEGORIES, CATEGORY_ACCENTS } from '../data/photos';
import { listPortalUsers } from '../services/authSession';
import { downloadPhoto } from '../utils/downloadPhoto';
import { buildFallbackImage } from '../utils/fallbackImage';
import styles from './AdminDashboardPage.module.css';

const PHOTO_CATEGORIES = CATEGORIES.filter((cat) => cat !== 'All');

/**
 * Full-featured Admin Dashboard for archive management:
 * - 4 KPI stat cards (Total Photos, Registered Users, Collections, Locations)
 * - Search, category filter, sort, and Table / Cards view toggle
 * - Split View Photo modal with keyboard navigation & download
 * - Edit Photo modal persisted via PATCH /api/photos/:id
 * - Users & Collections breakdown inspection modals
 */
function AdminDashboardPage({
  photos,
  currentUser,
  onUpdatePhoto,
  onDeletePhoto,
}) {
  const [users, setUsers] = useState([]);
  const [viewMode, setViewMode] = useState('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [busyId, setBusyId] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');

  const [viewingPhoto, setViewingPhoto] = useState(null);
  const [editingPhoto, setEditingPhoto] = useState(null);
  const [editForm, setEditForm] = useState({
    title: '',
    category: 'Nature',
    year: '',
    photographer: '',
    location: '',
    imageUrl: '',
    description: '',
  });
  const [infoModal, setInfoModal] = useState(null); // 'users' | 'collections' | null
  const [failedImages, setFailedImages] = useState({});

  useEffect(() => {
    let ignore = false;
    listPortalUsers()
      .then((list) => {
        if (!ignore) setUsers(list);
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, []);

  const photographersList = useMemo(() => {
    const map = new Map();
    for (const photo of photos) {
      const name = (photo.photographer || '').trim();
      if (!name) continue;
      const existing = map.get(name) || {
        name,
        count: 0,
        categories: new Set(),
      };
      existing.count += 1;
      if (photo.category) existing.categories.add(photo.category);
      map.set(name, existing);
    }
    return [...map.values()]
      .map((entry) => ({
        name: entry.name,
        count: entry.count,
        categories: [...entry.categories],
      }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [photos]);

  const categoryCounts = useMemo(() => {
    const counts = {};
    for (const cat of PHOTO_CATEGORIES) {
      counts[cat] = photos.filter((p) => p.category === cat).length;
    }
    return counts;
  }, [photos]);

  const filteredPhotos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = photos.filter((photo) => {
      if (categoryFilter !== 'All' && photo.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return [photo.title, photo.photographer, photo.location, photo.category]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'likes') return (b.likes || 0) - (a.likes || 0);
      return (b.year || 0) - (a.year || 0);
    });
  }, [photos, searchQuery, categoryFilter, sortBy]);

  useEffect(() => {
    if (!viewingPhoto) return undefined;
    const idx = filteredPhotos.findIndex((p) => p.id === viewingPhoto.id);

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setViewingPhoto(null);
      } else if (event.key === 'ArrowRight' && filteredPhotos.length > 1) {
        setViewingPhoto(filteredPhotos[(idx + 1) % filteredPhotos.length]);
      } else if (event.key === 'ArrowLeft' && filteredPhotos.length > 1) {
        setViewingPhoto(
          filteredPhotos[
            (idx - 1 + filteredPhotos.length) % filteredPhotos.length
          ]
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewingPhoto, filteredPhotos]);

  const getThumbSrc = (photo) =>
    failedImages[photo.id] ? buildFallbackImage(photo) : photo.imageUrl;

  const markFailed = (photoId) =>
    setFailedImages((prev) => ({ ...prev, [photoId]: true }));

  const openEditModal = (photo) => {
    setEditingPhoto(photo);
    setEditForm({
      title: photo.title || '',
      category: photo.category || 'Nature',
      year: String(photo.year || new Date().getFullYear()),
      photographer: photo.photographer || '',
      location: photo.location || '',
      imageUrl: photo.imageUrl || '',
      description: photo.description || '',
    });
  };

  const handleSaveEdit = async (event) => {
    event.preventDefault();
    if (!editingPhoto || busyId) return;
    setBusyId(editingPhoto.id);
    try {
      await onUpdatePhoto(editingPhoto.id, {
        title: editForm.title.trim(),
        category: editForm.category,
        year: Number(editForm.year) || editingPhoto.year,
        photographer: editForm.photographer.trim(),
        location: editForm.location.trim(),
        imageUrl: editForm.imageUrl.trim(),
        description: editForm.description.trim(),
      });
      setStatusMessage(`Updated "${editForm.title.trim()}".`);
      setEditingPhoto(null);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (photo) => {
    if (busyId) return;
    setBusyId(photo.id);
    try {
      await onDeletePhoto(photo.id);
      setStatusMessage(`Deleted "${photo.title}".`);
    } finally {
      setBusyId(null);
    }
  };

  const viewingIndex = viewingPhoto
    ? filteredPhotos.findIndex((p) => p.id === viewingPhoto.id)
    : -1;

  return (
    <div className="page-stack">
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Admin Dashboard</h1>
          <p className={styles.subtitle}>
            Logged in as <span>{currentUser?.email}</span>
          </p>
        </div>

        <div className={styles.headerActions}>
          <Link to="/add" className={styles.addBtn}>
            + Add New Photo
          </Link>
        </div>
      </header>

      {/* 4 KPI Summary Cards */}
      <section className={styles.kpiGrid} aria-label="Archive statistics">
        <div className={styles.kpiCard}>
          <span className={styles.kpiIcon}>🖼️</span>
          <div>
            <strong className={styles.kpiValue}>{photos.length}</strong>
            <span className={styles.kpiLabel}>Total Gallery Photos</span>
          </div>
        </div>

        <div className={styles.kpiCard}>
          <span className={styles.kpiIcon}>👥</span>
          <div>
            <div className={styles.kpiValueRow}>
              <strong className={styles.kpiValue}>{users.length}</strong>
              <button
                type="button"
                className={styles.kpiLinkBtn}
                onClick={() => setInfoModal('users')}
              >
                View ↗
              </button>
            </div>
            <span className={styles.kpiLabel}>Our Users</span>
          </div>
        </div>

        <div className={styles.kpiCard}>
          <span className={styles.kpiIcon}>📁</span>
          <div>
            <div className={styles.kpiValueRow}>
              <strong className={styles.kpiValue}>{PHOTO_CATEGORIES.length}</strong>
              <button
                type="button"
                className={styles.kpiLinkBtn}
                onClick={() => setInfoModal('collections')}
              >
                View ↗
              </button>
            </div>
            <span className={styles.kpiLabel}>Collections</span>
          </div>
        </div>

        <div
          className={`${styles.kpiCard} ${styles.kpiCardClickable}`}
          onClick={() => setInfoModal('photographers')}
        >
          <span className={styles.kpiIcon}>📷</span>
          <div>
            <div className={styles.kpiValueRow}>
              <strong className={styles.kpiValue}>{photographersList.length}</strong>
              <button
                type="button"
                className={styles.kpiLinkBtn}
                onClick={(e) => {
                  e.stopPropagation();
                  setInfoModal('photographers');
                }}
                aria-label="View Our Photographers"
              >
                View ↗
              </button>
            </div>
            <span className={styles.kpiLabel}>Our Photographers</span>
          </div>
        </div>
      </section>

      {statusMessage && (
        <p className="download-status" role="status">
          {statusMessage}
        </p>
      )}

      {/* Manage Photographs Panel */}
      <section className={styles.manageCard} aria-label="Manage photographs">
        <div className={styles.manageHeader}>
          <div>
            <h2 className={styles.manageTitle}>Manage Photographs</h2>
            <p className={styles.manageSub}>
              Showing {filteredPhotos.length} of {photos.length} total photos
            </p>
          </div>

          <div className={styles.viewToggle} role="group" aria-label="View mode">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-pressed={viewMode === 'table'}
              className={`${styles.viewBtn} ${
                viewMode === 'table' ? styles.viewBtnActive : ''
              }`}
            >
              Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              aria-pressed={viewMode === 'cards'}
              className={`${styles.viewBtn} ${
                viewMode === 'cards' ? styles.viewBtnActive : ''
              }`}
            >
              Cards
            </button>
          </div>
        </div>

        <div className={styles.filterToolbar}>
          <div className={styles.searchWrap}>
            <label htmlFor="admin-search" className="sr-only">
              Search photographs
            </label>
            <span className={styles.searchIcon}>
              <SearchIcon />
            </span>
            <input
              id="admin-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, photographer, location..."
              className={styles.searchInput}
            />
          </div>

          <div className={styles.filterControls}>
            <label className={styles.selectLabel} htmlFor="admin-category">
              Category:
            </label>
            <select
              id="admin-category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className={styles.select}
            >
              <option value="All">All Categories ({photos.length})</option>
              {PHOTO_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat} ({categoryCounts[cat] || 0})
                </option>
              ))}
            </select>

            <label className={styles.selectLabel} htmlFor="admin-sort">
              Sort by:
            </label>
            <select
              id="admin-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className={styles.select}
            >
              <option value="newest">Newest Added</option>
              <option value="title">Title A–Z</option>
              <option value="likes">Most Liked</option>
            </select>
          </div>
        </div>

        {filteredPhotos.length === 0 ? (
          <div className="empty-state">
            <h3>No photographs match your search</h3>
            <p>Clear your filters or add a new photograph to the archive.</p>
          </div>
        ) : viewMode === 'table' ? (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>THUMBNAIL</th>
                  <th>TITLE</th>
                  <th>CATEGORY</th>
                  <th>YEAR</th>
                  <th>LOCATION</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredPhotos.map((photo) => {
                  const accent = CATEGORY_ACCENTS[photo.category] || {
                    bg: '#ece8e1',
                    text: '#171614',
                    border: '#d6d0c4',
                  };
                  return (
                    <tr key={photo.id}>
                      <td>
                        <img
                          src={getThumbSrc(photo)}
                          alt={photo.title}
                          className={styles.thumb}
                          onError={() => markFailed(photo.id)}
                        />
                      </td>
                      <td>
                        <div className={styles.titleCell}>
                          <strong>{photo.title}</strong>
                          <span>{photo.photographer}</span>
                        </div>
                      </td>
                      <td>
                        <span
                          className={styles.catBadge}
                          style={{
                            backgroundColor: accent.bg,
                            color: accent.text,
                            borderColor: accent.border,
                          }}
                        >
                          {photo.category.toUpperCase()}
                        </span>
                      </td>
                      <td>{photo.year}</td>
                      <td>{photo.location}</td>
                      <td>
                        <div className={styles.rowActions}>
                          <button
                            type="button"
                            className={styles.actionBtn}
                            onClick={() => setViewingPhoto(photo)}
                          >
                            <EyeIcon />
                            <span>View</span>
                          </button>
                          <button
                            type="button"
                            className={`${styles.actionBtn} ${styles.editBtn}`}
                            onClick={() => openEditModal(photo)}
                          >
                            <EditIcon />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            disabled={busyId === photo.id}
                            className={`${styles.actionBtn} ${styles.deleteBtn}`}
                            onClick={() => handleDelete(photo)}
                          >
                            <TrashIcon />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className={styles.cardsGrid}>
            {filteredPhotos.map((photo) => {
              const accent = CATEGORY_ACCENTS[photo.category] || {
                bg: '#ece8e1',
                text: '#171614',
                border: '#d6d0c4',
              };
              return (
                <article key={photo.id} className={styles.adminPhotoCard}>
                  <div className={styles.adminCardMedia}>
                    <img
                      src={getThumbSrc(photo)}
                      alt={photo.title}
                      onError={() => markFailed(photo.id)}
                    />
                    <span
                      className={styles.catBadge}
                      style={{
                        backgroundColor: accent.bg,
                        color: accent.text,
                        borderColor: accent.border,
                      }}
                    >
                      {photo.category.toUpperCase()}
                    </span>
                  </div>
                  <div className={styles.adminCardBody}>
                    <h3>{photo.title}</h3>
                    <p>
                      {photo.photographer} · {photo.location} ({photo.year})
                    </p>
                    <div className={styles.rowActions}>
                      <button
                        type="button"
                        className={styles.actionBtn}
                        onClick={() => setViewingPhoto(photo)}
                      >
                        <EyeIcon />
                        <span>View</span>
                      </button>
                      <button
                        type="button"
                        className={`${styles.actionBtn} ${styles.editBtn}`}
                        onClick={() => openEditModal(photo)}
                      >
                        <EditIcon />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        disabled={busyId === photo.id}
                        className={`${styles.actionBtn} ${styles.deleteBtn}`}
                        onClick={() => handleDelete(photo)}
                      >
                        <TrashIcon />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Split View Photo Modal */}
      {viewingPhoto && (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label={`View ${viewingPhoto.title}`}
          onClick={() => setViewingPhoto(null)}
        >
          <div
            className={styles.viewDialog}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.viewMediaSide}>
              <img
                src={getThumbSrc(viewingPhoto)}
                alt={viewingPhoto.title}
                className={styles.viewImage}
                onError={() => markFailed(viewingPhoto.id)}
              />
              {filteredPhotos.length > 1 && (
                <div className={styles.viewNavBar}>
                  <button
                    type="button"
                    className={styles.viewNavBtn}
                    onClick={() =>
                      setViewingPhoto(
                        filteredPhotos[
                          (viewingIndex - 1 + filteredPhotos.length) %
                            filteredPhotos.length
                        ]
                      )
                    }
                  >
                    <ArrowLeftIcon />
                    <span>Prev</span>
                  </button>
                  <span>
                    {viewingIndex + 1} / {filteredPhotos.length}
                  </span>
                  <button
                    type="button"
                    className={styles.viewNavBtn}
                    onClick={() =>
                      setViewingPhoto(
                        filteredPhotos[
                          (viewingIndex + 1) % filteredPhotos.length
                        ]
                      )
                    }
                  >
                    <span>Next</span>
                    <ArrowRightIcon />
                  </button>
                </div>
              )}
            </div>

            <div className={styles.viewInfoSide}>
              <button
                type="button"
                className={styles.modalCloseBtn}
                onClick={() => setViewingPhoto(null)}
                aria-label="Close modal"
              >
                <CloseIcon />
              </button>

              <div className={styles.viewPills}>
                <span className={styles.catBadge}>
                  {viewingPhoto.category.toUpperCase()}
                </span>
                <span className={styles.yearBadge}>{viewingPhoto.year}</span>
              </div>

              <h2 className={styles.viewTitle}>{viewingPhoto.title}</h2>
              <p className={styles.viewLocation}>
                📍 {viewingPhoto.location} · {viewingPhoto.photographer}
              </p>
              <p className={styles.viewDesc}>
                {viewingPhoto.description ||
                  `${viewingPhoto.camera} capture from ${viewingPhoto.location}.`}
              </p>

              <div className={styles.viewFooterActions}>
                <button
                  type="button"
                  className={styles.openDownloadBtn}
                  onClick={() => downloadPhoto(viewingPhoto)}
                >
                  <DownloadIcon />
                  <span>Open / Download</span>
                </button>
                <p className={styles.keyTip}>
                  Tip: Use ← / → arrow keys to browse photos, Esc to close.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Photo Modal */}
      {editingPhoto && (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label={`Edit ${editingPhoto.title}`}
          onClick={() => setEditingPhoto(null)}
        >
          <div
            className={styles.editDialog}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.editHeader}>
              <div>
                <h2>Edit Photograph</h2>
                <p>Update details for {editingPhoto.title}</p>
              </div>
              <button
                type="button"
                className={styles.modalCloseBtn}
                onClick={() => setEditingPhoto(null)}
                aria-label="Close edit modal"
              >
                <CloseIcon />
              </button>
            </div>

            <div className={styles.editPreviewBar}>
              <img
                src={getThumbSrc(editingPhoto)}
                alt={editingPhoto.title}
                className={styles.thumb}
                onError={() => markFailed(editingPhoto.id)}
              />
              <div>
                <strong>{editingPhoto.title}</strong>
                <span>{editingPhoto.location}</span>
              </div>
            </div>

            <form className={styles.editForm} onSubmit={handleSaveEdit}>
              <div className="form-field">
                <label htmlFor="edit-title">TITLE</label>
                <input
                  id="edit-title"
                  type="text"
                  required
                  value={editForm.title}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                />
              </div>

              <div className={styles.editRow}>
                <div className="form-field">
                  <label htmlFor="edit-category">CATEGORY</label>
                  <select
                    id="edit-category"
                    value={editForm.category}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        category: e.target.value,
                      }))
                    }
                  >
                    {PHOTO_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="edit-year">YEAR</label>
                  <input
                    id="edit-year"
                    type="number"
                    min="1900"
                    max="2100"
                    value={editForm.year}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, year: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className={styles.editRow}>
                <div className="form-field">
                  <label htmlFor="edit-photographer">PHOTOGRAPHER</label>
                  <input
                    id="edit-photographer"
                    type="text"
                    required
                    value={editForm.photographer}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        photographer: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="edit-location">LOCATION</label>
                  <input
                    id="edit-location"
                    type="text"
                    value={editForm.location}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        location: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="edit-imageUrl">IMAGE URL</label>
                <input
                  id="edit-imageUrl"
                  type="url"
                  required
                  value={editForm.imageUrl}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      imageUrl: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="form-field">
                <label htmlFor="edit-description">DESCRIPTION</label>
                <textarea
                  id="edit-description"
                  rows="3"
                  value={editForm.description}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                />
              </div>

              <div className={styles.editFooter}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setEditingPhoto(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyId === editingPhoto.id}
                  className={styles.saveBtn}
                >
                  {busyId === editingPhoto.id ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Users / Collections / Photographers Quick Modal */}
      {infoModal && (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label={
            infoModal === 'users'
              ? 'Registered Users'
              : infoModal === 'photographers'
              ? 'Our Photographers'
              : 'Collections Breakdown'
          }
          onClick={() => setInfoModal(null)}
        >
          <div
            className={styles.editDialog}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.editHeader}>
              <div>
                <h2>
                  {infoModal === 'users'
                    ? 'Registered Portal Users'
                    : infoModal === 'photographers'
                    ? 'Our Photographers'
                    : 'Collections Breakdown'}
                </h2>
                <p>
                  {infoModal === 'users'
                    ? `${users.length} accounts with portal access`
                    : infoModal === 'photographers'
                    ? `${photographersList.length} contributing photographers in archive`
                    : `${PHOTO_CATEGORIES.length} active gallery categories`}
                </p>
              </div>
              <button
                type="button"
                className={styles.modalCloseBtn}
                onClick={() => setInfoModal(null)}
                aria-label="Close modal"
              >
                <CloseIcon />
              </button>
            </div>

            {infoModal === 'users' ? (
              <div className={styles.infoList}>
                {users.map((u) => (
                  <div key={u.id || u.email} className={styles.infoRow}>
                    <div>
                      <strong>{u.name}</strong>
                      <span>{u.email}</span>
                    </div>
                    <span className="tag-pill">{u.role.toUpperCase()}</span>
                  </div>
                ))}
              </div>
            ) : infoModal === 'photographers' ? (
              <div className={styles.infoList}>
                {photographersList.map((photographer) => (
                  <div key={photographer.name} className={styles.infoRow}>
                    <div>
                      <strong>{photographer.name}</strong>
                      <span>
                        {photographer.count}{' '}
                        {photographer.count === 1 ? 'photograph' : 'photographs'} ·{' '}
                        {photographer.categories.join(', ')}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        setCategoryFilter('All');
                        setSearchQuery(photographer.name);
                        setInfoModal(null);
                      }}
                    >
                      View Photos
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.infoList}>
                {PHOTO_CATEGORIES.map((cat) => (
                  <div key={cat} className={styles.infoRow}>
                    <div>
                      <strong>{cat}</strong>
                      <span>{categoryCounts[cat] || 0} photographs</span>
                    </div>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        setCategoryFilter(cat);
                        setInfoModal(null);
                      }}
                    >
                      Filter Table
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboardPage;
