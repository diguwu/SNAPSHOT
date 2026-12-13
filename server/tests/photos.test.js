const assert = require('node:assert/strict');
const http = require('node:http');
const { after, before, beforeEach, describe, it } = require('node:test');
const { createApp } = require('../src/app');
const { SEED_PHOTOS } = require('../src/data/seedPhotos');

function createInMemoryUserModel() {
  let users = [];

  function wrapUser(record) {
    return {
      ...record,
      async save() {
        const idx = users.findIndex((u) => u.email === this.email);
        if (idx >= 0) {
          users[idx] = { ...this };
          delete users[idx].save;
        }
        return this;
      },
    };
  }

  return {
    reset() {
      users = [];
    },
    async find() {
      return [...users];
    },
    async findOne(filter) {
      const found = users.find((u) => u.email === filter.email);
      return found ? wrapUser(found) : null;
    },
    async create(payload) {
      const user = {
        _id: `user-${users.length + 1}`,
        favoritePhotoIds: [],
        ...payload,
      };
      users.push(user);
      return wrapUser(user);
    },
  };
}

function createInMemoryPhotoModel(initial = []) {
  let records = initial.map((item) => ({ ...item }));

  function matchesFilter(item, filter = {}) {
    if (filter.category && item.category !== filter.category) return false;
    if (filter.isFavorite !== undefined && item.isFavorite !== filter.isFavorite) {
      return false;
    }
    if (filter.id && item.id !== filter.id) return false;
    if (filter.$or) {
      const anyMatch = filter.$or.some((clause) => {
        if (clause.id && item.id === clause.id) return true;
        return Object.entries(clause).some(([key, value]) => {
          if (!(value instanceof RegExp)) return false;
          const field = item[key];
          if (Array.isArray(field)) {
            return field.some((entry) => value.test(entry));
          }
          return value.test(String(field || ''));
        });
      });
      if (!anyMatch) return false;
    }
    return true;
  }

  function wrapDoc(record) {
    return {
      ...record,
      async save() {
        const index = records.findIndex((r) => r.id === this.id);
        if (index >= 0) {
          records[index] = { ...this };
          delete records[index].save;
        }
        return this;
      },
    };
  }

  return {
    reset(next = initial) {
      records = next.map((item) => ({ ...item }));
    },
    find(filter = {}) {
      const filtered = records.filter((item) => matchesFilter(item, filter));
      return {
        async sort(sortOption = {}) {
          const sorted = [...filtered];
          if (sortOption.likes === -1) {
            sorted.sort((a, b) => b.likes - a.likes);
          } else if (sortOption.title === 1) {
            sorted.sort((a, b) => a.title.localeCompare(b.title));
          } else if (sortOption.year === -1) {
            sorted.sort((a, b) => b.year - a.year);
          } else if (sortOption.featured === -1) {
            sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
          }
          return sorted;
        },
      };
    },
    async findOne(filter) {
      const found = records.find((item) => matchesFilter(item, filter));
      return found ? wrapDoc(found) : null;
    },
    async create(payload) {
      const doc = {
        likes: 0,
        downloads: 0,
        isFavorite: false,
        ...payload,
      };
      records.push(doc);
      return doc;
    },
    async findOneAndUpdate(filter, update) {
      const index = records.findIndex((item) => matchesFilter(item, filter));
      if (index === -1) return null;
      const current = { ...records[index] };
      if (update.$set) {
        Object.assign(current, update.$set);
      }
      if (update.$inc) {
        for (const [key, delta] of Object.entries(update.$inc)) {
          current[key] = (current[key] || 0) + delta;
        }
      }
      records[index] = current;
      return current;
    },
    async findOneAndDelete(filter) {
      const index = records.findIndex((item) => matchesFilter(item, filter));
      if (index === -1) return null;
      const [removed] = records.splice(index, 1);
      return removed;
    },
    async bulkWrite(operations) {
      for (const op of operations) {
        const doc = op.updateOne?.update?.$setOnInsert;
        if (doc && !records.some((r) => r.id === doc.id)) {
          records.push({ ...doc });
        }
      }
    },
    async countDocuments() {
      return records.length;
    },
  };
}

describe('SNAPSHOT Express Auth & Photo API', () => {
  const PhotoModel = createInMemoryPhotoModel(SEED_PHOTOS.slice(0, 3));
  const UserModel = createInMemoryUserModel();
  let server;
  let baseUrl;

  async function loginAs(email, password, portalRole) {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, portalRole }),
    });
    return { status: res.status, data: await res.json() };
  }

  before(async () => {
    const app = createApp({ PhotoModel, UserModel });
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  beforeEach(() => {
    PhotoModel.reset(SEED_PHOTOS.slice(0, 3));
    UserModel.reset();
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it('POST /api/auth/login enforces portal roles and supports registration', async () => {
    const userDeniedAdmin = await loginAs('user@snapshot.dev', 'user123', 'admin');
    assert.equal(userDeniedAdmin.status, 403);

    const adminLogin = await loginAs('admin@snapshot.dev', 'admin123', 'admin');
    assert.equal(adminLogin.status, 200);
    assert.equal(adminLogin.data.user.role, 'admin');
    assert.ok(adminLogin.data.token);

    const registerRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Asha Patel',
        email: 'asha@example.com',
        password: 'password123',
      }),
    });
    assert.equal(registerRes.status, 201);
    const registered = await registerRes.json();
    assert.equal(registered.user.role, 'user');
    assert.deepEqual(registered.user.favoritePhotoIds, []);

    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${registered.token}` },
    });
    assert.equal(meRes.status, 200);
    const meData = await meRes.json();
    assert.equal(meData.user.email, 'asha@example.com');

    const userListForbidden = await fetch(`${baseUrl}/api/auth/users`, {
      headers: { Authorization: `Bearer ${registered.token}` },
    });
    assert.equal(userListForbidden.status, 403);

    const adminUsersRes = await fetch(`${baseUrl}/api/auth/users`, {
      headers: { Authorization: `Bearer ${adminLogin.data.token}` },
    });
    assert.equal(adminUsersRes.status, 200);
    const adminUsersData = await adminUsersRes.json();
    assert.equal(adminUsersData.count, 3);
  });

  it('GET /api/photos supports category and search filtering', async () => {
    const res = await fetch(`${baseUrl}/api/photos?category=Architecture`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.count, 1);
    assert.equal(body.photos[0].id, 'brutalist-atrium');

    const searchRes = await fetch(`${baseUrl}/api/photos?search=Osaka`);
    const searchBody = await searchRes.json();
    assert.equal(searchBody.count, 1);
    assert.equal(searchBody.photos[0].id, 'rainy-neon-crossing');
  });

  it('requires admin token to create or delete photos and allows authenticated user favorites/downloads', async () => {
    const userLogin = await loginAs('user@snapshot.dev', 'user123', 'user');
    const userToken = userLogin.data.token;

    const adminLogin = await loginAs('admin@snapshot.dev', 'admin123', 'admin');
    const adminToken = adminLogin.data.token;

    const forbiddenCreate = await fetch(`${baseUrl}/api/photos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({
        title: 'Blocked Photo',
        photographer: 'User',
        category: 'Minimal',
        imageUrl: 'https://picsum.photos/seed/blocked/960/720',
      }),
    });
    assert.equal(forbiddenCreate.status, 403);

    const createRes = await fetch(`${baseUrl}/api/photos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: 'Harbor Fog',
        photographer: 'Elena Vance',
        location: 'Bergen, Norway',
        category: 'Minimal',
        imageUrl: 'https://picsum.photos/seed/harbor-fog/960/720',
        tags: 'harbor, fog',
      }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.equal(created.photo.id, 'harbor-fog');

    const favRes = await fetch(`${baseUrl}/api/photos/brutalist-atrium/favorite`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({}),
    });
    assert.equal(favRes.status, 200);
    const favBody = await favRes.json();
    assert.deepEqual(favBody.favoritePhotoIds, ['brutalist-atrium']);

    const clearRes = await fetch(`${baseUrl}/api/auth/favorites`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(clearRes.status, 200);
    const clearBody = await clearRes.json();
    assert.deepEqual(clearBody.favoritePhotoIds, []);

    const dlRes = await fetch(`${baseUrl}/api/photos/alpine-mist/download`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(dlRes.status, 200);
    const dlBody = await dlRes.json();
    assert.equal(dlBody.photo.downloads, 19);

    const delRes = await fetch(`${baseUrl}/api/photos/alpine-mist`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(delRes.status, 200);
  });
});
