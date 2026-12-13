
/**
 * Builds deterministic SVG artwork when remote photography cannot load
 * (e.g., offline environments) or when downloading an offline vector poster.
 */
export function buildFallbackSvg(photo) {
  const [dark = '#1f2937', mid = '#64748b', light = '#f1f5f9'] =
    photo?.palette || [];
  const safeTitle = (photo?.title || 'Snapshot').replace(/[<>&"']/g, '');
  const safeCategory = (photo?.category || 'Gallery').replace(/[<>&"']/g, '');

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="960" height="720" viewBox="0 0 960 720">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${dark}" />
          <stop offset="55%" stop-color="${mid}" />
          <stop offset="100%" stop-color="${light}" />
        </linearGradient>
      </defs>
      <rect width="960" height="720" fill="url(#bg)" />
      <circle cx="720" cy="210" r="140" fill="${light}" fill-opacity="0.22" />
      <path d="M0 540 Q 260 410 520 510 T 960 460 L 960 720 L 0 720 Z" fill="${dark}" fill-opacity="0.45" />
      <text x="56" y="610" font-family="Georgia, serif" font-size="38" fill="#ffffff" fill-opacity="0.92">${safeTitle}</text>
      <text x="56" y="652" font-family="system-ui, sans-serif" font-size="20" letter-spacing="3" fill="#ffffff" fill-opacity="0.72">${safeCategory.toUpperCase()}</text>
    </svg>
  `.trim();
}

export function buildFallbackImage(photo) {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
    buildFallbackSvg(photo)
  )}`;
}
