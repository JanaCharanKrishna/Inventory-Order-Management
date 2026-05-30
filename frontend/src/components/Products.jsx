import { Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { useState } from 'react';

import { formatMoney } from './formatters.js';

const emptyProduct = {
  name: '',
  sku: '',
  price: '',
  quantity_in_stock: '',
};

function Products({ products, loading, onCreate, onUpdate, onDelete }) {
  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState('');

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const resetForm = () => {
    setForm(emptyProduct);
    setEditingId(null);
    setFormError('');
  };

  const validate = () => {
    if (!form.name.trim() || !form.sku.trim()) {
      return 'Product name and SKU are required';
    }
    if (Number(form.price) < 0 || form.price === '') {
      return 'Price must be zero or greater';
    }
    if (!Number.isInteger(Number(form.quantity_in_stock)) || Number(form.quantity_in_stock) < 0) {
      return 'Stock must be a whole number zero or greater';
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

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      price: Number(form.price),
      quantity_in_stock: Number(form.quantity_in_stock),
    };

    const saved = editingId
      ? await onUpdate(editingId, payload)
      : await onCreate(payload);
    if (saved) {
      resetForm();
    }
  };

  const editProduct = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      sku: product.sku,
      price: String(product.price),
      quantity_in_stock: String(product.quantity_in_stock),
    });
    setFormError('');
  };

  const confirmDelete = async (product) => {
    if (window.confirm(`Delete product "${product.name}"?`)) {
      const deleted = await onDelete(product.id);
      if (deleted && editingId === product.id) {
        resetForm();
      }
    }
  };

  return (
    <section className="split-layout">
      <form className="surface form-panel" onSubmit={submit}>
        <div className="section-heading">
          <div>
            <h2>{editingId ? 'Update Product' : 'Add Product'}</h2>
            <p>SKU values are normalized and must remain unique.</p>
          </div>
        </div>

        {formError && <p className="form-error">{formError}</p>}

        <label>
          <span>Product name</span>
          <input
            value={form.name}
            onChange={(event) => updateField('name', event.target.value)}
            required
            maxLength="120"
          />
        </label>

        <label>
          <span>SKU/code</span>
          <input
            value={form.sku}
            onChange={(event) => updateField('sku', event.target.value)}
            required
            maxLength="80"
          />
        </label>

        <div className="field-row">
          <label>
            <span>Price</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={(event) => updateField('price', event.target.value)}
              required
            />
          </label>
          <label>
            <span>Stock</span>
            <input
              type="number"
              min="0"
              step="1"
              value={form.quantity_in_stock}
              onChange={(event) => updateField('quantity_in_stock', event.target.value)}
              required
            />
          </label>
        </div>

        <div className="button-row">
          <button className="primary-button" type="submit" disabled={loading}>
            {editingId ? <Save size={17} /> : <Plus size={17} />}
            <span>{editingId ? 'Save product' : 'Add product'}</span>
          </button>
          {editingId && (
            <button className="secondary-button" type="button" onClick={resetForm}>
              <X size={17} />
              <span>Cancel</span>
            </button>
          )}
        </div>
      </form>

      <section className="surface list-panel">
        <div className="section-heading">
          <div>
            <h2>Products</h2>
            <p>{products.length} products in catalog.</p>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>SKU</th>
                <th>Price</th>
                <th>Stock</th>
                <th className="actions-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td colSpan="5" className="empty-cell">No products yet</td>
                </tr>
              ) : products.map((product) => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td><span className="code">{product.sku}</span></td>
                  <td>{formatMoney(product.price)}</td>
                  <td>
                    <span className={`stock-pill ${product.quantity_in_stock <= 5 ? 'low' : ''}`}>
                      {product.quantity_in_stock}
                    </span>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button className="icon-button" type="button" onClick={() => editProduct(product)} title="Edit product">
                        <Pencil size={16} />
                      </button>
                      <button className="icon-button danger" type="button" onClick={() => confirmDelete(product)} title="Delete product">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  );
}

export default Products;
