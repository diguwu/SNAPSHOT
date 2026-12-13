import React from 'react';
import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <div className="empty-state">
      <h2>404 — Page Not Found</h2>
      <p>The route you visited is outside the gallery archive.</p>
      <Link to="/" className="btn-primary">
        Back to Gallery
      </Link>
    </div>
  );
}

export default NotFoundPage;
