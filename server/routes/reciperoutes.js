const express = require('express');
const {
  createRecipe,
  getRecipes,
  getRecipe,
  updateRecipe,
  deleteRecipe,
  searchRecipes,
  toggleFavorite,
  myKitchen,
  getFavorites
} = require('../controllers/receipecontrol');

const Upload = require('../middlewares/uploadmiddlewares');
const { authenticateUser, optionalAuth } = require('../middlewares/authmiddleware');

const router = express.Router();

// Public routes (with optional auth to detect logged-in state)
router.get('/', optionalAuth, getRecipes);
router.get('/search', optionalAuth, searchRecipes);

// User-specific routes (MUST be defined before /:id)
router.get('/mykitchen', authenticateUser, myKitchen);
router.get('/favorites', authenticateUser, getFavorites);

// Creation route
router.post('/', authenticateUser, Upload.single('image'), createRecipe);

// Favorite toggle
router.put('/:id/favorite', authenticateUser, toggleFavorite);

// Recipe by ID routes
router.get('/:id', optionalAuth, getRecipe);
router.put('/:id', authenticateUser, Upload.single('image'), updateRecipe);
router.delete('/:id', authenticateUser, deleteRecipe);

module.exports = router;
