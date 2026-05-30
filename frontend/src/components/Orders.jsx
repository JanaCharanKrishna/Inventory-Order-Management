import { Plus, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';

import { formatDate, formatMoney } from './formatters.js';

const emptyItem = { product_id: '', quantity: 1 };

function Orders({ products, customers, orders, loading, onCreate, onDelete }) {
  const [customerId, setCustomerId] = useState('');
  const [items, setItems] = useState([emptyItem]);
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [formError, setFormError] = useState('');

  const productsById = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products],
  );
  const selectedOrder = orders.find((order) => order.id === Number(selectedOrderId)) || orders[0];

  const estimatedTotal = items.reduce((total, item) => {
    const product = productsById.get(Number(item.product_id));
    return total + (product ? Number(product.price) * Number(item.quantity || 0) : 0);
  }, 0);

  const updateItem = (index, field, value) => {
    setItems((current) => current.map((item, itemIndex) => (
      itemIndex === index ? { ...item, [field]: value } : item
    )));
  };

  const addItem = () => setItems((current) => [...current, { ...emptyItem }]);
  const removeItem = (index) => setItems((current) => current.filter((_, itemIndex) => itemIndex !== index));

  const validate = () => {
    if (!customerId) {
      return 'Select a customer';
    }
    if (items.length === 0) {
      return 'Add at least one product';
    }
    const requested = new Map();
    for (const item of items) {
      const productId = Number(item.product_id);
      const quantity = Number(item.quantity);
      if (!productId || !Number.isInteger(quantity) || quantity <= 0) {
        return 'Each order item needs a product and a positive whole-number quantity';
      }
      requested.set(productId, (requested.get(productId) || 0) + quantity);
    }
    for (const [productId, quantity] of requested.entries()) {
      const product = productsById.get(productId);
      if (!product) {
        return 'Selected product was not found';
      }
      if (quantity > product.quantity_in_stock) {
        return `${product.name} has only ${product.quantity_in_stock} units available`;
      }
    }
    return '';
  };

  const submit = async (event) => {
    event.preventDefault();
    const error = validate();
    if (error) {
      setFormError(error);
      return;
    }
    const saved = await onCreate({
      customer_id: Number(customerId),
      items: items.map((item) => ({
        product_id: Number(item.product_id),
        quantity: Number(item.quantity),
      })),
    });
    if (saved) {
      setCustomerId('');
      setItems([{ ...emptyItem }]);
      setFormError('');
    }
  };

  const confirmDelete = async (order) => {
    if (window.confirm(`Cancel order #${order.id}? Stock will be restored for active products.`)) {
      const deleted = await onDelete(order.id);
      if (deleted && selectedOrderId === String(order.id)) {
        setSelectedOrderId('');
      }
    }
  };

  return (
    <section className="section-stack">
      <form className="surface" onSubmit={submit}>
        <div className="section-heading">
          <div>
            <h2>Create Order</h2>
            <p>The backend calculates totals and rejects orders with insufficient inventory.</p>
          </div>
          <strong className="total-preview">{formatMoney(estimatedTotal)}</strong>
        </div>

        {formError && <p className="form-error">{formError}</p>}

        <label>
          <span>Customer</span>
          <select value={customerId} onChange={(event) => setCustomerId(event.target.value)} required>
            <option value="">Select customer</option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>{customer.full_name} - {customer.email}</option>
            ))}
          </select>
        </label>

        <div className="order-items">
          {items.map((item, index) => {
            const product = productsById.get(Number(item.product_id));
            return (
              <div className="order-item-row" key={`${index}-${item.product_id || 'new'}`}>
                <label>
                  <span>Product</span>
                  <select
                    value={item.product_id}
                    onChange={(event) => updateItem(index, 'product_id', event.target.value)}
                    required
                  >
                    <option value="">Select product</option>
                    {products.map((productOption) => (
                      <option key={productOption.id} value={productOption.id}>
                        {productOption.name} ({productOption.sku}) - {productOption.quantity_in_stock} in stock
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>Quantity</span>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={item.quantity}
                    onChange={(event) => updateItem(index, 'quantity', event.target.value)}
                    required
                  />
                </label>
                <div className="item-subtotal">
                  <span>Line</span>
                  <strong>{formatMoney(product ? Number(product.price) * Number(item.quantity || 0) : 0)}</strong>
                </div>
                {items.length > 1 && (
                  <button className="icon-button danger" type="button" onClick={() => removeItem(index)} title="Remove item">
                    <X size={16} />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="button-row">
          <button className="secondary-button" type="button" onClick={addItem}>
            <Plus size={17} />
            <span>Add line</span>
          </button>
          <button className="primary-button" type="submit" disabled={loading || products.length === 0 || customers.length === 0}>
            <Plus size={17} />
            <span>Create order</span>
          </button>
        </div>
      </form>

      <section className="surface">
        <div className="section-heading">
          <div>
            <h2>Orders</h2>
            <p>{orders.length} orders recorded.</p>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th className="actions-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td colSpan="5" className="empty-cell">No orders yet</td>
                </tr>
              ) : orders.map((order) => (
                <tr key={order.id} className={selectedOrder?.id === order.id ? 'selected-row' : ''}>
                  <td>
                    <button className="link-button" type="button" onClick={() => setSelectedOrderId(String(order.id))}>
                      #{order.id}
                    </button>
                  </td>
                  <td>{order.customer_name}</td>
                  <td>{formatDate(order.created_at)}</td>
                  <td>{formatMoney(order.total_amount)}</td>
                  <td>
                    <button className="icon-button danger" type="button" onClick={() => confirmDelete(order)} title="Cancel order">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {selectedOrder && (
        <section className="surface">
          <div className="section-heading">
            <div>
              <h2>Order #{selectedOrder.id}</h2>
              <p>{selectedOrder.customer_name} - {selectedOrder.customer_email}</p>
            </div>
            <strong className="total-preview">{formatMoney(selectedOrder.total_amount)}</strong>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Unit price</th>
                  <th>Quantity</th>
                  <th>Line total</th>
                </tr>
              </thead>
              <tbody>
                {selectedOrder.items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.product_name}</td>
                    <td><span className="code">{item.product_sku}</span></td>
                    <td>{formatMoney(item.unit_price)}</td>
                    <td>{item.quantity}</td>
                    <td>{formatMoney(item.line_total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </section>
  );
}

export default Orders;
