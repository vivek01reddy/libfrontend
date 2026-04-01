import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, BookOpen, User as UserIcon, ShoppingCart, LayoutDashboard, Store, ClipboardList } from 'lucide-react';
import authService from '../services/authService';
import { useCart } from '../context/CartContext';
import './Navbar.css';

const Navbar = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { cartCount } = useCart();

  useEffect(() => {
    const user = authService.getCurrentUser();
    setCurrentUser(user || null);
  }, [location]);

  const handleLogout = () => {
    authService.logout();
    setCurrentUser(null);
    navigate('/login');
  };

  const isAuth = location.pathname === '/login' || location.pathname === '/register';
  if (isAuth) return null;

  const isAdmin = currentUser?.roles?.some(r => r === 'ADMIN' || r === 'LIBRARIAN');

  return (
    <nav className="navbar glass">
      <div className="navbar-container">
        <Link to="/store" className="navbar-brand">
          <BookOpen className="brand-icon" size={24} />
          <span className="brand-text text-gradient">SmartLibrary</span>
        </Link>

        {currentUser && (
          <div className="navbar-links">
            <Link to="/store" className={`nav-link ${location.pathname === '/store' ? 'active' : ''}`}>
              <Store size={16} /> Store
            </Link>
            <Link to="/orders" className={`nav-link ${location.pathname === '/orders' ? 'active' : ''}`}>
              <ClipboardList size={16} /> Orders
            </Link>
            {isAdmin && (
              <Link to="/dashboard" className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`}>
                <LayoutDashboard size={16} /> Dashboard
              </Link>
            )}
          </div>
        )}

        {currentUser && (
          <div className="navbar-menu">
            <Link to="/cart" className="cart-btn">
              <ShoppingCart size={20} />
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </Link>

            <div className="user-profile">
              <div className="avatar"><UserIcon size={16} /></div>
              <div className="user-info">
                <span className="user-name">{currentUser.username}</span>
                <span className="user-role">{currentUser.roles?.[0]?.replace('ROLE_', '')}</span>
              </div>
            </div>

            <button onClick={handleLogout} className="btn btn-secondary btn-icon-only" title="Logout">
              <LogOut size={18} />
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
