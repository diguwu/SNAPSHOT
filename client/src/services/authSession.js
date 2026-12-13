import { fetchUsersFromApi, loginOnApi, registerOnApi } from './photoApi';

const LOCAL_USERS_KEY = 'snapshot_local_users';

export const DEMO_CREDENTIALS = {
  user: {
    name: 'Gallery Member',
    email: 'user@snapshot.dev',
    password: 'user123',
    role: 'user',
  },
  admin: {
    name: 'Gallery Admin',
    email: 'admin@snapshot.dev',
    password: 'admin123',
    role: 'admin',
  },
};

function readLocalUsers() {
  try {
    const raw = window.localStorage.getItem(LOCAL_USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocalUsers(users) {
  try {
    window.localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Authenticates against the Express + MongoDB Atlas API first,
 * falling back to local demo/registered credentials when the API server is offline.
 */
export async function authenticatePortal({ email, password, portalRole }) {
  try {
    return await loginOnApi({ email, password, portalRole });
  } catch (error) {
    if (error.status) {
      throw error;
    }

    const normalizedEmail = String(email || '').trim().toLowerCase();
    const accounts = [
      DEMO_CREDENTIALS.admin,
      DEMO_CREDENTIALS.user,
      ...readLocalUsers(),
    ];

    const matched = accounts.find(
      (account) =>
        account.email === normalizedEmail &&
        account.password === String(password)
    );

    if (!matched) {
      throw new Error('Invalid email or password.');
    }

    if (portalRole === 'admin' && matched.role !== 'admin') {
      throw new Error(
        'This account does not have Admin privileges. Please use the User Login panel.'
      );
    }

    return {
      user: {
        id: matched.id || `local-${normalizedEmail}`,
        name: matched.name,
        email: matched.email,
        role: matched.role,
        favoritePhotoIds: matched.favoritePhotoIds || [],
      },
      token: `local-offline-${matched.role}`,
    };
  }
}

export async function registerUserAccount({ name, email, password }) {
  try {
    return await registerOnApi({ name, email, password });
  } catch (error) {
    if (error.status) {
      throw error;
    }

    const normalizedEmail = String(email || '').trim().toLowerCase();
    const existing = readLocalUsers();
    if (
      normalizedEmail === DEMO_CREDENTIALS.admin.email ||
      normalizedEmail === DEMO_CREDENTIALS.user.email ||
      existing.some((u) => u.email === normalizedEmail)
    ) {
      throw new Error('An account with this email already exists.');
    }

    if (String(password).length < 6) {
      throw new Error('Password must be at least 6 characters long.');
    }

    const newAccount = {
      id: `local-${Date.now().toString(36)}`,
      name: String(name).trim(),
      email: normalizedEmail,
      password: String(password),
      role: 'user',
    };
    writeLocalUsers([...existing, newAccount]);

    return {
      user: {
        id: newAccount.id,
        name: newAccount.name,
        email: newAccount.email,
        role: 'user',
        favoritePhotoIds: [],
      },
      token: 'local-offline-user',
    };
  }
}

export async function listPortalUsers() {
  try {
    return await fetchUsersFromApi();
  } catch {
    const localRegistered = readLocalUsers().map(({ password, ...safe }) => ({
      ...safe,
      source: 'local',
    }));
    const { password: _uPass, ...demoUser } = DEMO_CREDENTIALS.user;
    const { password: _aPass, ...demoAdmin } = DEMO_CREDENTIALS.admin;
    return [
      { id: 'demo-admin', ...demoAdmin, source: 'system' },
      { id: 'demo-user', ...demoUser, source: 'system' },
      ...localRegistered,
    ];
  }
}
