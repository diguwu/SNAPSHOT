import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CATEGORIES, CATEGORY_ACCENTS } from '../data/photos';
import { buildFallbackImage } from '../utils/fallbackImage';
import styles from './AddPhotoPage.module.css';

const FORM_CATEGORIES = CATEGORIES.filter((cat) => cat !== 'All');

/**
 * Admin Upload Route (/add) with real-time Live Card Preview (matching the gallery card layout)
 * and publishing to Express + MongoDB Atlas via POST /api/photos.
 */
function AddPhotoPage({ onAddPhoto }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    photographer: '',
    location: '',
    category: 'Nature',
    camera: '',
    year: String(new Date().getFullYear()),
    imageUrl: '',
    description: '',
    tags: '',
  });
  const [previewFailed, setPreviewFailed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    setPreviewFailed(false);
  }, [formData.imageUrl]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    setErrorMessage('');
    setSubmitting(true);

    try {
      await onAddPhoto({
        ...formData,
        year: Number(formData.year) || new Date().getFullYear(),
      });
      navigate('/admin');
    } catch (error) {
      setErrorMessage(
        error.message || 'Could not save photograph. Please check your inputs.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const accent = CATEGORY_ACCENTS[formData.category] || {
    bg: '#ece8e1',
    text: '#171614',
    border: '#d6d0c4',
  };

  const hasValidPreviewUrl = Boolean(formData.imageUrl.trim()) && !previewFailed;
  const fallbackPreview = buildFallbackImage({
    title: formData.title || 'Your Photo Title',
    category: formData.category,
  });

  return (
    <div className="page-stack">
      <div className={styles.topBar}>
        <Link to="/admin" className="btn-secondary">
          ← Back to Dashboard
        </Link>
      </div>

      <div className={styles.splitLayout}>
        {/* Left: Upload Form */}
        <form className={styles.formCard} onSubmit={handleSubmit}>
          <h1 className={styles.heading}>Upload Photograph</h1>

          <div className={styles.adminNotice}>
            <strong>Logged in as Admin:</strong> You have permission to publish
            new photographs directly to the archive.
          </div>

          {errorMessage && (
            <div className="form-alert" role="alert">
              {errorMessage}
            </div>
          )}

          <div className={styles.formGrid}>
            <div className="form-field form-field--full">
              <label htmlFor="photo-title">PHOTO TITLE *</label>
              <input
                id="photo-title"
                name="title"
                type="text"
                required
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Golden Mist Over Kyoto"
              />
            </div>

            <div className="form-field">
              <label htmlFor="photo-category">CATEGORY *</label>
              <select
                id="photo-category"
                name="category"
                value={formData.category}
                onChange={handleChange}
              >
                {FORM_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="photo-year">YEAR</label>
              <input
                id="photo-year"
                name="year"
                type="number"
                min="1900"
                max="2100"
                value={formData.year}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label htmlFor="photo-photographer">PHOTOGRAPHER *</label>
              <input
                id="photo-photographer"
                name="photographer"
                type="text"
                required
                value={formData.photographer}
                onChange={handleChange}
                placeholder="e.g. Elena Vance"
              />
            </div>

            <div className="form-field">
              <label htmlFor="photo-location">LOCATION (OPTIONAL)</label>
              <input
                id="photo-location"
                name="location"
                type="text"
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g. Kyoto, Japan"
              />
            </div>

            <div className="form-field form-field--full">
              <label htmlFor="photo-imageUrl">DIRECT IMAGE URL *</label>
              <input
                id="photo-imageUrl"
                name="imageUrl"
                type="url"
                required
                value={formData.imageUrl}
                onChange={handleChange}
                placeholder="https://picsum.photos/seed/custom-frame/960/720"
              />
            </div>

            <div className="form-field">
              <label htmlFor="photo-camera">CAMERA &amp; LENS</label>
              <input
                id="photo-camera"
                name="camera"
                type="text"
                value={formData.camera}
                onChange={handleChange}
                placeholder="e.g. Fujifilm X-T5 · 35mm"
              />
            </div>

            <div className="form-field">
              <label htmlFor="photo-tags">TAGS (COMMA-SEPARATED)</label>
              <input
                id="photo-tags"
                name="tags"
                type="text"
                value={formData.tags}
                onChange={handleChange}
                placeholder="morning, landscape, film"
              />
            </div>

            <div className="form-field form-field--full">
              <label htmlFor="photo-description">DESCRIPTION</label>
              <textarea
                id="photo-description"
                name="description"
                rows="3"
                value={formData.description}
                onChange={handleChange}
                placeholder="Story behind the photograph..."
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className={styles.publishBtn}
          >
            {submitting ? 'Publishing...' : 'Publish to Archive'}
          </button>
        </form>

        {/* Right: Live Card Preview */}
        <aside className={styles.previewColumn} aria-label="Live card preview">
          <span className={styles.previewBadge}>👁 LIVE CARD PREVIEW</span>

          <article className={styles.previewCard}>
            <div className={styles.previewMedia}>
              {hasValidPreviewUrl ? (
                <img
                  src={formData.imageUrl.trim()}
                  alt={formData.title || 'Preview'}
                  onError={() => setPreviewFailed(true)}
                />
              ) : (
                <img src={fallbackPreview} alt="Preview placeholder" />
              )}
            </div>

            <div className={styles.previewBody}>
              <span
                className={styles.previewCategory}
                style={{
                  backgroundColor: accent.bg,
                  color: accent.text,
                  borderColor: accent.border,
                }}
              >
                {formData.category.toUpperCase()}
              </span>

              <h2 className={styles.previewTitle}>
                {formData.title.trim() || 'Your Photo Title'}
              </h2>

              <p className={styles.previewMeta}>
                {formData.photographer.trim() || 'Photographer Name'} ·{' '}
                {formData.location.trim() || 'Location'} ({formData.year})
              </p>

              <p className={styles.previewDesc}>
                {formData.description.trim() ||
                  'Your photograph description will appear here in the gallery.'}
              </p>
            </div>
          </article>
        </aside>
      </div>
    </div>
  );
}

export default AddPhotoPage;
