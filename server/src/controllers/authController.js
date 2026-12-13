const { User } = require('../models/User');
const {
  hashPassword,
  signToken,
  verifyPassword,
} = require('../utils/authToken');

function getBuiltinAccounts() {
  return [
    {
      id: 'demo-admin',
      name: 'Gallery Admin',
      email: (process.env.ADMIN_EMAIL || 'admin@snapshot.dev').toLowerCase(),
      password: process.env.ADMIN_PASSWORD || 'admin123',
      role: 'admin',
    },
    {
      id: 'demo-user',
      name: 'Gallery Member',
      email: (process.env.DEMO_USER_EMAIL || 'user@snapshot.dev').toLowerCase(),
      password: process.env.DEMO_USER_PASSWORD || 'user123',
      role: 'user',
    },
  ];
}

function createAuthController(UserModel = User) {
  return {
    async login(req, res, next) {
      try {
        const { email, password, portalRole } = req.body || {};

        if (!email || !password) {
          return res
            .status(400)
            .json({ error: 'Email and password are required.' });
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        let authenticatedUser = null;

        const builtin = getBuiltinAccounts().find(
          (account) =>
            account.email === normalizedEmail &&
            account.password === String(password)
        );

        if (builtin) {
          let dbRecord = UserModel
            ? await UserModel.findOne({ email: normalizedEmail })
            : null;

          if (!dbRecord && UserModel) {
            dbRecord = await UserModel.create({
              name: builtin.name,
              email: builtin.email,
              passwordHash: hashPassword(builtin.password),
              role: builtin.role,
              favoritePhotoIds: [],
            });
          }

          authenticatedUser = {
            id: dbRecord ? String(dbRecord._id || dbRecord.id) : builtin.id,
            name: builtin.name,
            email: builtin.email,
            role: builtin.role,
            favoritePhotoIds: dbRecord?.favoritePhotoIds || [],
          };
        } else if (UserModel) {
          const dbUser = await UserModel.findOne({ email: normalizedEmail });
          if (dbUser && verifyPassword(password, dbUser.passwordHash)) {
            authenticatedUser = {
              id: String(dbUser._id || dbUser.id),
              name: dbUser.name,
              email: dbUser.email,
              role: dbUser.role,
              favoritePhotoIds: dbUser.favoritePhotoIds || [],
            };
          }
        }

        if (!authenticatedUser) {
          return res
            .status(401)
            .json({ error: 'Invalid email or password.' });
        }

        if (portalRole === 'admin' && authenticatedUser.role !== 'admin') {
          return res.status(403).json({
            error:
              'This account does not have Admin privileges. Please use the User Login panel.',
          });
        }

        const token = signToken({
          id: authenticatedUser.id,
          name: authenticatedUser.name,
          email: authenticatedUser.email,
          role: authenticatedUser.role,
        });
        return res.json({ user: authenticatedUser, token });
      } catch (err) {
        return next(err);
      }
    },

    async register(req, res, next) {
      try {
        const { name, email, password } = req.body || {};

        if (!name || !email || !password) {
          return res
            .status(400)
            .json({ error: 'Name, email, and password are required.' });
        }

        if (String(password).length < 6) {
          return res
            .status(400)
            .json({ error: 'Password must be at least 6 characters long.' });
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        const isReservedBuiltin = getBuiltinAccounts().some(
          (account) => account.email === normalizedEmail
        );
        if (isReservedBuiltin) {
          return res.status(409).json({
            error: 'An account with this email already exists.',
          });
        }

        const existing = await UserModel.findOne({ email: normalizedEmail });
        if (existing) {
          return res.status(409).json({
            error: 'An account with this email already exists.',
          });
        }

        const created = await UserModel.create({
          name: String(name).trim(),
          email: normalizedEmail,
          passwordHash: hashPassword(password),
          role: 'user',
          favoritePhotoIds: [],
        });

        const user = {
          id: String(created._id || created.id),
          name: created.name,
          email: created.email,
          role: created.role,
          favoritePhotoIds: [],
        };
        const token = signToken({
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        });
        return res.status(201).json({ user, token });
      } catch (err) {
        return next(err);
      }
    },

    async me(req, res, next) {
      try {
        const dbUser = UserModel
          ? await UserModel.findOne({ email: req.user.email })
          : null;
        return res.json({
          user: {
            ...req.user,
            favoritePhotoIds: dbUser?.favoritePhotoIds || [],
          },
        });
      } catch (err) {
        return next(err);
      }
    },

    async clearFavorites(req, res, next) {
      try {
        if (UserModel) {
          const dbUser = await UserModel.findOne({ email: req.user.email });
          if (dbUser) {
            dbUser.favoritePhotoIds = [];
            await dbUser.save();
          }
        }
        return res.json({ favoritePhotoIds: [] });
      } catch (err) {
        return next(err);
      }
    },

    async listUsers(_req, res, next) {
      try {
        const builtins = getBuiltinAccounts().map(({ password, ...safe }) => ({
          ...safe,
          source: 'system',
        }));

        let registered = [];
        if (UserModel && typeof UserModel.find === 'function') {
          const docs = await UserModel.find({});
          const builtinEmails = new Set(builtins.map((b) => b.email));
          registered = docs
            .filter((doc) => !builtinEmails.has(doc.email))
            .map((doc) => ({
              id: String(doc._id || doc.id),
              name: doc.name,
              email: doc.email,
              role: doc.role,
              createdAt: doc.createdAt || null,
              source: 'registered',
            }));
        }

        const users = [...builtins, ...registered];
        return res.json({ count: users.length, users });
      } catch (err) {
        return next(err);
      }
    },
  };
}

module.exports = { createAuthController, getBuiltinAccounts };
