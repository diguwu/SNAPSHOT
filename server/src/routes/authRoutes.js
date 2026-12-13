const express = require('express');
const { createAuthController } = require('../controllers/authController');
const { requireAdmin, requireAuth } = require('../middleware/authMiddleware');

function createAuthRouter(UserModel) {
  const router = express.Router();
  const controller = createAuthController(UserModel);

  router.post('/login', controller.login);
  router.post('/register', controller.register);
  router.get('/me', requireAuth, controller.me);
  router.delete('/favorites', requireAuth, controller.clearFavorites);
  router.get('/users', requireAuth, requireAdmin, controller.listUsers);

  return router;
}

module.exports = { createAuthRouter };
