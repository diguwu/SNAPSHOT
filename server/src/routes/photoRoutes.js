const express = require('express');
const { createPhotoController } = require('../controllers/photoController');
const { requireAdmin, requireAuth } = require('../middleware/authMiddleware');

function createPhotoRouter(PhotoModel, UserModel) {
  const router = express.Router();
  const controller = createPhotoController(PhotoModel, UserModel);

  router.get('/', controller.getPhotos);
  router.get('/:id', controller.getPhotoById);

  router.patch('/:id/favorite', requireAuth, controller.toggleFavorite);
  router.post('/:id/download', requireAuth, controller.recordDownload);

  router.post('/seed', requireAuth, requireAdmin, controller.seedPhotos);
  router.post('/', requireAuth, requireAdmin, controller.createPhoto);
  router.patch('/:id', requireAuth, requireAdmin, controller.updatePhoto);
  router.delete('/:id', requireAuth, requireAdmin, controller.deletePhoto);

  return router;
}

module.exports = { createPhotoRouter };
