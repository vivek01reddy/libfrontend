import React from 'react';
import { Link, useLocation, Navigate } from 'react-router-dom';
import { CheckCircle, Truck, Package } from 'lucide-react';

const OrderSuccess = () => {
  const location = useLocation();
  const orderId = location.state?.orderId;

  if (!orderId) {
    return <Navigate to="/store" replace />;
  }

  return (
    <div className="animate-fade-in" style={{ maxWidth: 600, margin: '120px auto', textAlign: 'center', padding: 40, background: 'var(--bg-card)', borderRadius: 'var(--radius-xl)' }}>
      <div style={{ width: 80, height: 80, margin: '0 auto 24px', background: 'rgba(81, 207, 102, 0.15)', color: 'var(--accent-success)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CheckCircle size={40} />
      </div>
      
      <h1 style={{ fontSize: '2.5rem', marginBottom: 16 }}>Order Confirmed!</h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: 30 }}>
        Thank you for your purchase. Your order <strong>#{orderId}</strong> has been received and is being processed.
      </p>

      <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginBottom: 40, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Package size={16} /> Packaging</div>
        <div style={{ width: 40, height: 2, background: 'var(--border-color)', alignSelf: 'center' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Truck size={16} /> Shipping soon</div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: 16 }}>
        <Link to="/orders" className="btn btn-secondary">View My Orders</Link>
        <Link to="/store" className="btn btn-primary">Continue Shopping</Link>
      </div>
    </div>
  );
};

export default OrderSuccess;
