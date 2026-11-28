import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaSearch, FaUtensils, FaShoppingBasket, FaUserFriends, FaArrowLeft } from 'react-icons/fa';
import { fetchGlobalSearchResults } from '../../services/searchservice';

const SearchEngine = () => {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  const [results, setResults] = useState({
    recipes: [],
    products: [],
    users: []
  });

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);
    setHasSearched(true);

    try {
      const data = await fetchGlobalSearchResults(query);
      setResults({
        recipes: data.recipes || [],
        products: data.products || [],
        users: data.users || []
      });
    } catch (err) {
      console.error('Search error:', err);
      setResults({ recipes: [], products: [], users: [] });
    } finally {
      setIsSearching(false);
    }
  };

  const tabs = [
    { id: 'all', label: 'All Results' },
    { id: 'recipes', label: 'Recipes', icon: <FaUtensils className="inline mr-2" /> },
    { id: 'products', label: 'Products', icon: <FaShoppingBasket className="inline mr-2" /> },
    { id: 'users', label: 'Members', icon: <FaUserFriends className="inline mr-2" /> },
  ];

  return (
    <div className="min-h-screen bg-white font-sans flex flex-col">
      {/* Top Search Bar Header */}
      <div className="border-b border-brand-200 bg-brand-50 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center gap-6">
            <Link to="/" className="text-brand-900 hover:text-primary transition shrink-0" title="Back to home">
              <FaArrowLeft className="text-xl" />
            </Link>
            
            <form onSubmit={handleSearch} className="flex-1 max-w-3xl relative">
              <FaSearch className="absolute left-6 top-1/2 transform -translate-y-1/2 text-brand-400 text-lg" />
              <input 
                type="text" 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search recipes, ingredients, artisan vendors, or members..." 
                className="w-full bg-white border border-brand-200 rounded-full py-4 pl-16 pr-8 text-lg font-light outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 shadow-sm transition"
                autoFocus
              />
              <button type="submit" className="hidden">Submit</button>
            </form>
          </div>

          {hasSearched && (
            <div className="flex gap-8 mt-8 border-b border-transparent overflow-x-auto">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`pb-4 text-sm uppercase tracking-widest font-semibold whitespace-nowrap transition relative ${
                    activeTab === tab.id ? 'text-primary' : 'text-brand-600 hover:text-brand-900'
                  }`}
                >
                  {tab.icon} {tab.label}
                  {activeTab === tab.id && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t-full"></span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Search Area */}
      <div className="flex-1 max-w-6xl w-full mx-auto px-4 py-12">
        {!hasSearched ? (
          <div className="h-full flex flex-col items-center justify-center text-center mt-20">
            <FaSearch className="text-6xl text-brand-200 mb-6" />
            <h1 className="text-4xl font-display italic text-brand-900 mb-4">Discover Anything</h1>
            <p className="text-brand-600 font-light max-w-md">
              Type a keyword above to instantly search across our entire database of artisan recipes, organic shop products, and chefs.
            </p>
          </div>
        ) : isSearching ? (
          <div className="flex flex-col items-center justify-center py-20 text-brand-400">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mb-4"></div>
            <p className="uppercase tracking-widest text-xs font-semibold">Searching Database...</p>
          </div>
        ) : (
          <div className="space-y-16">
            
            {/* Recipes Results */}
            {(activeTab === 'all' || activeTab === 'recipes') && (
              <div>
                <h2 className="text-2xl font-display italic text-brand-900 mb-6 border-b border-brand-100 pb-2">
                  Recipes ({results.recipes.length})
                </h2>
                {results.recipes.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {results.recipes.map(recipe => (
                      <Link 
                        to={`/recipes/${recipe._id}`} 
                        key={recipe._id} 
                        className="group flex gap-4 bg-brand-50 border border-brand-200 p-5 hover:shadow-md transition cursor-pointer"
                      >
                        {recipe.imageUrl && (
                          <img 
                            src={recipe.imageUrl} 
                            alt={recipe.title} 
                            className="w-24 h-24 object-cover shrink-0 rounded-none border border-brand-200"
                          />
                        )}
                        <div className="flex-1 flex flex-col justify-between">
                          <div>
                            <h3 className="text-lg font-bold text-brand-900 group-hover:text-primary transition mb-1 line-clamp-1">
                              {recipe.title}
                            </h3>
                            <p className="text-brand-600 text-xs">
                              By {recipe.author?.username || 'Artisan Chef'}
                            </p>
                          </div>
                          <span className="text-[11px] uppercase tracking-widest text-brand-500 font-semibold">
                            {(recipe.prepTime || 0) + (recipe.cookTime || 0)} mins • {recipe.servings || 1} serv
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-brand-500 font-light italic">No recipes match your query.</p>
                )}
              </div>
            )}

            {/* Products Results */}
            {(activeTab === 'all' || activeTab === 'products') && (
              <div>
                <h2 className="text-2xl font-display italic text-brand-900 mb-6 border-b border-brand-100 pb-2">
                  Shop Products ({results.products.length})
                </h2>
                {results.products.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {results.products.map(product => (
                      <Link 
                        to="/organicwill" 
                        key={product._id} 
                        className="group flex justify-between items-center bg-white border border-brand-200 p-6 hover:shadow-md transition cursor-pointer"
                      >
                        <div className="flex items-center gap-4">
                          {product.image ? (
                            <img src={product.image} alt={product.name} className="w-16 h-16 object-cover rounded-none" />
                          ) : (
                            <div className="w-16 h-16 bg-brand-100 rounded-none flex items-center justify-center">
                              <FaShoppingBasket className="text-brand-400 text-xl" />
                            </div>
                          )}
                          <div>
                            <h3 className="text-lg font-bold text-brand-900 group-hover:text-primary transition">{product.name}</h3>
                            <p className="text-brand-600 text-sm">Vendor: {product.vendor || 'Organicwill'}</p>
                          </div>
                        </div>
                        <span className="text-lg font-display font-bold text-primary">
                          ${Number(product.price).toFixed(2)}
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-brand-500 font-light italic">No products match your query.</p>
                )}
              </div>
            )}

            {/* Users Results */}
            {(activeTab === 'all' || activeTab === 'users') && (
              <div>
                <h2 className="text-2xl font-display italic text-brand-900 mb-6 border-b border-brand-100 pb-2">
                  Members & Chefs ({results.users.length})
                </h2>
                {results.users.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                    {results.users.map(user => (
                      <div key={user._id} className="flex items-center gap-4 border border-brand-200 p-4 hover:border-brand-400 transition bg-white">
                        <div className="w-12 h-12 bg-gray-200 rounded-full overflow-hidden">
                          <div className="w-full h-full bg-brand-300 flex items-center justify-center text-white font-bold text-xl">
                            {(user.username || 'U').charAt(0).toUpperCase()}
                          </div>
                        </div>
                        <div>
                          <h3 className="font-bold text-brand-900">{user.username}</h3>
                          <p className="text-brand-500 text-xs">{user.email}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-brand-500 font-light italic">No members found.</p>
                )}
              </div>
            )}
            
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchEngine;
