import { useState, useEffect } from "react";
import RecipeCard from "../../components/Recipe/Recipecard.jsx";
import SearchBar from "../../components/UI/searchbar.jsx";
import { fetchRecipes } from "../../services/recipeservices.jsx";
import InfiniteScroll from "react-infinite-scroll-component";

const Home = () => {
  const [recipes, setRecipes] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadRecipes = async (pageToLoad = 1, termToSearch = "", reset = false) => {
    try {
      if (pageToLoad === 1) setLoading(true);
      setError(null);
      const data = await fetchRecipes(pageToLoad, termToSearch);

      if (!data || !data.recipes || !Array.isArray(data.recipes)) {
        throw new Error("Invalid data format received from API");
      }

      setRecipes(prev => reset ? data.recipes : [...prev, ...data.recipes]);
      setPage(pageToLoad + 1);
      setHasMore(data.currentPage < data.totalPages);
    } catch (err) {
      setError(err.message);
      console.error("Failed to load recipes:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecipes(1, "", true);
  }, []);

  const handleSearch = async (term) => {
    setSearchTerm(term);
    await loadRecipes(1, term, true);
  };

  if (loading && page === 1 && recipes.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-50">
        <div className="text-center animate-pulse">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-2 border-brand-900 border-t-transparent"></div>
          <p className="mt-6 font-medium text-brand-600 tracking-widest uppercase text-sm">Preparing the table...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-brand-50 min-h-screen pt-24">
      <div className="max-w-7xl mx-auto py-12 md:py-20 px-4">
        
        {/* Hero Section */}
        <div className="mb-20 animate-fade-in text-center max-w-3xl mx-auto">
          <div className="inline-block px-4 py-1.5 border border-brand-300 text-brand-700 font-medium text-xs tracking-widest uppercase mb-8">
            Seasonal Community Recipes
          </div>
          <h1 className="text-5xl md:text-6xl italic font-display mb-8 leading-tight text-brand-900">
            Inspire Your Inner Chef
          </h1>
          <p className="text-brand-700 text-lg md:text-xl font-light leading-relaxed max-w-2xl mx-auto">
            Explore a world of authentic culinary traditions created by a community passionate about good, clean, and fair food.
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-20 animate-slide-up max-w-2xl mx-auto shadow-sm">
          <SearchBar onSearch={handleSearch} />
        </div>

        {error && (
          <div className="mb-12 bg-white border border-red-900/20 shadow-sm px-8 py-8 w-full max-w-md mx-auto text-center">
            <h3 className="text-2xl italic font-display text-brand-900 mb-2">Notice</h3>
            <p className="text-primary-dark text-sm mb-4">{error}</p>
            <button 
              onClick={() => loadRecipes(1, searchTerm, true)}
              className="btn-secondary text-xs uppercase tracking-widest px-6 py-2"
            >
              Reload Feed
            </button>
          </div>
        )}
        
        {/* Recipes Grid */}
        <InfiniteScroll
          dataLength={recipes.length}
          next={() => loadRecipes(page, searchTerm, false)}
          hasMore={hasMore}
          style={{ overflow: 'visible' }}
          loader={
            <div className="text-center py-16">
              <div className="inline-block animate-spin rounded-full h-10 w-10 border-2 border-brand-800 border-t-transparent"></div>
            </div>
          }
          endMessage={
            recipes.length > 0 && (
              <div className="text-center py-20 animate-fade-in border-t border-brand-200 mt-16">
                <h3 className="font-display italic text-2xl text-brand-900 mb-2">
                  That's everything for now.
                </h3>
                <p className="text-brand-600 font-light text-lg">Thank you for exploring with us.</p>
              </div>
            )
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {recipes.map((recipe, index) => (
              <div 
                key={`${recipe._id}-${index}`}
                className="animate-slide-up h-full"
                style={{ animationDelay: `${(index % 9) * 0.05}s` }}
              >
                <RecipeCard recipe={recipe} />
              </div>
            ))}
          </div>
        </InfiniteScroll>

        {/* Empty State */}
        {!loading && recipes.length === 0 && (
          <div className="text-center py-32 animate-fade-in bg-white border border-brand-200 shadow-sm mt-12 max-w-2xl mx-auto">
            <h3 className="text-3xl italic font-display text-brand-900 mb-4">No recipes found</h3>
            <p className="text-brand-600 text-lg font-light max-w-md mx-auto">
              {searchTerm 
                ? `No recipes match "${searchTerm}". Try another search term.`
                : "No community recipes published yet. Be the first to share one!"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;