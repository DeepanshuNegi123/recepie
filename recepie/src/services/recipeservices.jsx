const host = import.meta.env.VITE_API_URL || 'http://localhost:5003';

export const getAuthHeadersForFormData = () => {
  const token = localStorage.getItem('token');
  const headers = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

// Fetch public/feed recipes with pagination and optional search
export const fetchRecipes = async (page = 1, searchTerm = '') => {
  try {
    const url = searchTerm
      ? `${host}/recipes/search?ingredient=${encodeURIComponent(searchTerm)}`
      : `${host}/recipes?page=${page}`;

    const response = await fetch(url, {
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch recipes: ${response.status} - ${errorText}`);
    }

    const data = await response.json();

    if (Array.isArray(data)) {
      return {
        recipes: data,
        currentPage: 1,
        totalPages: 1,
        totalRecipes: data.length
      };
    }

    return data;
  } catch (error) {
    console.error('Error fetching recipes:', error);
    throw error;
  }
};

// Fetch single recipe
export const fetchRecipe = async (id) => {
  try {
    const response = await fetch(`${host}/recipes/${id}`, {
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      throw new Error('Recipe not found');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching recipe:', error);
    throw error;
  }
};

// Create recipe
export const createRecipe = async (recipeData) => {
  try {
    const response = await fetch(`${host}/recipes`, {
      method: 'POST',
      headers: getAuthHeadersForFormData(),
      body: recipeData
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `Server error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error creating recipe:', error);
    throw error;
  }
};

// Update recipe
export const updateRecipe = async (id, recipeData) => {
  try {
    const isFormData = recipeData instanceof FormData;
    const response = await fetch(`${host}/recipes/${id}`, {
      method: 'PUT',
      headers: isFormData ? getAuthHeadersForFormData() : getAuthHeaders(),
      body: isFormData ? recipeData : JSON.stringify(recipeData)
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Failed to update recipe');
    }

    return await response.json();
  } catch (error) {
    console.error('Error updating recipe:', error);
    throw error;
  }
};

// Delete recipe
export const deleteRecipe = async (id) => {
  try {
    const response = await fetch(`${host}/recipes/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      throw new Error('Failed to delete recipe');
    }

    return await response.json();
  } catch (error) {
    console.error('Error deleting recipe:', error);
    throw error;
  }
};

// Toggle favorite
export const toggleFavorite = async (id) => {
  try {
    const response = await fetch(`${host}/recipes/${id}/favorite`, {
      method: 'PUT',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      throw new Error('Failed to toggle favorite');
    }

    return await response.json();
  } catch (error) {
    console.error('Error toggling favorite:', error);
    throw error;
  }
};

// Fetch My Kitchen recipes
export const fetchMyKitchen = async () => {
  try {
    const response = await fetch(`${host}/recipes/mykitchen`, {
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch my kitchen recipes: ${response.status} - ${errorText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching my kitchen:', error);
    throw error;
  }
};

// Fetch favorites
export const fetchFavorites = async () => {
  try {
    const response = await fetch(`${host}/recipes/favorites`, {
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch favorites: ${response.status} - ${errorText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching favorites:', error);
    throw error;
  }
};