import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ShoppingCart, ArrowLeft, Star, Heart, Share2, Book } from 'lucide-react';
import { toast } from 'react-toastify';
import bookService from '../services/bookService';
import { useCart } from '../context/CartContext';
import { getCoverGradient } from './Store';
import './BookDetails.css';

const BookDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchBook = async () => {
      try {
        const res = await bookService.getBook(id);
        const data = res.data;
        if (data.price == null) {
            // Give a default price to the library books
            data.price = 19.99;
        }
        setBook(res.data);
      } catch {
        toast.error('Book not found');
        navigate('/store');
      } finally {
        setLoading(false);
      }
    };
    fetchBook();
  }, [id, navigate]);

  if (loading) return <div className="loader"><div className="spinner" /></div>;
  if (!book) return null;

  const outOfStock = book.stockQuantity !== null && book.stockQuantity === 0;
  const gradient = getCoverGradient(book.id);

  const handleAdd = () => {
    addToCart(book, qty);
    setQty(1);
  };

  return (
    <div className="book-details-page animate-fade-in">
      <button className="back-link" onClick={() => navigate('/store')}>
        <ArrowLeft size={16} /> Back to Store
      </button>

      <div className="details-card card">
        <div className="details-cover" style={{ background: gradient }}>
          <div className="cover-pattern" />
          <h2 className="cover-title-lg">{book.title}</h2>
          {outOfStock && <div className="out-of-stock-ribbon lg-ribbon">Sold Out</div>}
        </div>

        <div className="details-info">
          {book.category && <span className="category-tag mb-12">{book.category}</span>}
          <h1 className="details-title">{book.title}</h1>
          <p className="details-author">By <span className="text-gradient">{book.author}</span></p>
          
          <div className="details-rating">
            <div className="stars">
              {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="#ffd93d" color="#ffd93d" />)}
            </div>
            <span className="rating-score">4.8</span>
            <span className="rating-reviews">(124 Reviews)</span>
          </div>

          <div className="details-price-box">
            <div className="price-tag">
              ₹{Number(book.price).toFixed(2)}
            </div>
            {book.stockQuantity !== null && (
              <span className={`stock-status ${outOfStock ? 'status-danger' : book.stockQuantity < 10 ? 'status-warning' : 'status-success'}`}>
                {outOfStock ? 'Out of Stock' : `${book.stockQuantity} in stock`}
              </span>
            )}
          </div>

          <p className="details-desc">{book.description || 'No description available for this classic.'}</p>

          <div className="details-meta">
            <div className="meta-item">
              <span className="meta-label">ISBN</span>
              <span className="meta-value">{book.isbn || 'N/A'}</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Format</span>
              <span className="meta-value">Hardcover / PDF</span>
            </div>
          </div>

          <hr className="details-divider" />

          <div className="details-actions">
            <div className="qty-selector">
              <button disabled={qty <= 1} onClick={() => setQty(q => q - 1)}>-</button>
              <input type="number" readOnly value={qty} />
              <button disabled={outOfStock || qty >= (book.stockQuantity || 99)} onClick={() => setQty(q => q + 1)}>+</button>
            </div>
            
            <button 
              className="btn btn-primary add-to-cart-lg"
              onClick={handleAdd}
              disabled={outOfStock}
            >
              <ShoppingCart size={18} />
              {outOfStock ? 'Sold Out' : `Add to Cart - ₹${(Number(book.price) * qty).toFixed(2)}`}
            </button>

            <button className="btn btn-secondary btn-icon-only"><Heart size={18} /></button>
            <button className="btn btn-secondary btn-icon-only"><Share2 size={18} /></button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookDetails;
