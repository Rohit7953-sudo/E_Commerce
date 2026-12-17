import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import './App.css';
import api, { getApiErrorMessage } from './api/api';
import Cart from './pages/Cart';
import Home from './pages/Home';
import Orders from './pages/Orders';
import ProductDetails from './pages/ProductDetails';
import Products from './pages/Products';
import { Login, Register } from './pages/Auth';
import StoreLayout from './components/StoreLayout';
import AdminLayout from './admin/AdminLayout';
import Dashboard from './admin/Dashboard';
import AdminProducts from './admin/AdminProducts';
import AdminOrders from './admin/AdminOrders';
import AdminCustomers from './admin/AdminCustomers';
import AdminLogin from './admin/AdminLogin';

function getSavedUser() {
  const savedUser = localStorage.getItem('shopeaseUser');
  const savedToken = localStorage.getItem('shopeaseToken');
  if (!savedUser || !savedToken) return null;

  try {
    return JSON.parse(savedUser);
  } catch {
    localStorage.removeItem('shopeaseUser');
    localStorage.removeItem('shopeaseToken');
    return null;
  }
}

function ProtectedRoute({ user, children }) {
  return user ? children : <Navigate to="/login" replace />;
}

function AdminRoute({ user, children }) {
  return user && user.role === 'admin'
    ? children
    : <Navigate to="/admin/login" replace />;
}

function App() {
  const navigate = useNavigate();
  const [user, setUser] = useState(getSavedUser);
  const [cart, setCart] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);
  const [cartLoading, setCartLoading] = useState(Boolean(user));
  const [checkingOut, setCheckingOut] = useState(false);
  const [notice, setNotice] = useState('');

  function applyCart(serverCart) {
    const items = serverCart.items.map((item) => ({
      ...item.product,
      id: item.product._id,
      quantity: item.quantity,
    }));
    setCart(items);
    setCartTotal(serverCart.totalAmount);
  }

  useEffect(() => {
    if (!user) return undefined;

    let active = true;
    api.get('/cart')
      .then((response) => {
        if (active) applyCart(response.data.cart);
      })
      .catch((error) => {
        if (active) {
          setNotice(getApiErrorMessage(error, 'Could not load your cart.'));
        }
      })
      .finally(() => {
        if (active) setCartLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  function handleAuthentication(authData) {
    localStorage.setItem('shopeaseToken', authData.token);
    localStorage.setItem('shopeaseUser', JSON.stringify(authData.user));
    setCartLoading(true);
    setUser(authData.user);
    setNotice('You are signed in.');
    navigate(authData.user.role === 'admin' ? '/admin' : '/');
  }

  async function addToCart(product, quantity = 1) {
    if (!user) {
      setNotice('Please log in before adding items to your cart.');
      navigate('/login');
      return;
    }

    try {
      const productId = product._id || product.id;
      const response = await api.post('/cart', { productId, quantity });
      applyCart(response.data.cart);
      setNotice(response.data.message);
    } catch (error) {
      setNotice(getApiErrorMessage(error, 'Could not add this product to your cart.'));
    }
  }

  async function changeQuantity(productId, quantity) {
    if (quantity < 1) return;

    try {
      const response = await api.put(`/cart/${productId}`, { quantity });
      applyCart(response.data.cart);
      setNotice(response.data.message);
    } catch (error) {
      setNotice(getApiErrorMessage(error, 'Could not update your cart.'));
    }
  }

  async function removeFromCart(productId) {
    try {
      const response = await api.delete(`/cart/${productId}`);
      applyCart(response.data.cart);
      setNotice(response.data.message);
    } catch (error) {
      setNotice(getApiErrorMessage(error, 'Could not remove this product.'));
    }
  }

  async function checkout() {
    setCheckingOut(true);
    try {
      const response = await api.post('/orders');
      setCart([]);
      setCartTotal(0);
      setNotice(response.data.message);
      navigate('/orders');
    } catch (error) {
      setNotice(getApiErrorMessage(error, 'Could not place your order.'));
    } finally {
      setCheckingOut(false);
    }
  }

  function logout() {
    const loginPath = user && user.role === 'admin' ? '/admin/login' : '/login';
    navigate(loginPath, { replace: true });
    localStorage.removeItem('shopeaseToken');
    localStorage.removeItem('shopeaseUser');
    setUser(null);
    setCart([]);
    setCartTotal(0);
    setCartLoading(false);
    setNotice('You have logged out.');
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Routes>
      <Route
        element={(
          <StoreLayout
            cartCount={cartCount}
            user={user}
            notice={notice}
            onLogout={logout}
          />
        )}
      >
        <Route path="/" element={<Home onAdd={addToCart} />} />
        <Route path="/products" element={<Products onAdd={addToCart} />} />
        <Route path="/products/:id" element={<ProductDetails onAdd={addToCart} />} />
        <Route
          path="/cart"
          element={(
            <Cart
              cart={cart}
              totalAmount={cartTotal}
              loading={cartLoading}
              checkingOut={checkingOut}
              user={user}
              onChange={changeQuantity}
              onRemove={removeFromCart}
              onCheckout={checkout}
            />
          )}
        />
        <Route path="/login" element={<Login onAuth={handleAuthentication} />} />
        <Route path="/register" element={<Register onAuth={handleAuthentication} />} />
        <Route
          path="/orders"
          element={(
            <ProtectedRoute user={user}>
              <Orders />
            </ProtectedRoute>
          )}
        />
      </Route>

      <Route path="/admin/login" element={<AdminLogin onAuth={handleAuthentication} />} />
      <Route
        path="/admin"
        element={(
          <AdminRoute user={user}>
            <AdminLayout user={user} onLogout={logout} />
          </AdminRoute>
        )}
      >
        <Route index element={<Dashboard />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="customers" element={<AdminCustomers />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
