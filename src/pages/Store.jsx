import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, X, Star, ShoppingCart, BookOpen, Sliders, CheckCircle, ArrowRight } from 'lucide-react';
import bookService from '../services/bookService';
import { useCart } from '../context/CartContext';
import './Store.css';

const CATEGORIES = ['All', 'Fiction', 'Non-Fiction', 'Science', 'Technology', 'History', 'Biography', 'Mystery', 'Fantasy', 'Other'];

const COVER_GRADIENTS = [
  'linear-gradient(135deg, #6c63ff, #4ecdc4)',
  'linear-gradient(135deg, #ff6584, #ff9f43)',
  'linear-gradient(135deg, #4ecdc4, #45b7d1)',
  'linear-gradient(135deg, #f7971e, #ffd200)',
  'linear-gradient(135deg, #a18cd1, #fbc2eb)',
  'linear-gradient(135deg, #43cea2, #185a9d)',
  'linear-gradient(135deg, #f953c6, #b91d73)',
  'linear-gradient(135deg, #00b4d8, #0077b6)',
];

const getCoverGradient = (id) => COVER_GRADIENTS[(id || 1) % COVER_GRADIENTS.length];

const Store = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState('default');
  const { addToCart } = useCart();

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (category !== 'All') params.category = category;
      const res = await bookService.getAllBooks(params);
      const data = Array.isArray(res.data) ? res.data : [];
      setBooks(data);
    } catch (err) {
      console.error('Failed to load books:', err.response?.data || err.message);
      setBooks([]);
    } finally {
      setLoading(false);
    }
  }, [search, category]);

  useEffect(() => {
    const t = setTimeout(fetchBooks, 350);
    return () => clearTimeout(t);
  }, [fetchBooks]);

  const featuredBooks = books.slice(0, 3);

  const sorted = [...books].sort((a, b) => {
    if (sortBy === 'price-asc') return (a.price || 0) - (b.price || 0);
    if (sortBy === 'price-desc') return (b.price || 0) - (a.price || 0);
    if (sortBy === 'title') return a.title.localeCompare(b.title);
    return 0;
  });

  return (
    <div className="store-page">
      {/* Featured Catalog Hero */}
      <div className="catalog-hero animate-fade-in">
        <div className="hero-overlay" />
        <div className="hero-content-catalog">
           <div className="hero-label">PREMIUM COLLECTION</div>
           <h1 className="hero-main-title">Discover Our <span className="text-gradient">Book Catalog</span></h1>
           <p className="hero-sub">Explore thousands of titles from world-renowned authors. Quality reads, delivered to your doorstep.</p>
           
           <div className="catalog-search-bar">
             <Search className="search-icon-catalog" size={20} />
             <input 
               type="text" 
               placeholder="Search by title, author, or ISBN..." 
               value={search}
               onChange={(e) => setSearch(e.target.value)}
             />
             {search && <button onClick={() => setSearch('')} className="clear-search"><X size={16} /></button>}
           </div>
        </div>
      </div>

      {/* Featured Books Slider Section */}
      {featuredBooks.length > 0 && category === 'All' && !search && (
        <section className="featured-section animate-slide-up">
          <div className="section-header">
            <h2 className="section-title">Editor's Picks</h2>
            <Link to="/store" className="view-all-link">View All <ArrowRight size={16} /></Link>
          </div>
          <div className="featured-row">
            {featuredBooks.map(book => (
               <Link to={`/store/book/${book.id}`} key={book.id} className="featured-item card hover-lift">
                  <div className="featured-book-badge">FEATURED</div>
                  <div className="featured-book-body">
                    <div className="featured-book-cover" style={{ background: getCoverGradient(book.id) }}>
                      <span className="featured-cover-text">{book.title}</span>
                    </div>
                    <div className="featured-book-info">
                       <h3 className="featured-book-title">{book.title}</h3>
                       <p className="featured-book-author">by {book.author}</p>
                       <div className="featured-book-price">₹{Number(book.price || 0).toFixed(2)}</div>
                    </div>
                  </div>
               </Link>
            ))}
          </div>
        </section>
      )}

      {/* Main Catalog Area */}
      <div className="catalog-container">
        <aside className="catalog-sidebar">
          <div className="sidebar-group">
            <h3>Categories</h3>
            <div className="category-chips">
              {CATEGORIES.map(c => (
                <button 
                  key={c} 
                  className={`chip ${category === c ? 'active' : ''}`}
                  onClick={() => setCategory(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="sidebar-group">
            <h3>Sort By</h3>
            <select className="catalog-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="default">Newest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="title">Name: A - Z</option>
            </select>
          </div>
        </aside>

        <main className="catalog-main">
          <div className="catalog-meta">
            <span>Showing {sorted.length} results</span>
          </div>

          {loading ? (
            <div className="loader-container"><div className="spinner" /></div>
          ) : sorted.length === 0 ? (
            <div className="no-results card">
              <BookOpen size={48} />
              <h3>No books matching your criteria</h3>
              <p>Try adjusting your filters or search query.</p>
              <button className="btn btn-secondary" onClick={() => {setSearch(''); setCategory('All');}}>Reset Filters</button>
            </div>
          ) : (
            <div className="catalog-grid animate-slide-up">
              {sorted.map(book => (
                <StoreBookCard key={book.id} book={book} onAddToCart={addToCart} />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

const StoreBookCard = ({ book, onAddToCart }) => {
  const [added, setAdded] = useState(false);
  const outOfStock = book.stockQuantity !== null && book.stockQuantity === 0;
  const gradient = getCoverGradient(book.id);

  const handleAdd = () => {
    onAddToCart(book);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="catalog-card card hover-lift align-stretch">
      <Link to={`/store/book/${book.id}`} className="catalog-card-cover" style={{ background: gradient }}>
        <div className="catalog-pattern" />
        <span className="catalog-overlay-title">{book.title}</span>
        {outOfStock && <div className="catalog-ribbon stock-out">Out of Stock</div>}
        {book.stockQuantity > 0 && book.stockQuantity <= 5 && <div className="catalog-ribbon stock-low">Only {book.stockQuantity}!</div>}
      </Link>

      <div className="catalog-card-body">
        <Link to={`/store/book/${book.id}`} className="catalog-title-link">{book.title}</Link>
        <p className="catalog-author">{book.author}</p>
        
        <div className="catalog-footer">
          <div className="catalog-price">₹{Number(book.price || 19.99).toFixed(2)}</div>
          <button 
            className={`catalog-add-btn ${added ? 'added' : ''}`}
            onClick={handleAdd}
            disabled={outOfStock}
          >
            {added ? <CheckCircle size={18} /> : <ShoppingCart size={18} />}
          </button>
        </div>
      </div>
    </div>
  );
};

export { getCoverGradient };
export default Store;
