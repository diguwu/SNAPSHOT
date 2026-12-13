const mongoose = require('mongoose');
const { SEED_PHOTOS } = require('../data/seedPhotos');
const { Photo, VALID_CATEGORIES, slugifyTitle } = require('../models/Photo');
const { User } = require('../models/User');
const { hashPassword } = require('../utils/authToken');

function buildFilterQuery({ category, search, favoritesOnly }) {
  const query = {};

  if (category && category !== 'All') {
    query.category = category;
  }

  if (favoritesOnly === 'true') {
    query.isFavorite = true;
  }

  if (search && search.trim()) {
    const safeRegex = new RegExp(
      search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      'i'
    );
    query.$or = [
      { title: safeRegex },
      { photographer: safeRegex },
      { location: safeRegex },
      { category: safeRegex },
      { tags: safeRegex },
    ];
  }

  return query;
}

function buildSortOption(sort) {
  switch (sort) {
    case 'likes':
      return { likes: -1, createdAt: -1 };
    case 'newest':
      return { year: -1, createdAt: -1 };
    case 'title':
      return { title: 1 };
    case 'featured':
    default:
      return { featured: -1, createdAt: -1 };
  }
}

function buildFindByIdFilter(idParam) {
  if (mongoose.Types.ObjectId.isValid(idParam)) {
    return { $or: [{ id: idParam }, { _id: idParam }] };
  }
  return { id: idParam };
}

function createPhotoController(PhotoModel = Photo, UserModel = User) {
  return {
    async getPhotos(req, res, next) {
      try {
        const { category, search, sort, favoritesOnly } = req.query;
        const filter = buildFilterQuery({ category, search, favoritesOnly });
        const sortOption = buildSortOption(sort);

        const photos = await PhotoModel.find(filter).sort(sortOption);
        res.json({
          count: photos.length,
          photos,
        });
      } catch (err) {
        next(err);
      }
    },

    async getPhotoById(req, res, next) {
      try {
        const photo = await PhotoModel.findOne(
          buildFindByIdFilter(req.params.id)
        );
        if (!photo) {
          return res.status(404).json({ error: 'Photograph not found' });
        }
        return res.json({ photo });
      } catch (err) {
        return next(err);
      }
    },

    async createPhoto(req, res, next) {
      try {
        const {
          id,
          title,
          photographer,
          location,
          category,
          aspectRatio,
          camera,
          year,
          imageUrl,
          description,
          tags,
          palette,
          featured,
        } = req.body;

        if (!title || !photographer || !category || !imageUrl) {
          return res.status(400).json({
            error:
              'title, photographer, category, and imageUrl are required fields.',
          });
        }

        if (!VALID_CATEGORIES.includes(category)) {
          return res.status(400).json({
            error: `category must be one of: ${VALID_CATEGORIES.join(', ')}`,
          });
        }

        const baseSlug = id ? slugifyTitle(id) : slugifyTitle(title);
        const existing = await PhotoModel.findOne({ id: baseSlug });
        const uniqueId = existing
          ? `${baseSlug}-${Date.now().toString(36)}`
          : baseSlug;

        const normalizedTags = Array.isArray(tags)
          ? tags.map((t) => String(t).trim()).filter(Boolean)
          : String(tags || '')
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean);

        const photo = await PhotoModel.create({
          id: uniqueId,
          title: title.trim(),
          photographer: photographer.trim(),
          location: location?.trim() || 'Studio Archive',
          category,
          aspectRatio: aspectRatio || '4 / 3',
          camera: camera?.trim() || 'Digital Archive',
          year: Number(year) || new Date().getFullYear(),
          imageUrl: imageUrl.trim(),
          description: description?.trim() || '',
          tags: normalizedTags,
          palette:
            Array.isArray(palette) && palette.length > 0
              ? palette
              : ['#2c4a3e', '#88a898', '#e6dfd3'],
          featured: Boolean(featured),
        });

        return res.status(201).json({ photo });
      } catch (err) {
        return next(err);
      }
    },

    async updatePhoto(req, res, next) {
      try {
        const updates = { ...req.body };
        delete updates._id;
        delete updates.id;

        if (
          updates.category &&
          !VALID_CATEGORIES.includes(updates.category)
        ) {
          return res.status(400).json({
            error: `category must be one of: ${VALID_CATEGORIES.join(', ')}`,
          });
        }

        const photo = await PhotoModel.findOneAndUpdate(
          buildFindByIdFilter(req.params.id),
          { $set: updates },
          { new: true, runValidators: true }
        );

        if (!photo) {
          return res.status(404).json({ error: 'Photograph not found' });
        }

        return res.json({ photo });
      } catch (err) {
        return next(err);
      }
    },

    async toggleFavorite(req, res, next) {
      try {
        const photo = await PhotoModel.findOne(
          buildFindByIdFilter(req.params.id)
        );
        if (!photo) {
          return res.status(404).json({ error: 'Photograph not found' });
        }

        let userRecord = UserModel
          ? await UserModel.findOne({ email: req.user.email })
          : null;

        if (!userRecord && UserModel) {
          userRecord = await UserModel.create({
            name: req.user.name || 'Member',
            email: req.user.email,
            passwordHash: hashPassword('external-session'),
            role: req.user.role || 'user',
            favoritePhotoIds: [],
          });
        }

        const currentFavs = Array.isArray(userRecord?.favoritePhotoIds)
          ? userRecord.favoritePhotoIds
          : [];
        const alreadyFav = currentFavs.includes(photo.id);
        const nextFavorite =
          typeof req.body?.isFavorite === 'boolean'
            ? req.body.isFavorite
            : !alreadyFav;

        let updatedFavs = currentFavs;
        if (nextFavorite !== alreadyFav) {
          updatedFavs = nextFavorite
            ? [...currentFavs, photo.id]
            : currentFavs.filter((id) => id !== photo.id);

          if (userRecord) {
            userRecord.favoritePhotoIds = updatedFavs;
            await userRecord.save();
          }

          photo.likes = Math.max(0, photo.likes + (nextFavorite ? 1 : -1));
          await photo.save();
        }

        return res.json({ photo, favoritePhotoIds: updatedFavs });
      } catch (err) {
        return next(err);
      }
    },

    async recordDownload(req, res, next) {
      try {
        const photo = await PhotoModel.findOneAndUpdate(
          buildFindByIdFilter(req.params.id),
          { $inc: { downloads: 1 } },
          { new: true }
        );

        if (!photo) {
          return res.status(404).json({ error: 'Photograph not found' });
        }

        return res.json({ photo });
      } catch (err) {
        return next(err);
      }
    },

    async deletePhoto(req, res, next) {
      try {
        const deleted = await PhotoModel.findOneAndDelete(
          buildFindByIdFilter(req.params.id)
        );
        if (!deleted) {
          return res.status(404).json({ error: 'Photograph not found' });
        }
        return res.json({ message: 'Photograph deleted', id: deleted.id });
      } catch (err) {
        return next(err);
      }
    },

    async seedPhotos(_req, res, next) {
      try {
        const operations = SEED_PHOTOS.map((item) => ({
          updateOne: {
            filter: { id: item.id },
            update: { $setOnInsert: item },
            upsert: true,
          },
        }));

        await PhotoModel.bulkWrite(operations);
        const total = await PhotoModel.countDocuments();
        return res.json({ message: 'Seed completed', total });
      } catch (err) {
        return next(err);
      }
    },
  };
}

module.exports = { createPhotoController, buildFilterQuery, buildSortOption };
