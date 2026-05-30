import { AlertTriangle, Boxes, ClipboardList, Users } from 'lucide-react';

import { formatMoney } from './formatters.js';

function Dashboard({ summary, loading }) {
  const lowStockProducts = summary?.low_stock_products || [];

  return (
    <section className="section-stack">
      <div className="metric-grid">
        <div className="metric">
          <Boxes size={22} />
          <span>Total products</span>
          <strong>{loading && !summary ? '...' : summary?.total_products ?? 0}</strong>
        </div>
        <div className="metric">
          <Users size={22} />
          <span>Total customers</span>
          <strong>{loading && !summary ? '...' : summary?.total_customers ?? 0}</strong>
        </div>
        <div className="metric">
          <ClipboardList size={22} />
          <span>Total orders</span>
          <strong>{loading && !summary ? '...' : summary?.total_orders ?? 0}</strong>
        </div>
        <div className="metric warning">
          <AlertTriangle size={22} />
          <span>Low stock products</span>
          <strong>{loading && !summary ? '...' : summary?.low_stock_count ?? 0}</strong>
        </div>
      </div>

      <section className="surface">
        <div className="section-heading">
          <div>
            <h2>Low Stock</h2>
            <p>Products at or below the backend threshold of 5 units.</p>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Price</th>
                <th>Stock</th>
              </tr>
            </thead>
            <tbody>
              {lowStockProducts.length === 0 ? (
                <tr>
                  <td colSpan="4" className="empty-cell">No low stock products</td>
                </tr>
              ) : lowStockProducts.map((product) => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td><span className="code">{product.sku}</span></td>
                  <td>{formatMoney(product.price)}</td>
                  <td><span className="stock-pill low">{product.quantity_in_stock}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  );
}

export default Dashboard;
