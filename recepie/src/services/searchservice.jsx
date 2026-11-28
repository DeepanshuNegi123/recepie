const host = import.meta.env.VITE_API_URL || 'http://localhost:5003';

export const fetchGlobalSearchResults = async (query) => {
  try {
    if (!query || !query.trim()) {
      return { recipes: [], products: [], users: [] };
    }

    const response = await fetch(`${host}/api/search?query=${encodeURIComponent(query.trim())}`);
    if (!response.ok) {
      throw new Error(`Search failed: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching search results:', error);
    return { recipes: [], products: [], users: [] };
  }
};
