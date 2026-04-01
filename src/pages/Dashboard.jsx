import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { toast } from 'react-toastify';
import {
  BookOpen, Plus, Search, Trash2, Edit2, X, Book,
  CheckCircle, Clock, AlertCircle, RefreshCw, Grid, List as ListIcon,
  ShoppingBag, IndianRupee, Package, User, MapPin, ExternalLink,
  TrendingUp, Calendar, ArrowRight, Eye, Filter
} from 'lucide-react';
import bookService from '../services/bookService';
import authService from '../services/authService';
import api from '../services/api';
import './Dashboard.css';

const STATUS_OPTIONS = ['AVAILABLE', 'BORROWED', 'RESERVED', 'MAINTENANCE'];
const CATEGORY_OPTIONS = ['Fiction', 'Non-Fiction', 'Science', 'Technology', 'History', 'Biography', 'Mystery', 'Fantasy', 'Other'];
const ORDER_STATUS_OPTIONS = ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

const EMPTY_BOOK = { title: '', author: '', isbn: '', status: 'AVAILABLE', category: '', description: '', price: '', stockQuantity: '', imageUrl: '' };

const statusInfo = {
  AVAILABLE:   { label: 'Available',    cls: 'badge-available',   icon: <CheckCircle size={11} /> },
  BORROWED:    { label: 'Borrowed',     cls: 'badge-borrowed',    icon: <Clock size={11} /> },
  RESERVED:    { label: 'Reserved',     cls: 'badge-reserved',    icon: <AlertCircle size={11} /> },
  MAINTENANCE: { label: 'Maintenance',  cls: 'badge-maintenance', icon: <RefreshCw size={11} /> },
};

const Dashboard = () => {
  const [books, setBooks]               = useState([]);
  const [orders, setOrders]             = useState([]);
  const [dashStats, setDashStats]       = useState(null);
  const [activeTab, setActiveTab]       = useState('overview'); // 'overview' | 'books' | 'orders'
  const [loading, setLoading]           = useState(true);
  const [search, setSearch]             = useState('');
  const [orderSearch, setOrderSearch]   = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [viewMode, setViewMode]         = useState('grid');
  const [showModal, setShowModal]       = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [editingBook, setEditingBook]   = useState(null);
  const [form, setForm]                 = useState(EMPTY_BOOK);
  const [saving, setSaving]             = useState(false);
  const [deleting, setDeleting]         = useState(null);

  const currentUser = authService.getCurrentUser();
  const isAdminOrLibrarian = currentUser?.roles?.some(r => r === 'ADMIN' || r === 'LIBRARIAN');
  const isAdmin = currentUser?.roles?.includes('ADMIN');

  /* ─── Fetch data ─── */
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      if (isAdminOrLibrarian) {
        const statsRes = await api.get('/api/admin/dashboard/stats');
        setDashStats(statsRes.data);
      }

      if (activeTab === 'books' || activeTab === 'overview') {
        const bookParams = {};
        if (search.trim()) bookParams.search = search.trim();
        if (filterStatus) bookParams.status = filterStatus;
        const booksRes = await bookService.getAllBooks(bookParams);
        setBooks(booksRes.data);
      }

      if ((activeTab === 'orders' || activeTab === 'overview') && isAdmin) {
        const ordersRes = await api.get('/api/orders');
        setOrders(ordersRes.data);
      }
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [search, filterStatus, isAdmin, isAdminOrLibrarian, activeTab]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  /* ─── Actions ─── */
  const openAdd = () => { setEditingBook(null); setForm(EMPTY_BOOK); setShowModal(true); };
  const openEdit = (book) => { setEditingBook(book); setForm({ ...book }); setShowModal(true); };
  const closeModal = () => { setShowModal(false); setEditingBook(null); setForm(EMPTY_BOOK); };
  
  const openOrderDetails = (order) => { setSelectedOrder(order); setShowOrderModal(true); };
  const closeOrderModal = () => { setShowOrderModal(false); setSelectedOrder(null); };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title || !form.author) { toast.error('Title and Author are required'); return; }
    setSaving(true);
    try {
      if (editingBook) {
        await bookService.updateBook(editingBook.id, form);
        toast.success('Book updated!');
      } else {
        await bookService.createBook(form);
        toast.success('Book added!');
      }
      closeModal();
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateOrderStatus = async (id, status) => {
    try {
      await api.put(`/api/orders/${id}/status`, { status });
      toast.success('Order status updated!');
      fetchData();
      if (selectedOrder?.id === id) {
          setSelectedOrder(prev => ({...prev, status}));
      }
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this book permanently?')) return;
    setDeleting(id);
    try {
      await bookService.deleteBook(id);
      toast.success('Book deleted');
      fetchData();
    } catch {
      toast.error('Failed to delete');
    } finally {
      setDeleting(null);
    }
  };

  /* ─── Render Helpers ─── */
  const renderTrendChart = () => {
    if (!dashStats?.revenueTrend || dashStats.revenueTrend.length === 0) return null;
    
    const data = dashStats.revenueTrend;
    const max = Math.max(...data.map(d => d.amount), 100);
    const height = 120;
    const width = 300;
    const padding = 20;
    
    const points = data.map((d, i) => {
      const x = (i / (data.length - 1)) * (width - padding * 2) + padding;
      const y = height - ((d.amount / max) * (height - padding * 2) + padding);
      return `${x},${y}`;
    }).join(' ');

    return (
      <div className="trend-chart-container">
        <svg viewBox={`0 0 ${width} ${height}`} className="trend-svg">
          <defs>
            <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.3" />
              <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d={`M ${points.split(' ')[0]} L ${points} V ${height} H ${points.split(' ')[0].split(',')[0]} Z`}
            fill="url(#gradient)"
          />
          <polyline
            fill="none"
            stroke="var(--accent-primary)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={points}
          />
          {data.map((d, i) => {
            const x = (i / (data.length - 1)) * (width - padding * 2) + padding;
            const y = height - ((d.amount / max) * (height - padding * 2) + padding);
            return (
              <g key={i} className="chart-point-group">
                <circle cx={x} cy={y} r="4" fill="var(--accent-primary)" stroke="var(--bg-card)" strokeWidth="2" />
                <text x={x} y={height - 2} textAnchor="middle" className="chart-label">{d.date}</text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  };

  return (
    <div className="dashboard-container">
      {/* ─── Header ─── */}
      <div className="dash-header animate-fade-in">
        <div>
          <h2 className="dash-title">
            <ShoppingBag size={26} /> {isAdmin ? 'Bookstore Hub' : 'Library Dash'}
          </h2>
          <p className="dash-sub">Insights and management for <strong>{currentUser?.username}</strong></p>
        </div>
        
        <div className="dash-actions-top">
             <div className="tab-switcher">
                <button className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>Overview</button>
                <button className={`tab-btn ${activeTab === 'books' ? 'active' : ''}`} onClick={() => setActiveTab('books')}>Inventory</button>
                {isAdmin && <button className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`} onClick={() => setActiveTab('orders')}>Orders</button>}
            </div>
            {activeTab === 'books' && isAdminOrLibrarian && (
                <button id="add-book-btn" className="btn btn-primary" onClick={openAdd}>
                    <Plus size={18} /> Add Book
                </button>
            )}
        </div>
      </div>

      {loading && !dashStats ? (
          <div className="loader-full"><div className="spinner" /></div>
      ) : (
          <>
            {/* ─── Overview Tab ─── */}
            {activeTab === 'overview' && (
                <div className="overview-grid animate-fade-in">
                    <div className="stats-main-row">
                        <div className="stat-card-premium">
                            <div className="stat-card-inner">
                                <div className="stat-icon-box rev"><IndianRupee size={24} /></div>
                                <div className="stat-info">
                                    <span className="stat-label">Total Revenue</span>
                                    <h3 className="stat-value">₹{dashStats?.totalRevenue?.toLocaleString() || '0'}</h3>
                                    <span className="stat-delta positive"><TrendingUp size={12} /> Live sales</span>
                                </div>
                                {renderTrendChart()}
                            </div>
                        </div>

                        <div className="stat-card-premium">
                            <div className="stat-card-inner">
                                <div className="stat-icon-box orders"><Package size={24} /></div>
                                <div className="stat-info">
                                    <span className="stat-label">Total Sales</span>
                                    <h3 className="stat-value">{dashStats?.totalOrders || 0}</h3>
                                    <span className="stat-delta">Processed orders</span>
                                </div>
                                <div className="mini-status-bars">
                                    {Object.entries(dashStats?.ordersByStatus || {}).map(([status, count]) => (
                                        <div key={status} className="status-bar-item">
                                            <div className="status-bar-bg"><div className={`status-bar-fill fill-${status.toLowerCase()}`} style={{width: `${(count / dashStats.totalOrders) * 100}%`}}></div></div>
                                            <span className="status-bar-label">{status}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="overview-secondary-row">
                        <div className="activity-card card">
                            <div className="card-header">
                                <h3><Clock size={18} /> Recent Activity</h3>
                                <button className="btn-text" onClick={() => setActiveTab('orders')}>View all <ArrowRight size={14} /></button>
                            </div>
                            <div className="activity-list">
                                {dashStats?.recentOrders?.map(order => (
                                    <div key={order.id} className="activity-item" onClick={() => openOrderDetails(order)}>
                                        <div className="activity-avatar">{order.user?.username.charAt(0).toUpperCase()}</div>
                                        <div className="activity-details">
                                            <p className="activity-text"><strong>{order.user?.username}</strong> placed an order</p>
                                            <span className="activity-time">{new Date(order.orderDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} • ₹{order.totalAmount}</span>
                                        </div>
                                        <div className={`status-dot dot-${order.status.toLowerCase()}`}></div>
                                    </div>
                                ))}
                                {(!dashStats?.recentOrders || dashStats.recentOrders.length === 0) && <p className="empty-text">No recent activity</p>}
                            </div>
                        </div>

                        <div className="inventory-summary-card card">
                            <div className="card-header">
                                <h3><AlertCircle size={18} /> Inventory Status</h3>
                                <button className="btn-text" onClick={() => setActiveTab('books')}>Manage <ArrowRight size={14} /></button>
                            </div>
                            <div className="inventory-stats">
                                <div className="inv-stat-item">
                                    <span className="inv-val">{dashStats?.totalBooks || 0}</span>
                                    <span className="inv-lbl">Active Titles</span>
                                </div>
                                <div className="inv-stat-item warning">
                                    <span className="inv-val">{dashStats?.lowStockCount || 0}</span>
                                    <span className="inv-lbl">Low Stock</span>
                                </div>
                            </div>
                            <div className="quick-links">
                                <button className="quick-link-btn" onClick={openAdd}><Plus size={14} /> Add new title</button>
                                <button className="quick-link-btn" onClick={() => {setFilterStatus('MAINTENANCE'); setActiveTab('books')}}><RefreshCw size={14} /> Check maintenance</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ─── Inventory Tab ─── */}
            {activeTab === 'books' && (
                <div className="animate-fade-in">
                    <div className="toolbar">
                        <div className="input-wrapper search-bar">
                            <Search className="input-icon" size={16} />
                            <input
                                id="search-books" type="text" className="form-input" placeholder="Search title, author or ISBN…"
                                value={search} onChange={(e) => setSearch(e.target.value)}
                            />
                            {search && <button className="search-clear" onClick={() => setSearch('')}><X size={14} /></button>}
                        </div>

                        <div className="toolbar-actions">
                            <select id="filter-status" className="form-select filter-select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                                <option value="">All Statuses</option>
                                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>

                            <div className="view-toggle">
                                <button className={`toggle-btn ${viewMode === 'grid' ? 'active' : ''}`} onClick={() => setViewMode('grid')}><Grid size={16} /></button>
                                <button className={`toggle-btn ${viewMode === 'list' ? 'active' : ''}`} onClick={() => setViewMode('list')}><ListIcon size={16} /></button>
                            </div>
                        </div>
                    </div>

                    {books.length === 0 ? (
                        <div className="empty-state">
                            <BookOpen size={48} className="empty-icon" />
                            <h3>No matches found</h3>
                            <p>Try adjusting your search or filters</p>
                        </div>
                    ) : (
                        <div className={`books-${viewMode}`}>
                        {books.map(book => (
                            <BookCard key={book.id} book={book} viewMode={viewMode} canEdit={isAdminOrLibrarian} canDelete={isAdmin}
                            onEdit={openEdit} onDelete={handleDelete} deleting={deleting === book.id} />
                        ))}
                        </div>
                    )}
                </div>
            )}

            {/* ─── Orders Tab ─── */}
            {activeTab === 'orders' && (
                <div className="orders-section animate-fade-in">
                    <div className="toolbar orders-toolbar">
                        <div className="input-wrapper search-bar">
                            <Search className="input-icon" size={16} />
                            <input
                            type="text" className="form-input" placeholder="Order ID or customer name…"
                            value={orderSearch} onChange={(e) => setOrderSearch(e.target.value)}
                            />
                        </div>
                        <div className="orders-count-label">
                            <Filter size={14} /> Showing {orders.filter(o => 
                                o.id.toString().includes(orderSearch) || 
                                o.user?.username.toLowerCase().includes(orderSearch.toLowerCase())
                            ).length} orders
                        </div>
                    </div>

                    <div className="orders-table-container">
                        <table className="orders-table">
                            <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Customer</th>
                                <th>Items</th>
                                <th>Revenue</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                            </thead>
                            <tbody>
                            {orders.filter(o => 
                                o.id.toString().includes(orderSearch) || 
                                o.user?.username.toLowerCase().includes(orderSearch.toLowerCase())
                            ).map(order => (
                                <tr key={order.id}>
                                <td><span className="order-id-tag">#{order.id}</span></td>
                                <td>
                                    <div className="user-cell">
                                    <div className="user-icon">{order.user?.username.charAt(0).toUpperCase()}</div>
                                    <div className="user-info">
                                        <div className="username">{order.user?.username}</div>
                                        <div className="user-email">{order.user?.email}</div>
                                    </div>
                                    </div>
                                </td>
                                <td>
                                    <span className="items-chip">{order.items.length} items</span>
                                </td>
                                <td className="amount-cell">₹{order.totalAmount.toFixed(2)}</td>
                                <td>
                                    <select 
                                    className={`status-select status-${order.status.toLowerCase()}`}
                                    value={order.status}
                                    onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                                    onClick={(e) => e.stopPropagation()}
                                    >
                                    {ORDER_STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </td>
                                <td>
                                    <button className="btn btn-secondary btn-sm" onClick={() => openOrderDetails(order)}><Eye size={14} /> Details</button>
                                </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
          </>
      )}

      {/* ─── Book Modal ─── */}
      {showModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && closeModal()}>
          <div className="modal-content animate-slide-up">
            <div className="modal-header">
              <h3 className="modal-title">{editingBook ? 'Edit Book Details' : 'New Library Addition'}</h3>
              <button className="modal-close" onClick={closeModal}><X size={16} /></button>
            </div>

            <form onSubmit={handleSave}>
              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Book Title *</label>
                  <input type="text" className="form-input" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Author *</label>
                  <input type="text" className="form-input" value={form.author} onChange={e => setForm({...form, author: e.target.value})} required />
                </div>
              </div>

              <div className="form-row-3">
                <div className="form-group">
                  <label className="form-label">Price (₹) *</label>
                  <div className="input-with-symbol">
                    <span className="symbol">₹</span>
                    <input type="number" step="0.01" className="form-input" value={form.price} onChange={e => setForm({...form, price: e.target.value})} required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Stock *</label>
                  <input type="number" className="form-input" value={form.stockQuantity} onChange={e => setForm({...form, stockQuantity: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="form-select" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                    {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">ISBN / SKU</label>
                  <input type="text" className="form-input" value={form.isbn} onChange={e => setForm({...form, isbn: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-select" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                    <option value="">Select Category</option>
                    {CATEGORY_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Image URL</label>
                <input type="url" className="form-input" placeholder="https://…" value={form.imageUrl} onChange={e => setForm({...form, imageUrl: e.target.value})} />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-textarea" rows="3" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : (editingBook ? 'Update' : 'Add Book')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── Order Details Modal ─── */}
      {showOrderModal && selectedOrder && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && closeOrderModal()}>
            <div className="modal-content order-modal animate-slide-up">
                <div className="modal-header">
                    <h3 className="modal-title">Order Details <span className="order-id-tag">#{selectedOrder.id}</span></h3>
                    <button className="modal-close" onClick={closeOrderModal}><X size={16} /></button>
                </div>
                
                <div className="order-modal-body">
                    <div className="order-main-info">
                        <div className="order-section-box">
                            <h4><User size={16} /> Customer Information</h4>
                            <div className="customer-info-grid">
                                <div><strong>Name:</strong> {selectedOrder.user?.username}</div>
                                <div><strong>Email:</strong> {selectedOrder.user?.email}</div>
                                <div><strong>Order Date:</strong> {new Date(selectedOrder.orderDate).toLocaleString()}</div>
                                <div>
                                    <strong>Status:</strong>
                                    <select 
                                        className={`status-select status-${selectedOrder.status.toLowerCase()} ml-2`}
                                        value={selectedOrder.status}
                                        onChange={(e) => handleUpdateOrderStatus(selectedOrder.id, e.target.value)}
                                    >
                                        {ORDER_STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="order-section-box">
                            <h4><MapPin size={16} /> Shipping Address</h4>
                            <p className="shipping-address-text">{selectedOrder.shippingAddress}</p>
                        </div>
                    </div>

                    <div className="order-items-box">
                        <h4><Book size={16} /> Order Items</h4>
                        <div className="order-items-list">
                            {selectedOrder.items.map(item => (
                                <div key={item.id} className="order-item-row">
                                    <div className="item-img-mini">
                                        {item.book?.imageUrl ? <img src={item.book.imageUrl} alt={item.book.title} /> : <BookOpen size={16} />}
                                    </div>
                                    <div className="item-details">
                                        <div className="item-title">{item.book?.title}</div>
                                        <div className="item-meta">By {item.book?.author} • SKU: {item.book?.isbn || 'N/A'}</div>
                                    </div>
                                    <div className="item-qty">x{item.quantity}</div>
                                    <div className="item-price">₹{item.priceAtTimeOfPurchase?.toFixed(2)}</div>
                                    <div className="item-total">₹{(item.quantity * item.priceAtTimeOfPurchase).toFixed(2)}</div>
                                </div>
                            ))}
                        </div>
                        <div className="order-summary-footer">
                            <div className="summary-line total">
                                <span>Grand Total:</span>
                                <span className="total-val">₹{selectedOrder.totalAmount.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div className="modal-actions">
                    <button className="btn btn-primary" onClick={closeOrderModal}>Close Details</button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

const BookCard = ({ book, viewMode, canEdit, canDelete, onEdit, onDelete, deleting }) => {
  const status = statusInfo[book.status] || statusInfo.AVAILABLE;
  const lowStock = book.stockQuantity <= 5;

  return (
    <div className={`book-card card ${viewMode === 'list' ? 'list-mode' : ''} animate-fade-in`}>
      <div className="book-cover">
         {book.imageUrl ? <img src={book.imageUrl} alt={book.title} className="cover-img" /> : <BookOpen size={window.innerWidth < 1000 && viewMode === 'list' ? 18 : 32} />}
         {viewMode !== 'list' && <span className={`badge ${status.cls} status-badge`}>{status.icon} {status.label}</span>}
      </div>
      <div className="book-info">
        <h3 className="book-title">{book.title}</h3>
        <p className="book-author">by {book.author}</p>
        <div className="book-meta">
          <span className="book-id-chip">₹{Number(book.price || 0).toFixed(2)}</span>
          <span className={`stock-chip ${lowStock ? 'warning' : ''}`}>{book.stockQuantity} in stock</span>
        </div>
      </div>
      {(canEdit || canDelete) && (
        <div className="book-actions">
          {canEdit && <button className="btn btn-secondary btn-sm" onClick={() => onEdit(book)}><Edit2 size={13} /></button>}
          {canDelete && <button className="btn btn-danger btn-sm" onClick={() => onDelete(book.id)} disabled={deleting}><Trash2 size={13} /></button>}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
