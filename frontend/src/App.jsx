import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Boxes,
  LayoutDashboard,
  RefreshCw,
  ShoppingCart,
  Users,
} from 'lucide-react';

import { API_BASE_URL, api } from './api/client';
import Customers from './components/Customers.jsx';
import Dashboard from './components/Dashboard.jsx';
import Orders from './components/Orders.jsx';
import Products from './components/Products.jsx';

const tabs = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Boxes },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
];

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState(null);

  const showNotice = useCallback((type, message) => {
    setNotice({ type, message });
    window.clearTimeout(showNotice.timer);
    showNotice.timer = window.setTimeout(() => setNotice(null), 4200);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [productsData, customersData, ordersData, summaryData] = await Promise.all([
        api.getProducts(),
        api.getCustomers(),
        api.getOrders(),
        api.getDashboard(),
      ]);
      setProducts(productsData);
      setCustomers(customersData);
      setOrders(ordersData);
      setSummary(summaryData);
    } catch (error) {
      showNotice('error', error.message || 'Unable to load data');
    } finally {
      setLoading(false);
    }
  }, [showNotice]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const runAction = useCallback(
    async (action, successMessage) => {
      try {
        await action();
        showNotice('success', successMessage);
        await loadData();
        return true;
      } catch (error) {
        showNotice('error', error.message || 'Action failed');
        return false;
      }
    },
    [loadData, showNotice],
  );

  const handlers = useMemo(
    () => ({
      createProduct: (payload) => runAction(() => api.createProduct(payload), 'Product added'),
      updateProduct: (id, payload) => runAction(() => api.updateProduct(id, payload), 'Product updated'),
      deleteProduct: (id) => runAction(() => api.deleteProduct(id), 'Product deleted'),
      createCustomer: (payload) => runAction(() => api.createCustomer(payload), 'Customer added'),
      deleteCustomer: (id) => runAction(() => api.deleteCustomer(id), 'Customer deleted'),
      createOrder: (payload) => runAction(() => api.createOrder(payload), 'Order created and stock updated'),
      deleteOrder: (id) => runAction(() => api.deleteOrder(id), 'Order cancelled and stock restored'),
    }),
    [runAction],
  );

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">Inventory operations</p>
          <h1>Inventory & Order Management</h1>
        </div>
        <div className="header-actions">
          <span className="api-chip" title="Connected backend API">{API_BASE_URL}</span>
          <button className="icon-button" onClick={loadData} disabled={loading} title="Refresh data">
            <RefreshCw size={18} />
          </button>
        </div>
      </header>

      <nav className="tab-nav" aria-label="Primary">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={activeTab === id ? 'active' : ''}
            onClick={() => setActiveTab(id)}
            type="button"
          >
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {notice && (
        <div className={`notice ${notice.type}`} role="status">
          {notice.message}
        </div>
      )}

      <main className="app-main">
        {activeTab === 'dashboard' && (
          <Dashboard summary={summary} loading={loading} />
        )}
        {activeTab === 'products' && (
          <Products
            products={products}
            loading={loading}
            onCreate={handlers.createProduct}
            onUpdate={handlers.updateProduct}
            onDelete={handlers.deleteProduct}
          />
        )}
        {activeTab === 'customers' && (
          <Customers
            customers={customers}
            loading={loading}
            onCreate={handlers.createCustomer}
            onDelete={handlers.deleteCustomer}
          />
        )}
        {activeTab === 'orders' && (
          <Orders
            products={products}
            customers={customers}
            orders={orders}
            loading={loading}
            onCreate={handlers.createOrder}
            onDelete={handlers.deleteOrder}
          />
        )}
      </main>
    </div>
  );
}

export default App;
