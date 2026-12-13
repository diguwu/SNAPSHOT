import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { GALLERY_TITLE } from '../data/photos';
import { CameraIcon, CloseIcon, HeartIcon, MenuIcon } from './Icons';
import styles from './Navbar.module.css';
import ThemeToggle from './ThemeToggle';

/**
 * Responsive site navigation bar separating User navigation (Gallery, Collections, Favorites)
 * from Admin navigation (Dashboard, Add Photo).
 */
function Navbar({
  favoriteCount,
  currentUser,
  onLogout,
  theme,
  onToggleTheme,
  onRefresh,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isAdmin = currentUser?.role === 'admin';

  const navItems = isAdmin
    ? [{ to: '/admin', label: 'Dashboard' }]
    : [
        { to: '/', label: 'Gallery', end: true },
        { to: '/collections', label: 'Collections' },
        { to: '/favorites', label: 'Favorites', badge: favoriteCount },
      ];

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link
          to={isAdmin ? '/admin' : '/'}
          className={styles.brand}
          onClick={() => {
            closeMenu();
            if (onRefresh) onRefresh();
          }}
        >
          <span className={styles.brandIcon}>
            <CameraIcon />
          </span>
          <span className={styles.brandText}>{GALLERY_TITLE}</span>
        </Link>

        <button
          type="button"
          className={styles.menuButton}
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {menuOpen ? <CloseIcon /> : <MenuIcon />}
        </button>

        <nav
          aria-label="Primary navigation"
          className={`${styles.nav} ${menuOpen ? styles.navOpen : ''}`}
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => {
                closeMenu();
                if ((item.to === '/admin' || item.to === '/') && onRefresh) {
                  onRefresh();
                }
              }}
              className={({ isActive }) =>
                `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
              }
            >
              <span>{item.label}</span>
              {typeof item.badge === 'number' && (
                <span className={styles.badge} aria-label={`${item.badge} favorites`}>
                  <HeartIcon filled={item.badge > 0} className={styles.badgeHeart} />
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}

          {currentUser && (
            <div className={styles.userArea}>
              <ThemeToggle theme={theme} onToggle={onToggleTheme} />
              <span
                className={`${styles.roleTag} ${
                  isAdmin ? styles.roleTagAdmin : ''
                }`}
              >
                {isAdmin ? 'Admin' : 'User'}: {currentUser.name}
              </span>
              <button
                type="button"
                onClick={() => {
                  closeMenu();
                  onLogout();
                }}
                className={styles.logoutBtn}
              >
                Logout
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
