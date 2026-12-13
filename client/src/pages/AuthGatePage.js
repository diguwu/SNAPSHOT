import React, { useEffect, useState } from 'react';
import { CameraIcon } from '../components/Icons';
import ThemeToggle from '../components/ThemeToggle';
import {
  GALLERY_SUBTITLE,
  GALLERY_TITLE,
  INITIAL_PHOTOS,
} from '../data/photos';
import {
  authenticatePortal,
  DEMO_CREDENTIALS,
  registerUserAccount,
} from '../services/authSession';
import { buildFallbackImage } from '../utils/fallbackImage';
import styles from './AuthGatePage.module.css';

const SHOWCASE_PHOTOS = INITIAL_PHOTOS.filter((photo) => photo.featured);

/**
 * Split-screen Pre-Load Access Portal:
 * - Left: interactive, auto-advancing photographic showcase with clickable thumbnails.
 * - Right: switchable User Login / Admin Login portal.
 */
function AuthGatePage({ onAuthenticated, theme = 'light', onToggleTheme }) {
  const [activePortal, setActivePortal] = useState('user');
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [failedImages, setFailedImages] = useState({});

  const [userMode, setUserMode] = useState('login');
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userPassword, setUserPassword] = useState('');
  const [userError, setUserError] = useState('');
  const [userSubmitting, setUserSubmitting] = useState(false);

  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');
  const [adminSubmitting, setAdminSubmitting] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % SHOWCASE_PHOTOS.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  const activePhoto = SHOWCASE_PHOTOS[activeSlideIndex] || INITIAL_PHOTOS[0];

  const getPhotoSrc = (photo) =>
    failedImages[photo.id] ? buildFallbackImage(photo) : photo.imageUrl;

  const markImageFailed = (photoId) => {
    setFailedImages((prev) => ({ ...prev, [photoId]: true }));
  };

  const handleUserSubmit = async (event) => {
    event.preventDefault();
    if (userSubmitting) return;
    setUserError('');
    setUserSubmitting(true);

    try {
      const session =
        userMode === 'register'
          ? await registerUserAccount({
              name: userName,
              email: userEmail,
              password: userPassword,
            })
          : await authenticatePortal({
              email: userEmail,
              password: userPassword,
              portalRole: 'user',
            });
      onAuthenticated(session);
    } catch (error) {
      setUserError(error.message || 'Unable to sign in to User Panel.');
    } finally {
      setUserSubmitting(false);
    }
  };

  const handleAdminSubmit = async (event) => {
    event.preventDefault();
    if (adminSubmitting) return;
    setAdminError('');
    setAdminSubmitting(true);

    try {
      const session = await authenticatePortal({
        email: adminEmail,
        password: adminPassword,
        portalRole: 'admin',
      });
      onAuthenticated(session);
    } catch (error) {
      setAdminError(error.message || 'Unable to sign in to Admin Panel.');
    } finally {
      setAdminSubmitting(false);
    }
  };

  const fillDemoUser = () => {
    setUserMode('login');
    setUserEmail(DEMO_CREDENTIALS.user.email);
    setUserPassword(DEMO_CREDENTIALS.user.password);
    setUserError('');
  };

  return (
    <div className={styles.page}>
      <div className={`container ${styles.splitShell}`}>
        {/* Left Side: Interactive Photo Showcase */}
        <section
          className={styles.showcasePanel}
          aria-label="Featured gallery preview"
        >
          <div className={styles.showcaseMedia}>
            <img
              key={activePhoto.id}
              src={getPhotoSrc(activePhoto)}
              alt={`${activePhoto.title} by ${activePhoto.photographer}`}
              className={styles.heroImage}
              onError={() => markImageFailed(activePhoto.id)}
            />
            <div className={styles.mediaGradient} />

            <div className={styles.showcaseTopBar}>
              <span className={styles.showcaseBadge}>
                {INITIAL_PHOTOS.length} Curated Frames · Featured Preview
              </span>
              <span className={styles.showcaseCategory}>
                {activePhoto.category}
              </span>
            </div>

            <div className={styles.showcaseCaption}>
              <h2 className={styles.showcaseTitle}>{activePhoto.title}</h2>
              <p className={styles.showcaseMeta}>
                {activePhoto.photographer} · {activePhoto.location} ·{' '}
                {activePhoto.camera}
              </p>
            </div>
          </div>

          <div
            className={styles.thumbStrip}
            role="group"
            aria-label="Switch featured preview photo"
          >
            {SHOWCASE_PHOTOS.map((photo, index) => {
              const isSelected = index === activeSlideIndex;
              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setActiveSlideIndex(index)}
                  aria-pressed={isSelected}
                  aria-label={`Preview ${photo.title}`}
                  className={`${styles.thumbBtn} ${
                    isSelected ? styles.thumbBtnActive : ''
                  }`}
                >
                  <img
                    src={getPhotoSrc(photo)}
                    alt={photo.title}
                    onError={() => markImageFailed(photo.id)}
                  />
                </button>
              );
            })}
          </div>
        </section>

        {/* Right Side: Switchable User / Admin Login Panel */}
        <section
          className={`${styles.authPanel} ${
            activePortal === 'admin' ? styles.authPanelAdmin : ''
          }`}
          aria-label="Portal login"
        >
          <header className={styles.authHeader}>
            <div className={styles.authHeaderTop}>
              <div className={styles.brandRow}>
                <span className={styles.brandIcon}>
                  <CameraIcon />
                </span>
                <span className={styles.brandName}>{GALLERY_TITLE}</span>
              </div>
              {onToggleTheme && (
                <ThemeToggle theme={theme} onToggle={onToggleTheme} />
              )}
            </div>
            <h1 className={styles.heading}>Welcome to the Archive</h1>
            <p className={styles.subtitle}>{GALLERY_SUBTITLE}</p>
          </header>

          {/* Switchable User vs Admin Portal Tabs */}
          <div
            className={styles.portalSwitcher}
            role="tablist"
            aria-label="Choose login portal"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activePortal === 'user'}
              onClick={() => setActivePortal('user')}
              className={`${styles.portalTab} ${
                activePortal === 'user' ? styles.portalTabActive : ''
              }`}
            >
              User Login
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activePortal === 'admin'}
              onClick={() => setActivePortal('admin')}
              className={`${styles.portalTab} ${
                activePortal === 'admin' ? styles.portalTabAdminActive : ''
              }`}
            >
              Admin Login
            </button>
          </div>

          {activePortal === 'user' ? (
            <div className={styles.portalBody} key="user-portal">
              <div className={styles.portalIntro}>
                <span className={styles.rolePill}>User Panel</span>
                <p>
                  Browse curated collections, filter and search frames, save
                  favorites, and download multi-resolution prints.
                </p>
              </div>

              <div
                className={styles.modeTabs}
                role="tablist"
                aria-label="User authentication mode"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={userMode === 'login'}
                  onClick={() => {
                    setUserMode('login');
                    setUserError('');
                  }}
                  className={`${styles.modeTab} ${
                    userMode === 'login' ? styles.modeTabActive : ''
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={userMode === 'register'}
                  onClick={() => {
                    setUserMode('register');
                    setUserError('');
                  }}
                  className={`${styles.modeTab} ${
                    userMode === 'register' ? styles.modeTabActive : ''
                  }`}
                >
                  Register User
                </button>
              </div>

              <form className={styles.form} onSubmit={handleUserSubmit}>
                {userError && (
                  <div className="form-alert" role="alert">
                    {userError}
                  </div>
                )}

                {userMode === 'register' && (
                  <div className="form-field">
                    <label htmlFor="user-name">Full Name</label>
                    <input
                      id="user-name"
                      type="text"
                      required
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      placeholder="e.g. Asha Patel"
                    />
                  </div>
                )}

                <div className="form-field">
                  <label htmlFor="user-email">User Email</label>
                  <input
                    id="user-email"
                    type="email"
                    required
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    placeholder={DEMO_CREDENTIALS.user.email}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="user-password">User Password</label>
                  <input
                    id="user-password"
                    type="password"
                    required
                    value={userPassword}
                    onChange={(e) => setUserPassword(e.target.value)}
                    placeholder="Enter password"
                  />
                </div>

                <div className={styles.actions}>
                  <button
                    type="submit"
                    disabled={userSubmitting}
                    className="btn-primary"
                  >
                    {userSubmitting
                      ? 'Signing in...'
                      : userMode === 'register'
                      ? 'Create User & Enter'
                      : 'Enter User Panel'}
                  </button>
                  <button
                    type="button"
                    onClick={fillDemoUser}
                    className="btn-secondary"
                  >
                    Use Demo User
                  </button>
                </div>
              </form>

              <p className={styles.demoHint}>
                Demo User: <code>{DEMO_CREDENTIALS.user.email}</code> /{' '}
                <code>{DEMO_CREDENTIALS.user.password}</code>
              </p>
            </div>
          ) : (
            <div className={styles.portalBody} key="admin-portal">
              <div className={styles.portalIntro}>
                <span className={`${styles.rolePill} ${styles.rolePillAdmin}`}>
                  Admin Panel
                </span>
                <p>
                  Sign in with administrator credentials to manage the archive,
                  publish new photographs, edit details, and view contributor
                  analytics.
                </p>
              </div>

              <div className={styles.privilegeRow}>
                <span className="tag-pill">Add Photos</span>
                <span className="tag-pill">Edit Details</span>
                <span className="tag-pill">Manage Archive</span>
              </div>

              <form className={styles.form} onSubmit={handleAdminSubmit}>
                {adminError && (
                  <div className="form-alert" role="alert">
                    {adminError}
                  </div>
                )}

                <div className="form-field">
                  <label htmlFor="admin-email">Admin Email</label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="Enter admin email"
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="admin-password">Admin Password</label>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Enter admin password"
                  />
                </div>

                <div className={styles.actions}>
                  <button
                    type="submit"
                    disabled={adminSubmitting}
                    className="btn-primary"
                  >
                    {adminSubmitting ? 'Verifying...' : 'Enter Admin Panel'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default AuthGatePage;
