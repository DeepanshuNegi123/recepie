import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaLeaf, FaShoppingBag, FaArrowLeft, FaTrash, FaPlus, FaMinus, FaTimes, FaSpinner, FaMapMarkerAlt, FaPhoneAlt, FaRegStickyNote } from 'react-icons/fa';
import { fetchProducts, seedProducts } from '../../services/productservices';
import { createOrder } from '../../services/orderservices';
import { toast } from 'react-hot-toast';

const OrganicwillShop = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filtering states
  const [selectedCategory, setSelectedCategory] = useState('All Products');
  const [selectedVendor, setSelectedVendor] = useState('All');

  // Cart state (loaded from localStorage)
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('organicwill_cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });
  
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  // Delivery details form
  const [deliveryDetails, setDeliveryDetails] = useState({
    address: '',
    phone: '',
    notes: ''
  });
  const [submittingOrder, setSubmittingOrder] = useState(false);

  // Save cart to localStorage when changed
  useEffect(() => {
    localStorage.setItem('organicwill_cart', JSON.stringify(cart));
  }, [cart]);

  // Load products
  const loadProducts = async (categoryFilter = '') => {
    try {
      setLoading(true);
      setError('');
      let data = await fetchProducts(categoryFilter);
      
      // Auto-seed if database is empty
      if (data.length === 0) {
        console.log('Database empty. Seeding initial products...');
        await seedProducts();
        data = await fetchProducts(categoryFilter);
      }
      
      setProducts(data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch marketplace catalog.');
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts(selectedCategory);
  }, [selectedCategory]);

  // Cart operations
  const addToCart = (product) => {
    const existing = cart.find(item => item.product._id === product._id);
    if (existing) {
      if (existing.quantity >= product.stock) {
        toast.error(`Only ${product.stock} items available in stock`);
        return;
      }
      setCart(cart.map(item => 
        item.product._id === product._id 
          ? { ...item, quantity: item.quantity + 1 } 
          : item
      ));
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
    toast.success(`${product.name} added to cart`);
  };

  const updateQuantity = (productId, newQty, stock) => {
    if (newQty > stock) {
      toast.error(`Only ${stock} items available in stock`);
      return;
    }
    if (newQty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(cart.map(item => 
      item.product._id === productId 
        ? { ...item, quantity: newQty } 
        : item
    ));
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.product._id !== productId));
    toast.success('Item removed from cart');
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('organicwill_cart');
  };

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartSubtotal = cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);

  // Handle Checkout submission
  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (!deliveryDetails.address.trim() || !deliveryDetails.phone.trim()) {
      toast.error('Please enter delivery address and phone number');
      return;
    }

    try {
      setSubmittingOrder(true);
      
      const orderData = {
        items: cart.map(item => ({
          product: item.product._id,
          name: item.product.name,
          quantity: item.quantity,
          price: item.product.price
        })),
        deliveryDetails
      };

      await createOrder(orderData);
      
      toast.success('Order placed successfully!');
      clearCart();
      setIsCheckoutOpen(false);
      setIsCartOpen(false);
      
      // Redirect user to their profile order tab
      navigate('/profile');
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Failed to place order');
    } finally {
      setSubmittingOrder(false);
    }
  };

  const categories = ['All Products', 'Oils & Vinegars', 'Seeds & Spices', 'Pantry Essentials'];
  
  // Extract unique vendors
  const vendors = ['All', ...new Set(products.map(p => p.vendor))];

  // Filtered products for UI
  const filteredProducts = selectedVendor === 'All' 
    ? products 
    : products.filter(p => p.vendor === selectedVendor);

  return (
    <div className="min-h-screen bg-brand-50 font-sans flex flex-col relative overflow-x-hidden">
      
      {/* Absolute/Fixed Nav */}
      <nav className="absolute top-0 left-0 right-0 z-40 p-6 flex justify-between items-center bg-transparent">
        <Link to="/" className="flex items-center gap-2 text-brand-300 hover:text-white transition uppercase tracking-widest text-xs font-bold">
           <FaArrowLeft /> Back to Hub
        </Link>
        
        <div className="flex items-center gap-8">
          {/* Cart Icon Button */}
          <button 
            onClick={() => setIsCartOpen(true)} 
            className="relative bg-white/10 hover:bg-white/20 p-3 rounded-full text-white transition flex items-center justify-center border border-white/20 backdrop-blur-md"
            aria-label="Open Cart"
          >
            <FaShoppingBag className="text-lg" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-primary text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-lg border border-brand-900 animate-pulse">
                {cartCount}
              </span>
            )}
          </button>

          <div className="font-display font-bold text-2xl tracking-wide text-white flex items-center gap-2">
            <FaLeaf className="text-primary" />
            Organicwill
          </div>
        </div>
      </nav>

      {/* Top Banner */}
      <div className="bg-brand-900 text-brand-50 py-24 px-4 text-center relative overflow-hidden pt-36">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#cc4b33_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div className="max-w-4xl mx-auto relative z-10">
            <FaLeaf className="text-4xl text-primary mx-auto mb-6 animate-bounce" />
            <h1 className="font-display text-5xl md:text-7xl font-bold mb-4 italic text-brand-100">Organicwill</h1>
            <p className="text-xl text-brand-200 font-light max-w-2xl mx-auto leading-relaxed">
              Our verified trusted partner network. Shop fresh, organic, and authentic culinary ingredients directly from the makers.
            </p>
        </div>
      </div>

      {/* Main Shop Interface */}
      <div className="flex-1 max-w-6xl w-full mx-auto px-4 py-16 grid grid-cols-1 md:grid-cols-4 gap-12">
        
        {/* Sidebar Filters */}
        <div className="col-span-1">
          <div className="sticky top-28 bg-white border border-brand-200 p-6 shadow-sm">
            <h3 className="font-display italic text-2xl text-brand-900 mb-6 border-b border-brand-200 pb-2">Categories</h3>
            <ul className="space-y-3 text-brand-700 font-light mb-8">
                {categories.map(cat => (
                  <li 
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`cursor-pointer transition-all duration-200 py-1 flex justify-between items-center ${
                      selectedCategory === cat 
                        ? 'text-primary font-semibold border-l-2 border-primary pl-2' 
                        : 'hover:text-primary pl-0'
                    }`}
                  >
                    <span>{cat}</span>
                  </li>
                ))}
            </ul>

            <h3 className="font-display italic text-2xl text-brand-900 mb-6 border-b border-brand-200 pb-2 mt-8">Partners</h3>
            <ul className="space-y-3 text-brand-700 font-light">
                {vendors.map(v => (
                  <li 
                    key={v}
                    onClick={() => setSelectedVendor(v)}
                    className={`cursor-pointer transition-all duration-200 py-1 ${
                      selectedVendor === v 
                        ? 'text-primary font-semibold border-l-2 border-primary pl-2' 
                        : 'hover:text-primary pl-0'
                    }`}
                  >
                    {v === 'All' ? 'All Vendors' : v}
                  </li>
                ))}
            </ul>
          </div>
        </div>

        {/* Products Grid */}
        <div className="col-span-1 md:col-span-3">
          <div className="flex justify-between items-center mb-8 pb-4 border-b border-brand-200">
              <h2 className="text-xl uppercase tracking-widest text-brand-800 font-semibold">{selectedCategory}</h2>
              <span className="text-sm text-brand-500">{filteredProducts.length} Results</span>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 text-brand-400">
              <FaSpinner className="animate-spin text-4xl text-primary mb-4" />
              <p className="uppercase tracking-widest text-xs font-semibold">Loading Catalog...</p>
            </div>
          ) : error ? (
            <div className="text-center py-20 bg-white border border-brand-200 shadow-sm p-8">
              <p className="text-primary font-semibold text-lg mb-4">{error}</p>
              <button 
                onClick={() => loadProducts(selectedCategory)} 
                className="btn-primary px-8 py-3"
              >
                Retry
              </button>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-20 bg-white border border-brand-200 p-8 shadow-sm">
              <p className="text-brand-500 font-light italic mb-2">No products found in this category.</p>
              <p className="text-sm text-brand-400">Please try checking other categories.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredProducts.map(item => (
                <div key={item._id} className="group bg-white border border-brand-200 flex flex-col hover:border-brand-400 hover:shadow-md transition duration-300">
                  {/* Image with Tag */}
                  <div className="aspect-square bg-brand-50 overflow-hidden relative border-b border-brand-100">
                    {item.tag && (
                      <span className="absolute top-4 left-4 bg-primary text-white text-[10px] uppercase tracking-widest px-3 py-1 font-bold shadow-md z-10">
                        {item.tag}
                      </span>
                    )}
                    
                    {item.image ? (
                      <img 
                        src={item.image} 
                        alt={item.name} 
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500 grayscale-[10%] group-hover:grayscale-0"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <FaShoppingBag className="text-4xl text-brand-200 group-hover:text-primary transition duration-500" />
                      </div>
                    )}
                    
                    {/* Hover Overlay info */}
                    <div className="absolute inset-0 bg-brand-900/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-6 text-center">
                      <p className="text-white font-light text-sm line-clamp-4">{item.description || 'Artisan item carefully sourced from local vendors.'}</p>
                    </div>
                  </div>
                  
                  {/* Info */}
                  <div className="p-6 flex flex-col flex-1">
                    <h3 className="font-bold text-brand-900 text-lg mb-1 leading-snug group-hover:text-primary transition-colors">{item.name}</h3>
                    <p className="text-xs text-brand-500 uppercase tracking-wider mb-4">By {item.vendor}</p>
                    
                    {item.stock <= 5 && item.stock > 0 && (
                      <span className="text-xs font-semibold text-primary mb-2">Only {item.stock} left in stock!</span>
                    )}
                    {item.stock === 0 && (
                      <span className="text-xs font-semibold text-brand-400 mb-2">Out of stock</span>
                    )}

                    <div className="mt-auto flex justify-between items-center pt-2">
                      <span className="font-display text-2xl font-bold text-brand-900">${item.price.toFixed(2)}</span>
                      <button 
                        onClick={() => addToCart(item)}
                        disabled={item.stock === 0}
                        className="text-xs uppercase tracking-widest border border-brand-300 px-4 py-2 font-semibold hover:bg-brand-900 hover:text-white transition disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-brand-900 disabled:cursor-not-allowed"
                      >
                        {item.stock === 0 ? 'Out' : 'Add'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* -------------------- CART DRAWER -------------------- */}
      <div className={`fixed inset-0 z-50 transition-all duration-300 ${isCartOpen ? 'visible opacity-100' : 'invisible opacity-0'}`}>
        {/* Backdrop */}
        <div 
          onClick={() => setIsCartOpen(false)} 
          className="absolute inset-0 bg-brand-900/60 backdrop-blur-sm transition-opacity duration-300"
        />
        
        {/* Sliding Panel */}
        <div className={`absolute right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl flex flex-col transition-transform duration-300 transform ${
          isCartOpen ? 'translate-x-0' : 'translate-x-full'
        }`}>
          {/* Header */}
          <div className="bg-brand-50 p-6 border-b border-brand-200 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <FaShoppingBag className="text-primary text-xl" />
              <h2 className="font-display italic text-2xl text-brand-900">Your Basket</h2>
              <span className="bg-brand-200 text-brand-800 text-xs px-2 py-1 rounded-full font-bold">{cartCount}</span>
            </div>
            <button 
              onClick={() => setIsCartOpen(false)} 
              className="text-brand-500 hover:text-primary transition p-2"
              aria-label="Close cart"
            >
              <FaTimes className="text-xl" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center text-brand-400">
                <FaShoppingBag className="text-5xl text-brand-200 mb-4" />
                <p className="font-display italic text-xl mb-1">Your basket is empty</p>
                <p className="text-xs uppercase tracking-widest">Add artisan products to begin.</p>
              </div>
            ) : (
              cart.map(item => (
                <div key={item.product._id} className="flex gap-4 border-b border-brand-100 pb-4">
                  {/* Product thumbnail */}
                  <div className="w-16 h-16 bg-brand-50 border border-brand-100 overflow-hidden shrink-0">
                    <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" />
                  </div>
                  {/* Product Details */}
                  <div className="flex-1 flex flex-col">
                    <div className="flex justify-between">
                      <h4 className="font-bold text-brand-900 text-sm leading-tight line-clamp-2">{item.product.name}</h4>
                      <span className="font-display text-sm font-semibold text-brand-900 ml-2">${(item.product.price * item.quantity).toFixed(2)}</span>
                    </div>
                    <p className="text-[11px] text-brand-500 mb-2">By {item.product.vendor}</p>
                    
                    {/* Controls */}
                    <div className="flex justify-between items-center mt-auto">
                      <div className="flex items-center border border-brand-200 rounded-none bg-brand-50">
                        <button 
                          onClick={() => updateQuantity(item.product._id, item.quantity - 1, item.product.stock)} 
                          className="px-2 py-1 text-xs text-brand-600 hover:bg-brand-200 transition"
                          aria-label="Decrease quantity"
                        >
                          <FaMinus size={10} />
                        </button>
                        <span className="px-3 text-xs font-semibold text-brand-900">{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantity(item.product._id, item.quantity + 1, item.product.stock)} 
                          className="px-2 py-1 text-xs text-brand-600 hover:bg-brand-200 transition"
                          aria-label="Increase quantity"
                        >
                          <FaPlus size={10} />
                        </button>
                      </div>
                      
                      <button 
                        onClick={() => removeFromCart(item.product._id)} 
                        className="text-brand-400 hover:text-primary transition p-1"
                        aria-label="Remove item"
                      >
                        <FaTrash size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Summary & Checkout Trigger */}
          {cart.length > 0 && (
            <div className="border-t border-brand-200 p-6 bg-brand-50 space-y-4">
              <div className="flex justify-between items-baseline">
                <span className="text-sm text-brand-600 uppercase tracking-widest font-semibold">Subtotal</span>
                <span className="font-display text-3xl font-bold text-brand-900">${cartSubtotal.toFixed(2)}</span>
              </div>
              <p className="text-[11px] text-brand-500 italic">Shipping and local taxes calculated at checkout.</p>
              
              <button 
                onClick={() => setIsCheckoutOpen(true)}
                className="w-full bg-brand-900 text-white font-semibold py-4 uppercase tracking-widest text-xs hover:bg-primary transition shadow-md flex items-center justify-center gap-2"
              >
                Proceed to Checkout
              </button>
              
              <button 
                onClick={clearCart}
                className="w-full border border-brand-300 text-brand-700 py-2 uppercase tracking-widest text-[10px] hover:bg-brand-200 transition"
              >
                Clear Cart
              </button>
            </div>
          )}
        </div>
      </div>

      {/* -------------------- CHECKOUT MODAL -------------------- */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            onClick={() => setIsCheckoutOpen(false)}
            className="absolute inset-0 bg-brand-900/60 backdrop-blur-sm transition-opacity"
          />
          
          {/* Modal Content */}
          <div className="bg-white border border-brand-200 p-8 max-w-lg w-full relative z-10 shadow-2xl rounded-none">
            <button 
              onClick={() => setIsCheckoutOpen(false)} 
              className="absolute top-4 right-4 text-brand-400 hover:text-primary transition"
              aria-label="Close modal"
            >
              <FaTimes className="text-xl" />
            </button>
            
            <div className="flex items-center gap-2 mb-6">
              <FaLeaf className="text-primary text-2xl" />
              <h2 className="font-display italic text-3xl text-brand-900">Secure Checkout</h2>
            </div>
            
            <form onSubmit={handleCheckoutSubmit} className="space-y-6">
              
              {/* Order Summary Recap */}
              <div className="bg-brand-50 p-4 border border-brand-200">
                <h4 className="font-semibold text-brand-900 text-xs uppercase tracking-widest mb-2">Order Summary</h4>
                <div className="max-h-24 overflow-y-auto space-y-1 pr-2">
                  {cart.map(item => (
                    <div key={item.product._id} className="flex justify-between text-sm text-brand-700">
                      <span>{item.product.name} (x{item.quantity})</span>
                      <span>${(item.product.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-brand-200 mt-2 pt-2 flex justify-between font-bold text-brand-900 text-base">
                  <span>Grand Total</span>
                  <span>${cartSubtotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Delivery Details */}
              <div className="space-y-4">
                <div className="border-b border-brand-200 group">
                  <label className="text-[11px] font-semibold uppercase tracking-widest text-brand-600 block mb-1">
                    <FaMapMarkerAlt className="inline mr-1" /> Delivery Address *
                  </label>
                  <input 
                    type="text" 
                    required
                    value={deliveryDetails.address}
                    onChange={(e) => setDeliveryDetails({ ...deliveryDetails, address: e.target.value })}
                    placeholder="Street, City, State, ZIP code" 
                    className="w-full bg-transparent outline-none py-2 text-brand-900 placeholder-brand-300 font-light"
                  />
                </div>

                <div className="border-b border-brand-200 group">
                  <label className="text-[11px] font-semibold uppercase tracking-widest text-brand-600 block mb-1">
                    <FaPhoneAlt className="inline mr-1" /> Contact Phone *
                  </label>
                  <input 
                    type="tel" 
                    required
                    value={deliveryDetails.phone}
                    onChange={(e) => setDeliveryDetails({ ...deliveryDetails, phone: e.target.value })}
                    placeholder="+1 (555) 000-0000" 
                    className="w-full bg-transparent outline-none py-2 text-brand-900 placeholder-brand-300 font-light"
                  />
                </div>

                <div className="border-b border-brand-200 group">
                  <label className="text-[11px] font-semibold uppercase tracking-widest text-brand-600 block mb-1">
                    <FaRegStickyNote className="inline mr-1" /> Order Notes
                  </label>
                  <textarea 
                    rows="2" 
                    value={deliveryDetails.notes}
                    onChange={(e) => setDeliveryDetails({ ...deliveryDetails, notes: e.target.value })}
                    placeholder="Instructions for the courier (optional)" 
                    className="w-full bg-transparent outline-none py-2 text-brand-900 placeholder-brand-300 font-light resize-none"
                  />
                </div>
              </div>

              <div className="bg-secondary/10 p-4 border border-secondary/20 text-xs text-secondary leading-relaxed">
                ℹ️ This order will be processed as **Cash on Delivery**. Our local courier will verify your address and coordinate delivery.
              </div>

              <button 
                type="submit" 
                disabled={submittingOrder}
                className="w-full bg-brand-900 text-white font-semibold py-4 uppercase tracking-widest text-xs hover:bg-primary transition shadow-md flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submittingOrder ? (
                  <>
                    <FaSpinner className="animate-spin text-sm" /> Processing Order...
                  </>
                ) : (
                  'Place Order'
                )}
              </button>
              
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default OrganicwillShop;
