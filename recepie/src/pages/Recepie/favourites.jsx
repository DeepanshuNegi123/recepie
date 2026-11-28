import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { BackButton } from "../../components/UI/back";
import RecipeCard from "../../components/Recipe/Recipecard";
import { fetchFavorites } from "../../services/recipeservices";

const Favorites = () => {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadFavs = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchFavorites();
      setRecipes(Array.isArray(data) ? data : (data.recipes || []));
    } catch (err) {
      console.error("Failed to load favorites:", err);
      setError(err.message || "Failed to load favorites");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFavs();
  }, []);

  const handleToggleFavorite = (recipeId, isFav) => {
    if (!isFav) {
      setRecipes(prev => prev.filter(r => r._id !== recipeId));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-50 pt-20">
        <div className="text-center animate-pulse">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-2 border-brand-800 border-t-transparent"></div>
          <p className="mt-6 font-medium text-brand-600 tracking-widest uppercase text-xs">Opening your favorites...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full pb-24 pt-24 min-h-screen bg-brand-50">
      <div className="max-w-6xl mx-auto px-4">
        <BackButton text="Back" />
      </div>

      <div className="max-w-6xl mx-auto px-4 mt-8">
        <div className="mb-14 animate-fade-in text-center border-b border-brand-200 pb-10 max-w-3xl mx-auto">
          <h1 className="text-5xl font-display italic text-brand-900 mb-4">
            Favorites
          </h1>
          <p className="text-brand-600 font-light uppercase tracking-widest text-xs">
            A curated collection of your most beloved recipes.
          </p>
        </div>

        {error ? (
          <div className="bg-white border border-red-200 shadow-sm p-12 text-center max-w-md mx-auto">
            <h3 className="font-display italic text-2xl text-red-900 mb-2">Unable to load favorites</h3>
            <p className="text-brand-600 mb-6 text-sm">{error}</p>
            <button onClick={loadFavs} className="btn-secondary text-xs uppercase tracking-widest px-6 py-2">
              Try Again
            </button>
          </div>
        ) : recipes.length === 0 ? (
          <div className="bg-white border border-brand-200 shadow-sm p-16 text-center animate-slide-up mt-8 max-w-2xl mx-auto">
            <h2 className="text-3xl font-display italic text-brand-900 mb-4">Your collection is empty</h2>
            <p className="text-brand-600 font-light text-base mb-8 max-w-md mx-auto">
              Heart any recipe from the Feed or Kitchen to quickly access your favorite culinary inspirations here.
            </p>
            <Link to="/home" className="btn-primary text-xs uppercase tracking-widest px-8 py-3">
              Explore Recipes
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
            {recipes.map((recipe, index) => (
              <div
                key={recipe._id}
                className="animate-slide-up h-full"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <RecipeCard recipe={recipe} onToggleFavorite={handleToggleFavorite} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;