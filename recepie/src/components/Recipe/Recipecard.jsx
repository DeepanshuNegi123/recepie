import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HeartIcon as HeartOutline, ClockIcon, UserGroupIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolid } from '@heroicons/react/24/solid';
import { toggleFavorite } from '../../services/recipeservices';
import { toast } from 'react-hot-toast';

const RecipeCard = ({ recipe, onToggleFavorite }) => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const userId = user.id || user._id;

  const initialFavorite = Array.isArray(recipe.favorites) && userId
    ? recipe.favorites.some(fav => (typeof fav === 'string' ? fav === userId : fav._id === userId))
    : false;

  const [isFav, setIsFav] = useState(initialFavorite);
  const [loadingFav, setLoadingFav] = useState(false);

  const handleFavoriteClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!token) {
      toast.error('Please sign in to save recipes');
      navigate('/login');
      return;
    }

    try {
      setLoadingFav(true);
      const res = await toggleFavorite(recipe._id);
      const nextFav = res.isFavorite !== undefined ? res.isFavorite : !isFav;
      setIsFav(nextFav);

      if (nextFav) {
        toast.success('Saved to Favorites');
      } else {
        toast.success('Removed from Favorites');
      }

      if (onToggleFavorite) {
        onToggleFavorite(recipe._id, nextFav);
      }
    } catch (err) {
      console.error('Error toggling favorite:', err);
      toast.error('Could not update favorite');
    } finally {
      setLoadingFav(false);
    }
  };

  return (
    <div className="group h-full flex flex-col relative bg-white border border-brand-200 hover:shadow-md transition-shadow duration-300">
      <div className="relative h-64 overflow-hidden">
        <Link to={`/recipes/${recipe._id}`} className="block h-full w-full">
          <div className="absolute inset-0 bg-brand-900/10 group-hover:bg-brand-900/5 transition-colors z-10"></div>
          <img 
            src={recipe.imageUrl || 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=600&auto=format&fit=crop'} 
            alt={recipe.title} 
            className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
          />
        </Link>

        {/* Favorite Button (outside Link) */}
        <div className="absolute top-4 right-4 z-20">
          <button 
            type="button"
            disabled={loadingFav}
            onClick={handleFavoriteClick}
            aria-label="Save to favorites"
            className={`p-2.5 rounded-full transition-all shadow-md group/btn ${
              isFav 
                ? 'bg-red-50 text-red-600 hover:bg-red-100' 
                : 'bg-white text-brand-400 hover:text-red-500 hover:bg-brand-50'
            }`}
          >
            {isFav ? (
              <HeartSolid className="h-5 w-5 text-red-500 group-hover/btn:scale-110 transition-transform" />
            ) : (
              <HeartOutline className="h-5 w-5 group-hover/btn:scale-110 transition-transform" />
            )}
          </button>
        </div>
      </div>
      
      <div className="p-6 flex flex-col flex-1">
        <div className="flex-1">
          <Link to={`/recipes/${recipe._id}`}>
            <h3 className="font-display italic text-2xl text-brand-900 mb-3 group-hover:text-primary transition-colors line-clamp-2">
              {recipe.title}
            </h3>
          </Link>
          
          <div className="flex items-center gap-6 font-medium text-brand-500 mb-6 uppercase tracking-wider text-xs">
            <div className="flex items-center gap-2">
              <ClockIcon className="h-4 w-4 text-brand-400" />
              <span>{(recipe.prepTime || 0) + (recipe.cookTime || 0)} mins</span>
            </div>
            <div className="flex items-center gap-2">
              <UserGroupIcon className="h-4 w-4 text-brand-400" />
              <span>{recipe.servings || 1} serv</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center justify-between pt-5 border-t border-brand-200">
          <div className="flex items-center">
            <div className="h-8 w-8 rounded-full bg-brand-100 flex items-center justify-center mr-3 overflow-hidden">
              <img 
                src={recipe.author?.avatar || `https://ui-avatars.com/api/?name=${recipe.author?.username || 'Chef'}&background=c5b497&color=fff`} 
                alt={recipe.author?.username} 
                className="h-full w-full object-cover grayscale-[30%]"
              />
            </div>
            <span className="text-sm font-medium text-brand-600 uppercase tracking-widest text-[10px]">
              {recipe.author?.username || 'Artisan Chef'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecipeCard;