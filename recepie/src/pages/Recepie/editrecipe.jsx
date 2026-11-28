import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import IngredientInput from '../../components/Recipe/ingredientinput';
import StepInput from '../../components/Recipe/setupinput';
import { fetchRecipe, updateRecipe } from '../../services/recipeservices';
import { uploadImage } from '../../services/imageservice';
import { BackButton } from '../../components/UI/back';
import { toast } from 'react-hot-toast';

const EditRecipe = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    image: null,
    imageUrl: '',
    ingredients: [{ name: '', amount: '', unit: '' }],
    steps: [''],
    prepTime: 0,
    cookTime: 0,
    servings: 1,
    difficulty: 'Easy',
    tags: ''
  });
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const loadRecipe = async () => {
      try {
        setLoading(true);
        const recipe = await fetchRecipe(id);
        setFormData({
          title: recipe.title || '',
          description: recipe.description || '',
          imageUrl: recipe.imageUrl || '',
          image: null,
          ingredients: recipe.ingredients?.length ? recipe.ingredients : [{ name: '', amount: '', unit: '' }],
          steps: recipe.steps?.length ? recipe.steps : [''],
          prepTime: recipe.prepTime || 0,
          cookTime: recipe.cookTime || 0,
          servings: recipe.servings || 1,
          difficulty: recipe.difficulty || 'Easy',
          tags: recipe.tags?.join(', ') || ''
        });
      } catch (err) {
        console.error('Failed to load recipe:', err);
        toast.error('Failed to load recipe for editing');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadRecipe();
    }
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFormData(prev => ({ ...prev, image: e.target.files[0] }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      let imageUrl = formData.imageUrl;
      if (formData.image) {
        toast.loading('Uploading new image...', { id: 'img-upload' });
        const imageData = await uploadImage(formData.image);
        imageUrl = imageData.url;
        toast.dismiss('img-upload');
      }

      const recipeData = {
        ...formData,
        imageUrl,
        ingredients: formData.ingredients.filter(ing => ing.name && ing.name.trim() !== ''),
        steps: formData.steps.filter(step => step && step.trim() !== ''),
        tags: formData.tags ? formData.tags.split(',').map(t => t.trim()).filter(Boolean) : []
      };

      await updateRecipe(id, recipeData);
      toast.success('Recipe updated successfully!');
      navigate(`/recipes/${id}`);
    } catch (err) {
      console.error('Failed to update recipe:', err);
      toast.error(err.message || 'Failed to update recipe');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-50 pt-20">
        <div className="text-center animate-pulse">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-2 border-brand-800 border-t-transparent"></div>
          <p className="mt-6 font-medium text-brand-600 tracking-widest uppercase text-xs">Loading recipe details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full pb-24 pt-24 bg-brand-50 min-h-screen">
      <div className="max-w-4xl mx-auto px-4">
        <BackButton text="Back" />
      </div>
      
      <div className="max-w-4xl mx-auto px-4 mt-8">
        <div className="mb-14 animate-fade-in text-center border-b border-brand-200 pb-10">
          <h1 className="text-5xl font-display italic text-brand-900 mb-4">
            Edit Recipe
          </h1>
          <p className="text-brand-600 font-light tracking-wide uppercase text-xs">
            Refine your culinary creation.
          </p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-10">
          {/* Title and Image Section */}
          <div className="bg-white border border-brand-200 p-8 md:p-12 shadow-sm animate-slide-up">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label className="block font-display text-brand-900 italic font-bold mb-3 text-2xl">
                  Title*
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full text-lg font-light border-b-2 border-brand-200 focus:border-brand-600 border-t-0 border-l-0 border-r-0 bg-transparent px-0 py-2 outline-none"
                  required
                  placeholder="e.g., Rustic Tuscan Soup"
                />
              </div>
              
              <div>
                <label className="block font-display text-brand-900 italic font-bold mb-3 text-2xl">
                  Photography
                </label>
                {formData.imageUrl && !formData.image && (
                  <div className="mb-3 flex items-center gap-3">
                    <img 
                      src={formData.imageUrl} 
                      alt="Current" 
                      className="h-16 w-16 object-cover border border-brand-200 shadow-sm"
                    />
                    <span className="text-xs text-brand-500 uppercase tracking-widest">Current Image</span>
                  </div>
                )}
                <input 
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full px-0 py-2 bg-transparent text-brand-600 text-sm focus:outline-none file:mr-4 file:py-2 file:px-4 file:rounded-none file:border file:border-brand-300 file:bg-brand-50 file:font-semibold file:uppercase file:text-xs file:tracking-widest file:text-brand-800 file:cursor-pointer hover:file:bg-brand-100"
                />
              </div>
            </div>
          </div>
          
          {/* Description Section */}
          <div className="bg-white border border-brand-200 p-8 md:p-12 shadow-sm animate-slide-up">
            <label className="block font-display text-brand-900 italic font-bold mb-3 text-2xl">
              The Story & Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="3"
              className="w-full bg-brand-50 border border-brand-200 p-4 focus:border-brand-500 focus:ring-0 transition-colors resize-none text-brand-900 placeholder-brand-400 text-base font-light shadow-inner"
              placeholder="What makes this dish special? Where did the inspiration come from?"
            />
          </div>
          
          {/* Ingredients */}
          <div className="bg-white border border-brand-200 p-8 md:p-12 shadow-sm animate-slide-up">
            <label className="block font-display text-brand-900 italic font-bold mb-4 text-2xl">
              Ingredients
            </label>
            <IngredientInput 
              ingredients={formData.ingredients} 
              setFormData={setFormData} 
            />
          </div>
          
          {/* Steps */}
          <div className="bg-white border border-brand-200 p-8 md:p-12 shadow-sm animate-slide-up">
            <label className="block font-display text-brand-900 italic font-bold mb-4 text-2xl">
              Preparation Steps
            </label>
            <StepInput 
              steps={formData.steps} 
              setFormData={setFormData} 
            />
          </div>
          
          {/* Recipe Metadata */}
          <div className="bg-white border border-brand-200 p-8 md:p-12 shadow-sm animate-slide-up">
            <h3 className="font-display text-brand-900 italic font-bold mb-8 text-2xl">
              Details & Timing
            </h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
              <div>
                <label className="block text-brand-600 font-semibold uppercase tracking-widest text-[11px] mb-2">Prep Time (mins)</label>
                <input
                  type="number"
                  name="prepTime"
                  min="0"
                  value={formData.prepTime}
                  onChange={handleChange}
                  className="w-full border border-brand-200 p-3 bg-brand-50 text-brand-900 text-base font-light"
                />
              </div>
              
              <div>
                <label className="block text-brand-600 font-semibold uppercase tracking-widest text-[11px] mb-2">Cook Time (mins)</label>
                <input
                  type="number"
                  name="cookTime"
                  min="0"
                  value={formData.cookTime}
                  onChange={handleChange}
                  className="w-full border border-brand-200 p-3 bg-brand-50 text-brand-900 text-base font-light"
                />
              </div>
              
              <div>
                <label className="block text-brand-600 font-semibold uppercase tracking-widest text-[11px] mb-2">Servings</label>
                <input
                  type="number"
                  name="servings"
                  min="1"
                  value={formData.servings}
                  onChange={handleChange}
                  className="w-full border border-brand-200 p-3 bg-brand-50 text-brand-900 text-base font-light"
                />
              </div>
              
              <div>
                <label className="block text-brand-600 font-semibold uppercase tracking-widest text-[11px] mb-2">Difficulty</label>
                <select
                  name="difficulty"
                  value={formData.difficulty}
                  onChange={handleChange}
                  className="w-full border border-brand-200 p-3 bg-brand-50 text-brand-900 text-base font-light"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>
            
            <div>
              <label className="block text-brand-600 font-semibold uppercase tracking-widest text-[11px] mb-2">Tags (comma separated)</label>
              <input
                type="text"
                name="tags"
                value={formData.tags}
                onChange={handleChange}
                placeholder="e.g., Italian, Pasta, Quick Dinner, Vegetarian"
                className="w-full border border-brand-200 p-3 bg-brand-50 text-brand-900 text-base font-light"
              />
            </div>
          </div>
          
          <div className="flex justify-end gap-4 pt-6">
            <button
              type="button"
              onClick={() => navigate(`/recipes/${id}`)}
              className="px-8 py-3 border border-brand-300 text-brand-800 text-xs uppercase tracking-widest font-semibold hover:bg-brand-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary text-xs uppercase tracking-widest px-10 py-3 disabled:opacity-50"
            >
              {isSubmitting ? 'Saving Changes...' : 'Save Recipe'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditRecipe;