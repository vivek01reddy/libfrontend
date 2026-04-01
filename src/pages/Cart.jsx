import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, ArrowRight, ArrowLeft } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { getCoverGradient } from './Store';
import './Cart.css';

const Cart = () => {
  const { cart, removeFromCart, updateQty, cartTotal } = useCart();
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <div className="cart-page animate-fade-in cart-empty">
        <ShoppingCart size={64} className="text-muted mb-4" />
        <h2>Your Cart is Empty</h2>
        <p className="text-secondary mb-6">Looks like you haven't added any books yet.</p>
        <Link to="/store" className="btn btn-primary btn-lg">Browse Books</Link>
      </div>
    );
  }

  return (
    <div className="cart-page animate-slide-up">
      <div className="cart-header">
        <h1>Your Shopping Cart</h1>
        <p>{cart.length} item(s)</p>
      </div>

      <div className="cart-layout">
        <div className="cart-items">
          {cart.map(item => (
            <div key={item.id} className="cart-item card">
              <div className="cart-item-img" style={{ background: getCoverGradient(item.id) }}>
                {item.title[0]}
              </div>
              
              <div className="cart-item-info">
                <Link to={`/store/book/${item.id}`} className="cart-item-title">{item.title}</Link>
                <p className="cart-item-author">{item.author}</p>
                <div className="cart-item-price">₹{Number(item.price || 19.99).toFixed(2)}</div>
              </div>

              <div className="cart-item-actions">
                <div className="qty-control">
                  <button onClick={() => updateQty(item.id, item.quantity - 1)}>-</button>
                  <span>{item.quantity}</span>
                  <button 
                    disabled={item.quantity >= (item.stockQuantity || 99)} 
                    onClick={() => updateQty(item.id, item.quantity + 1)}
                  >+</button>
                </div>
                
                <div className="cart-item-total">
                  ₹{((item.price || 19.99) * item.quantity).toFixed(2)}
                </div>

                <button className="remove-btn" onClick={() => removeFromCart(item.id)} title="Remove item">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="cart-sidebar">
          <div className="summary-card card">
            <h3>Order Summary</h3>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>₹{cartTotal.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span>Free</span>
            </div>
            <hr className="summary-divider" />
            <div className="summary-row summary-total">
              <span>Total</span>
              <span>₹{cartTotal.toFixed(2)}</span>
            </div>
            
            <button className="btn btn-primary btn-full btn-lg checkout-btn" onClick={() => navigate('/checkout')}>
              Proceed to Checkout <ArrowRight size={18} />
            </button>
            
            <Link to="/store" className="continue-shopping">
              <ArrowLeft size={14} /> Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
