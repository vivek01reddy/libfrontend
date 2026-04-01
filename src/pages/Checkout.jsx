import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { CheckCircle, CreditCard, Box, MapPin, Loader2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import api from '../services/api';
import './Checkout.css';

const Checkout = () => {
  const { cart, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    shippingFullName: '',
    shippingAddress: '',
    shippingCity: '',
    shippingState: '',
    shippingZip: '',
    shippingCountry: 'India'
  });

  if (cart.length === 0 && step === 1) {
    navigate('/store');
    return null;
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleShippingSubmit = (e) => {
    e.preventDefault();
    if (!form.shippingFullName || !form.shippingAddress || !form.shippingCity || !form.shippingZip) {
      toast.error('Please fill all required fields');
      return;
    }
    setStep(2);
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const items = cart.map(i => ({ bookId: i.id, quantity: i.quantity }));
      const payload = { ...form, items };
      const res = await api.post('/api/orders/checkout', payload);
      clearCart();
      navigate('/order-success', { state: { orderId: res.data.id } });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Checkout failed. Please try again.');
      setStep(1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-page animate-fade-in">
      <div className="checkout-container">
        
        {/* Steps header */}
        <div className="checkout-steps">
          <div className={`step ${step >= 1 ? 'active' : ''}`}>
            <div className="step-icon"><MapPin size={16} /></div>
            <span>Shipping</span>
          </div>
          <div className="step-line" />
          <div className={`step ${step >= 2 ? 'active' : ''}`}>
            <div className="step-icon"><CreditCard size={16} /></div>
            <span>Payment</span>
          </div>
          <div className="step-line" />
          <div className={`step ${step >= 3 ? 'active' : ''}`}>
            <div className="step-icon"><CheckCircle size={16} /></div>
            <span>Complete</span>
          </div>
        </div>

        <div className="checkout-content">
          <div className="checkout-main card">
            {step === 1 && (
              <form onSubmit={handleShippingSubmit} className="checkout-form animate-slide-up">
                <h2 className="checkout-title">Shipping Address</h2>
                
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input type="text" name="shippingFullName" className="form-input" value={form.shippingFullName} onChange={handleChange} required />
                </div>
                
                <div className="form-group">
                  <label className="form-label">Address Line 1 *</label>
                  <input type="text" name="shippingAddress" className="form-input" value={form.shippingAddress} onChange={handleChange} required />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">City *</label>
                    <input type="text" name="shippingCity" className="form-input" value={form.shippingCity} onChange={handleChange} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">State / Province</label>
                    <input type="text" name="shippingState" className="form-input" value={form.shippingState} onChange={handleChange} />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">ZIP / Postal Code *</label>
                    <input type="text" name="shippingZip" className="form-input" value={form.shippingZip} onChange={handleChange} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Country *</label>
                    <input type="text" name="shippingCountry" className="form-input" value={form.shippingCountry} onChange={handleChange} required />
                  </div>
                </div>

                <div className="checkout-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => navigate('/cart')}>Back to Cart</button>
                  <button type="submit" className="btn btn-primary">Continue to Payment</button>
                </div>
              </form>
            )}

            {step === 2 && (
              <form onSubmit={handlePaymentSubmit} className="checkout-form animate-slide-up">
                <h2 className="checkout-title">Payment Method</h2>
                <div className="payment-simulation-box">
                  <div className="payment-icon"><CreditCard size={32} /></div>
                  <h3>Secure UPI Payment</h3>
                  <p>Scan the QR code below using any UPI app (PhonePe, GPay, Paytm) to complete your payment of <strong>₹{cartTotal.toFixed(2)}</strong>.</p>
                  
                  <div className="qr-payment-container">
                    <img src="/qr_code.jpg" alt="Payment QR Code" className="payment-qr-img" />
                    <div className="qr-label">Scan to Pay with PhonePe</div>
                  </div>
                  
                  <p className="payment-note">Once you've completed the payment, click the button below to confirm your order.</p>
                </div>

                <div className="checkout-actions mt-30">
                  <button type="button" className="btn btn-secondary" onClick={() => setStep(1)} disabled={loading}>Back to Shipping</button>
                  <button type="submit" className="btn btn-success btn-lg" disabled={loading}>
                    {loading ? <><Loader2 className="spin" size={18} /> Processing...</> : 'Confirm Payment & Order'}
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="checkout-sidebar card">
            <h3 className="checkout-title"><Box size={18} /> Order Summary</h3>
            <div className="checkout-items">
              {cart.map(item => (
                <div key={item.id} className="checkout-item">
                  <span className="checkout-item-title">{item.quantity}x {item.title}</span>
                  <span className="checkout-item-price">₹{((item.price || 19.99) * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <hr className="summary-divider" />
            <div className="summary-row">
              <span>Subtotal</span>
              <span>₹{cartTotal.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span className="text-success">Free</span>
            </div>
            <hr className="summary-divider" />
            <div className="summary-row summary-total">
              <span>Total</span>
              <span className="text-gradient">₹{cartTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
