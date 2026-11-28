import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { fetchRecipe, toggleFavorite, deleteRecipe } from '../../services/recipeservices';
import { BackButton } from '../../components/UI/back';
import { commentservice, fcomments } from '../../services/commentservices';
import { 
  HeartIcon as HeartOutline, 
  ClockIcon, 
  UserGroupIcon, 
  FireIcon,
  PencilSquareIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolid } from '@heroicons/react/24/solid';
import { toast } from 'react-hot-toast';

const RecipePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [comments, setComments] = useState([]);
  const [isFav, setIsFav] = useState(false);
  const [favLoading, setFavLoading] = useState(false);
  const [commentSubmitting, setCommentSubmitting] = useState(false);

  const token = localStorage.getItem('token');
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  const currentUserId = currentUser.id || currentUser._id;

  const isAuthor = recipe && (
    (recipe.author?._id && recipe.author._id === currentUserId) ||
    (recipe.author === currentUserId)
  );

  useEffect(() => {
    const loadRecipe = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchRecipe(id);
        setRecipe(data);

        if (Array.isArray(data.favorites) && currentUserId) {
          const favorited = data.favorites.some(fav => 
            (typeof fav === 'string' ? fav === currentUserId : fav._id === currentUserId)
          );
          setIsFav(favorited);
        }
      } catch (err) {
        console.error('Error fetching recipe:', err);
        setError(err.message || 'Recipe not found');
      } finally {
        setLoading(false);
      }
    };

    const loadComments = async () => {
      try {
        const result = await fcomments({ recipeId: id });
        if (result.success) {
          setComments(result.comments || []);
        }
      } catch (err) {
        console.error('Error loading comments:', err);
      }
    };

    loadRecipe();
    loadComments();
  }, [id, currentUserId]);

  const handleToggleFav = async () => {
    if (!token) {
      toast.error('Please log in to save favorites');
      navigate('/login');
      return;
    }

    try {
      setFavLoading(true);
      const res = await toggleFavorite(id);
      const nextState = res.isFavorite !== undefined ? res.isFavorite : !isFav;
      setIsFav(nextState);
      if (nextState) {
        toast.success('Saved to Favorites');
      } else {
        toast.success('Removed from Favorites');
      }
    } catch (err) {
      console.error('Favorite error:', err);
      toast.error('Could not toggle favorite');
    } finally {
      setFavLoading(false);
    }
  };

  const handleDeleteRecipe = async () => {
    if (!window.confirm('Are you sure you want to delete this recipe? This cannot be undone.')) {
      return;
    }

    try {
      await deleteRecipe(id);
      toast.success('Recipe deleted successfully');
      navigate('/mykitchen');
    } catch (err) {
      console.error('Delete error:', err);
      toast.error('Failed to delete recipe');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!token) {
      toast.error('Please log in to add a note');
      navigate('/login');
      return;
    }

    const form = e.target;
    const formData = new FormData(form);
    const text = (formData.get('comment') || '').trim();

    if (!text) {
      toast.error('Please enter a note before publishing');
      return;
    }

    try {
      setCommentSubmitting(true);
      const back = await commentservice({ recipeId: id, text });

      if (!back || back.success === false) {
        toast.error(back.error || 'Failed to add note');
        return;
      }

      toast.success('Note published!');
      form.reset();

      const result = await fcomments({ recipeId: id });
      if (result.success) {
        setComments(result.comments || []);
      }
    } catch (error) {
      console.error('Error submitting comment:', error);
      toast.error('Something went wrong. Please try again.');
    } finally {
      setCommentSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-50 pt-20">
        <div className="text-center animate-pulse">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-2 border-brand-800 border-t-transparent"></div>
          <p className="mt-6 font-medium text-brand-600 tracking-widest uppercase text-xs">Simmering...</p>
        </div>
      </div>
    );
  }

  if (error || !recipe) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-brand-50 pt-20 text-center">
        <h2 className="text-3xl font-display italic text-brand-900 mb-4">Recipe Not Found</h2>
        <p className="text-brand-600 mb-8 max-w-md">{error || 'This recipe may have been removed.'}</p>
        <Link to="/home" className="btn-primary">Back to Feed</Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-in pb-24 bg-brand-50 min-h-screen pt-24">
      <div className="max-w-6xl mx-auto px-4 flex justify-between items-center">
        <BackButton text="Back" />

        {/* Author Action Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleToggleFav}
            disabled={favLoading}
            className={`flex items-center gap-2 px-4 py-2 border text-xs uppercase tracking-widest font-semibold transition ${
              isFav 
                ? 'bg-red-50 border-red-200 text-red-600 hover:bg-red-100' 
                : 'bg-white border-brand-200 text-brand-700 hover:border-brand-400'
            }`}
          >
            {isFav ? (
              <HeartSolid className="w-4 h-4 text-red-500" />
            ) : (
              <HeartOutline className="w-4 h-4 text-brand-600" />
            )}
            <span>{isFav ? 'Favorited' : 'Favorite'}</span>
          </button>

          {isAuthor && (
            <>
              <Link
                to={`/recipes/${recipe._id}/edit`}
                className="flex items-center gap-1.5 px-4 py-2 bg-white border border-brand-200 text-xs uppercase tracking-widest font-semibold text-brand-800 hover:border-brand-400 transition"
              >
                <PencilSquareIcon className="w-4 h-4" />
                <span>Edit</span>
              </Link>
              <button
                onClick={handleDeleteRecipe}
                className="flex items-center gap-1.5 px-3 py-2 bg-white border border-red-200 text-xs uppercase tracking-widest font-semibold text-red-700 hover:bg-red-50 transition"
                title="Delete recipe"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 mt-8">
        {/* Hero Section */}
        <div className="relative mb-16 bg-black h-[550px] border border-brand-200 overflow-hidden">
          <img
            src={recipe.imageUrl || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1200"}
            alt={recipe.title}
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent flex flex-col justify-end p-8 md:p-14">
            <h1 className="text-4xl md:text-6xl font-display italic text-brand-50 mb-6 leading-tight max-w-4xl">
              {recipe.title}
            </h1>
            <div className="flex flex-wrap items-center gap-6 text-brand-100 uppercase tracking-widest text-xs font-semibold">
              <div className="flex items-center gap-3">
                <img 
                  src={recipe.author?.avatar || `https://ui-avatars.com/api/?name=${recipe.author?.username || 'C'}&background=c5b497&color=fff`} 
                  className="w-9 h-9 rounded-full border border-brand-300 object-cover" 
                  alt="author"
                />
                <span>By {recipe.author?.username || "Artisan Chef"}</span>
              </div>
              <div className="flex items-center gap-2">
                <FireIcon className="w-4 h-4 text-brand-300" />
                <span>Level: {recipe.difficulty || 'Easy'}</span>
              </div>
              <div className="flex items-center gap-2">
                <ClockIcon className="w-4 h-4 text-brand-300" />
                <span>Total: {(recipe.prepTime || 0) + (recipe.cookTime || 0)} mins</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2">
            {recipe.description && (
              <div className="mb-12 bg-white border border-brand-200 p-8 shadow-sm">
                <p className="text-brand-800 text-lg font-light leading-relaxed italic">
                  "{recipe.description}"
                </p>
              </div>
            )}

            {/* Ingredients */}
            <div className="mb-12 bg-white border border-brand-200 p-8 md:p-12 shadow-sm">
              <h2 className="text-3xl font-display italic text-brand-900 mb-8 border-b border-brand-200 pb-4">
                Ingredients
              </h2>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-10">
                {recipe.ingredients?.map((ingredient, index) => (
                  <li key={index} className="flex items-start py-2 border-b border-brand-100 last:border-0">
                    <span className="h-1.5 w-1.5 bg-brand-400 rounded-full mr-3 mt-2.5 shrink-0"></span>
                    <span className="text-brand-800 font-light text-base tracking-wide leading-relaxed">
                      {ingredient.amount && <span className="font-semibold text-brand-900">{ingredient.amount} </span>}
                      {ingredient.unit && <span className="text-brand-600 mr-2">{ingredient.unit} </span>}
                      {ingredient.name}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Instructions */}
            <div className="bg-white border border-brand-200 p-8 md:p-12 shadow-sm">
              <h2 className="text-3xl font-display italic text-brand-900 mb-8 border-b border-brand-200 pb-4">
                Directions
              </h2>
              <ol className="space-y-8">
                {recipe.steps?.map((step, index) => (
                  <li key={index} className="flex flex-col gap-2 group">
                    <span className="text-brand-400 font-bold font-display uppercase tracking-widest text-xs">
                      Step {index + 1}
                    </span>
                    <p className="text-brand-900 text-lg font-light leading-relaxed">{step}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Right Column - Overview Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-brand-200 p-8 sticky top-28 shadow-sm">
              <h3 className="font-display italic text-2xl text-brand-900 mb-6 border-b border-brand-200 pb-3">Overview</h3>
              
              <div className="space-y-6 uppercase tracking-widest text-xs font-semibold text-brand-700">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2"><ClockIcon className="w-4 h-4"/> Prep</span>
                  <span className="text-brand-900">{recipe.prepTime || 0} mins</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2"><FireIcon className="w-4 h-4"/> Cook</span>
                  <span className="text-brand-900">{recipe.cookTime || 0} mins</span>
                </div>
                <div className="flex items-center justify-between border-b border-brand-200 pb-6">
                  <span className="flex items-center gap-2"><UserGroupIcon className="w-4 h-4"/> Yield</span>
                  <span className="text-brand-900">{recipe.servings || 1} servings</span>
                </div>
                
                {recipe.tags && recipe.tags.length > 0 && (
                  <div className="pt-2">
                    <p className="mb-3 text-brand-500">Tags</p>
                    <div className="flex flex-wrap gap-2">
                      {recipe.tags.map((tag, index) => (
                        <span key={index} className="border border-brand-300 text-brand-600 px-3 py-1 text-[11px]">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Comments Section */}
        <div className="max-w-4xl mx-auto px-0 mt-20">
          <div className="bg-white border border-brand-200 shadow-sm overflow-hidden">
            <div className="bg-brand-50 px-8 py-6 border-b border-brand-200 flex items-center justify-between">
              <h2 className="text-2xl font-display italic text-brand-900">
                Community Notes
              </h2>
              <span className="text-brand-600 uppercase tracking-widest text-xs font-semibold">
                {comments.length} {comments.length === 1 ? 'Note' : 'Notes'}
              </span>
            </div>

            {/* Add Comment Form */}
            <div className="p-8">
              <form className="flex flex-col gap-4" onSubmit={handleAddComment}>
                <textarea
                  name="comment"
                  rows="3"
                  className="w-full bg-brand-50 border border-brand-200 p-4 focus:border-brand-500 focus:ring-0 transition-colors resize-none text-brand-900 placeholder-brand-400 text-base font-light shadow-inner"
                  placeholder={token ? "Share your experience or tips with this recipe..." : "Please log in to publish a community note"}
                  disabled={!token || commentSubmitting}
                />
                <div className="flex justify-end">
                  <button 
                    type="submit" 
                    disabled={!token || commentSubmitting}
                    className="btn-primary text-xs uppercase tracking-widest px-8 py-3 disabled:opacity-50"
                  >
                    {commentSubmitting ? 'Publishing...' : 'Publish Note'}
                  </button>
                </div>
              </form>
            </div>

            {/* Comments List */}
            <div className="p-8 border-t border-brand-100 bg-white">
              {comments.length === 0 ? (
                <div className="text-base text-brand-500 font-light text-center py-8 italic">
                  No notes have been added yet. Be the first to share.
                </div>
              ) : (
                <div className="space-y-8">
                  {comments.map((comment) => (
                    <div key={comment._id} className="border-b border-brand-100 pb-8 last:border-0 last:pb-0">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-brand-200 rounded-full flex items-center justify-center text-brand-800 font-display italic font-bold text-sm">
                            {(comment.userId?.username || 'A')[0].toUpperCase()}
                          </div>
                          <div className="uppercase tracking-widest text-xs font-semibold text-brand-900">
                            {comment.userId?.username || 'Anonymous'}
                          </div>
                        </div>
                        <div className="uppercase tracking-widest text-[10px] text-brand-400">
                          {new Date(comment.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <p className="text-base text-brand-800 font-light leading-relaxed pl-12">
                        {comment.text}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecipePage;