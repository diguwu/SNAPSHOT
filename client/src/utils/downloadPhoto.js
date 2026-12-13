import { buildFallbackSvg } from './fallbackImage';

export const DOWNLOAD_PRESETS = [
  {
    id: 'standard',
    label: 'Web (960×720)',
    width: 960,
    height: 720,
    format: 'jpg',
  },
  {
    id: 'hd',
    label: 'HD Print (1920×1440)',
    width: 1920,
    height: 1440,
    format: 'jpg',
  },
  {
    id: 'square',
    label: 'Square (900×900)',
    width: 900,
    height: 900,
    format: 'jpg',
  },
  {
    id: 'svg',
    label: 'Vector Poster (SVG)',
    width: 960,
    height: 720,
    format: 'svg',
  },
];

export function getPhotoDownloadUrl(photo, preset = DOWNLOAD_PRESETS[0]) {
  if (!photo?.imageUrl) return '';
  return photo.imageUrl.replace(
    /\/\d+\/\d+$/,
    `/${preset.width}/${preset.height}`
  );
}

function triggerBlobDownload(blob, filename) {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(objectUrl);
}

/**
 * Downloads a photo in the chosen resolution/format via Blob fetch,
 * falling back to an offline SVG poster if the network image is unavailable.
 */
export async function downloadPhoto(photo, preset = DOWNLOAD_PRESETS[0]) {
  if (!photo) return { ok: false };

  if (preset.format === 'svg') {
    const filename = `${photo.id}-poster.svg`;
    const svgBlob = new Blob([buildFallbackSvg(photo)], {
      type: 'image/svg+xml;charset=utf-8',
    });
    triggerBlobDownload(svgBlob, filename);
    return { ok: true, mode: 'svg', filename };
  }

  const targetUrl = getPhotoDownloadUrl(photo, preset);
  const filename = `${photo.id}-${preset.width}x${preset.height}.jpg`;

  try {
    const response = await fetch(targetUrl);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const blob = await response.blob();
    triggerBlobDownload(blob, filename);
    return { ok: true, mode: 'blob', filename };
  } catch {
    const fallbackFilename = `${photo.id}-offline-poster.svg`;
    const svgBlob = new Blob([buildFallbackSvg(photo)], {
      type: 'image/svg+xml;charset=utf-8',
    });
    triggerBlobDownload(svgBlob, fallbackFilename);
    return { ok: true, mode: 'fallback-svg', filename: fallbackFilename };
  }
}
