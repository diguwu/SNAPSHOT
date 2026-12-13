const API_BASE = process.env.REACT_APP_API_URL || '';
export const AUTH_STORAGE_KEY = 'snapshot_auth_session';

export function getStoredAuthToken() {
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return '';
    const parsed = JSON.parse(raw);
    return parsed?.token || '';
  } catch {
    return '';
  }
}

async function requestJson(path, options = {}) {
  const token = options.token ?? getStoredAuthToken();
  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return data;
}

export async function loginOnApi({ email, password, portalRole }) {
  return requestJson('/api/auth/login', {
    method: 'POST',
    token: '',
    body: JSON.stringify({ email, password, portalRole }),
  });
}

export async function registerOnApi({ name, email, password }) {
  return requestJson('/api/auth/register', {
    method: 'POST',
    token: '',
    body: JSON.stringify({ name, email, password }),
  });
}

export async function fetchCurrentUserFromApi() {
  const data = await requestJson('/api/auth/me');
  return data.user;
}

export async function clearFavoritesOnApi() {
  return requestJson('/api/auth/favorites', { method: 'DELETE' });
}

export async function fetchPhotosFromApi() {
  const data = await requestJson('/api/photos');
  return data.photos || [];
}

export async function createPhotoOnApi(payload) {
  const data = await requestJson('/api/photos', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.photo;
}

export async function updatePhotoOnApi(photoId, updates) {
  const data = await requestJson(`/api/photos/${encodeURIComponent(photoId)}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
  return data.photo;
}

export async function toggleFavoriteOnApi(photoId, isFavorite) {
  return requestJson(
    `/api/photos/${encodeURIComponent(photoId)}/favorite`,
    {
      method: 'PATCH',
      body: JSON.stringify({ isFavorite }),
    }
  );
}

export async function recordDownloadOnApi(photoId) {
  const data = await requestJson(
    `/api/photos/${encodeURIComponent(photoId)}/download`,
    { method: 'POST' }
  );
  return data.photo;
}

export async function deletePhotoOnApi(photoId) {
  return requestJson(`/api/photos/${encodeURIComponent(photoId)}`, {
    method: 'DELETE',
  });
}

export async function seedPhotosOnApi() {
  return requestJson('/api/photos/seed', { method: 'POST' });
}

export async function fetchUsersFromApi() {
  const data = await requestJson('/api/auth/users');
  return data.users || [];
}
