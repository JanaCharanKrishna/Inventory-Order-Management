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
import { Alert, AlertDescription } from './components/ui/alert.jsx';
import { Badge } from './components/ui/badge.jsx';
import { Button } from './components/ui/button.jsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs.jsx';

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
    <div className="ops-backdrop min-h-screen">
      <header className="border-b bg-white/76 backdrop-blur">
        <div className="container flex flex-col gap-5 py-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              <Badge variant="success">Sample data loaded</Badge>
              <Badge variant="secondary">Redis dashboard cache</Badge>
            </div>
            <div>
              <p className="text-xs font-black uppercase text-primary">Inventory operations</p>
              <h1 className="font-display text-3xl font-bold tracking-normal text-foreground md:text-4xl">
                Inventory & Order Management
              </h1>
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
            <Badge variant="outline" className="max-w-full truncate bg-white/80 px-3 py-2 font-mono text-xs">
              {API_BASE_URL}
            </Badge>
            <Button variant="outline" size="icon" onClick={loadData} disabled={loading} title="Refresh data">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container grid-paper py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="animate-fade-up">
          <TabsList className="grid h-auto w-full grid-cols-2 gap-1 sm:inline-grid sm:w-auto sm:grid-cols-4">
            {tabs.map(({ id, label, icon: Icon }) => (
              <TabsTrigger key={id} value={id}>
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {notice && (
            <Alert
              className="mt-4"
              variant={notice.type === 'error' ? 'destructive' : 'success'}
            >
              <AlertDescription>{notice.message}</AlertDescription>
            </Alert>
          )}

          <TabsContent value="dashboard">
            <Dashboard summary={summary} loading={loading} />
          </TabsContent>
          <TabsContent value="products">
            <Products
              products={products}
              loading={loading}
              onCreate={handlers.createProduct}
              onUpdate={handlers.updateProduct}
              onDelete={handlers.deleteProduct}
            />
          </TabsContent>
          <TabsContent value="customers">
            <Customers
              customers={customers}
              loading={loading}
              onCreate={handlers.createCustomer}
              onDelete={handlers.deleteCustomer}
            />
          </TabsContent>
          <TabsContent value="orders">
            <Orders
              products={products}
              customers={customers}
              orders={orders}
              loading={loading}
              onCreate={handlers.createOrder}
              onDelete={handlers.deleteOrder}
            />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

export default App;
