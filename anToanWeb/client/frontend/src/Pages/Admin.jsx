import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from 'axios';
import useAxiosJWT from '../config/axiosConfig';
import { BASE_URL } from '../config/utils';
import './CSS/Admin.css';

const Admin = () => {
  const navigate = useNavigate();
  const user = useSelector((state) => state?.auth?.user);
  const axiosJWT = useAxiosJWT();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [carts, setCarts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Kiểm tra quyền admin
  useEffect(() => {
    if (!user || user?.userWithoutPassword?.role !== 'admin') {
      alert('Access denied. Admin privileges required.');
      navigate('/');
    }
  }, [user, navigate]);

  // Fetch dashboard stats
  const fetchStats = async () => {
    if (user?.userWithoutPassword?.role !== 'admin') return;
    try {
      setLoading(true);
      const axiosInstance = axiosJWT();
      const res = await axiosInstance.get(`${BASE_URL}/admin/dashboard`, {
        headers: {
          Authorization: `Bearer ${user?.accessToken}`,
        },
      });
      setStats(res.data.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
      alert(error.response?.data?.message || 'Failed to fetch dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  // Fetch users
  const fetchUsers = async () => {
    if (user?.userWithoutPassword?.role !== 'admin') return;
    try {
      setLoading(true);
      const axiosInstance = axiosJWT();
      const res = await axiosInstance.get(`${BASE_URL}/admin/users`, {
        headers: {
          Authorization: `Bearer ${user?.accessToken}`,
        },
      });
      setUsers(res.data.data);
    } catch (error) {
      console.error('Error fetching users:', error);
      alert(error.response?.data?.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  // Fetch products
  const fetchProducts = async () => {
    if (user?.userWithoutPassword?.role !== 'admin') return;
    try {
      setLoading(true);
      const axiosInstance = axiosJWT();
      const res = await axiosInstance.get(`${BASE_URL}/admin/products`, {
        headers: {
          Authorization: `Bearer ${user?.accessToken}`,
        },
      });
      setProducts(res.data.data);
    } catch (error) {
      console.error('Error fetching products:', error);
      alert(error.response?.data?.message || 'Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  // Fetch carts
  const fetchCarts = async () => {
    if (user?.userWithoutPassword?.role !== 'admin') return;
    try {
      setLoading(true);
      const axiosInstance = axiosJWT();
      const res = await axiosInstance.get(`${BASE_URL}/admin/carts`, {
        headers: {
          Authorization: `Bearer ${user?.accessToken}`,
        },
      });
      setCarts(res.data.data);
    } catch (error) {
      console.error('Error fetching carts:', error);
      alert(error.response?.data?.message || 'Failed to fetch carts');
    } finally {
      setLoading(false);
    }
  };

  // Fetch orders
  const fetchOrders = async () => {
    if (user?.userWithoutPassword?.role !== 'admin') return;
    try {
      setLoading(true);
      const axiosInstance = axiosJWT();
      const res = await axiosInstance.get(`${BASE_URL}/admin/orders`, {
        headers: {
          Authorization: `Bearer ${user?.accessToken}`,
        },
      });
      setOrders(res.data.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
      alert(error.response?.data?.message || 'Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  // Fetch order details
  const fetchOrderDetails = async (orderId) => {
    if (user?.userWithoutPassword?.role !== 'admin') return;
    try {
      setLoading(true);
      const axiosInstance = axiosJWT();
      const res = await axiosInstance.get(`${BASE_URL}/admin/orders/${orderId}`, {
        headers: {
          Authorization: `Bearer ${user?.accessToken}`,
        },
      });
      setSelectedOrder(res.data.data);
    } catch (error) {
      console.error('Error fetching order details:', error);
      alert(error.response?.data?.message || 'Failed to fetch order details');
    } finally {
      setLoading(false);
    }
  };

  // Update order status
  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const axiosInstance = axiosJWT();
      await axiosInstance.patch(
        `${BASE_URL}/orders/${orderId}/status`,
        { status: newStatus },
        {
          headers: {
            Authorization: `Bearer ${user?.accessToken}`,
          },
        }
      );
      alert('Order status updated successfully');
      fetchOrders();
      if (selectedOrder && selectedOrder.id === orderId) {
        fetchOrderDetails(orderId);
      }
    } catch (error) {
      console.error('Error updating order status:', error);
      alert(error.response?.data?.message || 'Failed to update order status');
    }
  };

  // Update user role
  const updateUserRole = async (userId, newRole) => {
    try {
      const axiosInstance = axiosJWT();
      await axiosInstance.patch(
        `${BASE_URL}/admin/users/${userId}/role`,
        { role: newRole },
        {
          headers: {
            Authorization: `Bearer ${user?.accessToken}`,
          },
        }
      );
      alert('User role updated successfully');
      fetchUsers();
    } catch (error) {
      console.error('Error updating user role:', error);
      alert(error.response?.data?.message || 'Failed to update user role');
    }
  };

  // Delete user
  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      const axiosInstance = axiosJWT();
      await axiosInstance.delete(`${BASE_URL}/admin/users/${userId}`, {
        headers: {
          Authorization: `Bearer ${user?.accessToken}`,
        },
      });
      alert('User deleted successfully');
      fetchUsers();
    } catch (error) {
      console.error('Error deleting user:', error);
      alert(error.response?.data?.message || 'Failed to delete user');
    }
  };

  // Delete product
  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      const axiosInstance = axiosJWT();
      await axiosInstance.delete(`${BASE_URL}/admin/products/${productId}`, {
        headers: {
          Authorization: `Bearer ${user?.accessToken}`,
        },
      });
      alert('Product deleted successfully');
      fetchProducts();
    } catch (error) {
      console.error('Error deleting product:', error);
      alert(error.response?.data?.message || 'Failed to delete product');
    }
  };

  useEffect(() => {
    if (user?.userWithoutPassword?.role === 'admin') {
      if (activeTab === 'dashboard') fetchStats();
      if (activeTab === 'users') fetchUsers();
      if (activeTab === 'products') fetchProducts();
      if (activeTab === 'carts') fetchCarts();
      if (activeTab === 'orders') fetchOrders();
    }
  }, [activeTab, user]);

  if (!user || user?.userWithoutPassword?.role !== 'admin') {
    return null;
  }

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
        <button onClick={() => navigate('/')} className="back-btn">
          Back to Shop
        </button>
      </div>

      <div className="admin-tabs">
        <button
          className={activeTab === 'dashboard' ? 'active' : ''}
          onClick={() => setActiveTab('dashboard')}
        >
          Dashboard
        </button>
        <button
          className={activeTab === 'users' ? 'active' : ''}
          onClick={() => setActiveTab('users')}
        >
          Users
        </button>
        <button
          className={activeTab === 'products' ? 'active' : ''}
          onClick={() => setActiveTab('products')}
        >
          Products
        </button>
        <button
          className={activeTab === 'carts' ? 'active' : ''}
          onClick={() => setActiveTab('carts')}
        >
          Carts
        </button>
        <button
          className={activeTab === 'orders' ? 'active' : ''}
          onClick={() => setActiveTab('orders')}
        >
          Orders
        </button>
      </div>

      <div className="admin-content">
        {loading && <div className="loading">Loading...</div>}

        {activeTab === 'dashboard' && stats && (
          <div className="dashboard-stats">
            <div className="stat-card">
              <h3>Total Users</h3>
              <p className="stat-number">{stats.users.total_users}</p>
              <p className="stat-detail">Admins: {stats.users.admin_count} | Users: {stats.users.user_count}</p>
            </div>
            <div className="stat-card">
              <h3>Total Products</h3>
              <p className="stat-number">{stats.products.total_products}</p>
              <p className="stat-detail">Categories: {stats.products.total_categories} | New Collection: {stats.products.new_collection_count}</p>
            </div>
            <div className="stat-card">
              <h3>Cart Activity</h3>
              <p className="stat-number">{stats.carts.total_cart_users}</p>
              <p className="stat-detail">Total Items: {stats.carts.total_items_in_carts || 0}</p>
            </div>
            <div className="stat-card">
              <h3>Recent Users</h3>
              <p className="stat-number">{stats.recentUsers}</p>
              <p className="stat-detail">Last 7 days</p>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Email</th>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Created At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.id}</td>
                    <td>{user.email}</td>
                    <td>{user.first_name} {user.last_name}</td>
                    <td>
                      <select
                        value={user.role}
                        onChange={(e) => updateUserRole(user.id, e.target.value)}
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td>{new Date(user.created_at).toLocaleDateString()}</td>
                    <td>
                      <button
                        className="delete-btn"
                        onClick={() => handleDeleteUser(user.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Image</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>{product.id}</td>
                    <td>{product.name}</td>
                    <td>{product.category}</td>
                    <td>${product.new_price}</td>
                    <td>
                      <img src={product.image} alt={product.name} className="product-thumb" />
                    </td>
                    <td>
                      <button
                        className="delete-btn"
                        onClick={() => handleDeleteProduct(product.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'carts' && (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>User</th>
                  <th>Product</th>
                  <th>Quantity</th>
                  <th>Price</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {carts.map((cart) => (
                  <tr key={cart.id}>
                    <td>{cart.id}</td>
                    <td>{cart.user_email}</td>
                    <td>{cart.product_name}</td>
                    <td>{cart.quantity}</td>
                    <td>${cart.new_price}</td>
                    <td>{new Date(cart.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="orders-container">
            {selectedOrder ? (
              <div className="order-details">
                <button
                  className="back-btn"
                  onClick={() => setSelectedOrder(null)}
                  style={{ marginBottom: '20px' }}
                >
                  ← Back to Orders
                </button>
                <h2>Order Details: {selectedOrder.order_number}</h2>
                <div className="order-info">
                  <div className="info-section">
                    <h3>Customer Information</h3>
                    <p><strong>Name:</strong> {selectedOrder.shipping_name}</p>
                    <p><strong>Email:</strong> {selectedOrder.shipping_email}</p>
                    <p><strong>Phone:</strong> {selectedOrder.shipping_phone}</p>
                    <p><strong>User:</strong> {selectedOrder.user_name} ({selectedOrder.user_email})</p>
                  </div>
                  <div className="info-section">
                    <h3>Shipping Information</h3>
                    <p><strong>Address:</strong> {selectedOrder.shipping_address}</p>
                    <p><strong>City:</strong> {selectedOrder.shipping_city}</p>
                    {selectedOrder.shipping_postal_code && (
                      <p><strong>Postal Code:</strong> {selectedOrder.shipping_postal_code}</p>
                    )}
                    {selectedOrder.shipping_notes && (
                      <p><strong>Notes:</strong> {selectedOrder.shipping_notes}</p>
                    )}
                  </div>
                  <div className="info-section">
                    <h3>Order Information</h3>
                    <p><strong>Status:</strong> 
                      <select
                        value={selectedOrder.status}
                        onChange={(e) => updateOrderStatus(selectedOrder.id, e.target.value)}
                        style={{ marginLeft: '10px', padding: '5px' }}
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </p>
                    <p><strong>Payment Method:</strong> {selectedOrder.payment_method}</p>
                    <p><strong>Payment Status:</strong> {selectedOrder.payment_status}</p>
                    <p><strong>Total Amount:</strong> ${selectedOrder.total_amount}</p>
                    <p><strong>Created:</strong> {new Date(selectedOrder.created_at).toLocaleString()}</p>
                  </div>
                </div>
                <div className="order-items-section">
                  <h3>Order Items</h3>
                  <table>
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Image</th>
                        <th>Quantity</th>
                        <th>Unit Price</th>
                        <th>Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.items && selectedOrder.items.map((item) => (
                        <tr key={item.id}>
                          <td>{item.product_name}</td>
                          <td>
                            <img
                              src={item.product_image || item.current_product_image}
                              alt={item.product_name}
                              className="product-thumb"
                            />
                          </td>
                          <td>{item.quantity}</td>
                          <td>${item.unit_price}</td>
                          <td>${item.subtotal}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Order #</th>
                      <th>Customer</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Payment</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.id}>
                        <td>{order.order_number}</td>
                        <td>
                          <div>
                            <div>{order.user_name}</div>
                            <div style={{ fontSize: '12px', color: '#666' }}>{order.user_email}</div>
                          </div>
                        </td>
                        <td>${order.total_amount}</td>
                        <td>
                          <span className={`status-badge status-${order.status}`}>
                            {order.status}
                          </span>
                        </td>
                        <td>{order.payment_status}</td>
                        <td>{new Date(order.created_at).toLocaleDateString()}</td>
                        <td>
                          <button
                            className="view-btn"
                            onClick={() => fetchOrderDetails(order.id)}
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;

