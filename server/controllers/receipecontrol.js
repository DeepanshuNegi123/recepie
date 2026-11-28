const Recipe = require('../models/Recipe');
const User = require('../models/User');
const { uploadoncloud } = require('../utils/cloudinary');

// Create a new recipe
const createRecipe = async (req, res) => {
  try {
    const {
      title,
      description,
      prepTime,
      cookTime,
      servings,
      difficulty
    } = req.body;

    const ingredients = typeof req.body.ingredients === 'string'
      ? JSON.parse(req.body.ingredients || '[]')
      : (req.body.ingredients || []);

    const steps = typeof req.body.steps === 'string'
      ? JSON.parse(req.body.steps || '[]')
      : (req.body.steps || []);

    const tags = typeof req.body.tags === 'string'
      ? (req.body.tags.startsWith('[') ? JSON.parse(req.body.tags) : req.body.tags.split(',').map(t => t.trim()))
      : (req.body.tags || []);

    if (!title || ingredients.length === 0 || steps.length === 0) {
      return res.status(400).json({
        error: 'Title, ingredients, and steps are required'
      });
    }

    let imageUrl = req.body.imageUrl || '';
    if (req.file) {
      imageUrl = req.file.path;
    }

    const newRecipe = new Recipe({
      title: title.trim(),
      description: description ? description.trim() : '',
      imageUrl,
      ingredients,
      steps,
      prepTime: Number(prepTime) || 0,
      cookTime: Number(cookTime) || 0,
      servings: Number(servings) || 1,
      difficulty: difficulty || 'Easy',
      tags,
      author: req.user.id
    });

    await newRecipe.save();
    const populated = await Recipe.findById(newRecipe._id).populate('author', 'username email');

    res.status(201).json({
      success: true,
      recipe: populated
    });
  } catch (err) {
    console.error('Create recipe error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Get all recipes with pagination, optional search filter & tag filter
const getRecipes = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.search) {
      const searchRegex = { $regex: req.query.search.trim(), $options: 'i' };
      filter.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { 'ingredients.name': searchRegex },
        { tags: searchRegex }
      ];
    }

    if (req.query.tag) {
      filter.tags = req.query.tag;
    }

    const recipes = await Recipe.find(filter)
      .skip(skip)
      .limit(limit)
      .populate('author', 'username email')
      .sort({ createdAt: -1 });

    const total = await Recipe.countDocuments(filter);

    res.json({
      recipes,
      currentPage: page,
      totalPages: Math.ceil(total / limit) || 1,
      totalRecipes: total
    });
  } catch (err) {
    console.error('Get recipes error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Search recipes across the entire platform
const searchRecipes = async (req, res) => {
  try {
    const term = req.query.ingredient || req.query.query || req.query.search || '';
    const filter = {};

    if (term.trim()) {
      const regex = { $regex: term.trim(), $options: 'i' };
      filter.$or = [
        { title: regex },
        { description: regex },
        { 'ingredients.name': regex },
        { tags: regex }
      ];
    }

    const recipes = await Recipe.find(filter)
      .populate('author', 'username email')
      .sort({ createdAt: -1 });

    res.json(recipes);
  } catch (err) {
    console.error('Search recipes error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Get single recipe by ID (open to all users)
const getRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id)
      .populate('author', 'username email')
      .populate('favorites', 'username');

    if (!recipe) {
      return res.status(404).json({ error: 'Recipe not found' });
    }

    res.json(recipe);
  } catch (err) {
    console.error('Get recipe error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Update recipe (owner only)
const updateRecipe = async (req, res) => {
  try {
    const { title, description, ingredients, steps, prepTime, cookTime, servings, difficulty, tags, imageUrl } = req.body;

    const parsedIngredients = typeof ingredients === 'string'
      ? JSON.parse(ingredients)
      : (ingredients || []);

    const parsedSteps = typeof steps === 'string'
      ? JSON.parse(steps)
      : (steps || []);

    const parsedTags = typeof tags === 'string'
      ? (tags.startsWith('[') ? JSON.parse(tags) : tags.split(',').map(t => t.trim()))
      : (tags || []);

    let updateData = {
      title,
      description,
      ingredients: parsedIngredients,
      steps: parsedSteps,
      prepTime: Number(prepTime) || 0,
      cookTime: Number(cookTime) || 0,
      servings: Number(servings) || 1,
      difficulty: difficulty || 'Easy',
      tags: parsedTags
    };

    if (imageUrl) {
      updateData.imageUrl = imageUrl;
    } else if (req.file) {
      updateData.imageUrl = req.file.path;
    }

    const recipe = await Recipe.findOneAndUpdate(
      { _id: req.params.id, author: req.user.id },
      updateData,
      { new: true }
    ).populate('author', 'username email');

    if (!recipe) {
      return res.status(404).json({ error: 'Recipe not found or unauthorized' });
    }

    res.json(recipe);
  } catch (err) {
    console.error('Update recipe error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Delete recipe (owner only)
const deleteRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findOneAndDelete({
      _id: req.params.id,
      author: req.user.id
    });

    if (!recipe) {
      return res.status(404).json({ error: 'Recipe not found or unauthorized' });
    }

    // Clean up reference in User savedRecipes
    await User.updateMany(
      { savedRecipes: req.params.id },
      { $pull: { savedRecipes: req.params.id } }
    );

    res.json({ message: 'Recipe deleted successfully' });
  } catch (err) {
    console.error('Delete recipe error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Toggle favorite recipe for logged-in user
const toggleFavorite = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) {
      return res.status(404).json({ error: 'Recipe not found' });
    }

    const userId = req.user.id;
    const index = recipe.favorites.indexOf(userId);
    let isFavorite = false;

    if (index === -1) {
      recipe.favorites.push(userId);
      isFavorite = true;
      await User.findByIdAndUpdate(userId, { $addToSet: { savedRecipes: recipe._id } });
    } else {
      recipe.favorites.splice(index, 1);
      isFavorite = false;
      await User.findByIdAndUpdate(userId, { $pull: { savedRecipes: recipe._id } });
    }

    await recipe.save();

    res.json({
      success: true,
      isFavorite,
      favoritesCount: recipe.favorites.length,
      recipe
    });
  } catch (err) {
    console.error('Toggle favorite error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Get recipes created by the logged-in user
const myKitchen = async (req, res) => {
  try {
    const recipes = await Recipe.find({ author: req.user.id })
      .populate('author', 'username email')
      .sort({ createdAt: -1 });

    res.json(recipes);
  } catch (err) {
    console.error('MyKitchen error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Get recipes favorited/saved by the logged-in user
const getFavorites = async (req, res) => {
  try {
    const recipes = await Recipe.find({ favorites: req.user.id })
      .populate('author', 'username email')
      .sort({ createdAt: -1 });

    res.json(recipes);
  } catch (err) {
    console.error('Get favorites error:', err);
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  createRecipe,
  getRecipes,
  searchRecipes,
  getRecipe,
  updateRecipe,
  deleteRecipe,
  toggleFavorite,
  myKitchen,
  getFavorites
};