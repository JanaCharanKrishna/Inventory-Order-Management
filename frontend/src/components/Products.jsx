import { Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { useState } from 'react';

import { formatMoney } from './formatters.js';
import { Alert, AlertDescription } from './ui/alert.jsx';
import { Badge } from './ui/badge.jsx';
import { Button } from './ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card.jsx';
import { Input } from './ui/input.jsx';
import { Label } from './ui/label.jsx';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table.jsx';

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
    <section className="grid gap-5 xl:grid-cols-[360px_minmax(0,1fr)]">
      <Card>
        <CardHeader>
          <CardTitle>{editingId ? 'Update Product' : 'Add Product'}</CardTitle>
          <CardDescription>SKU values are normalized and must remain unique.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4" onSubmit={submit}>
            {formError && (
              <Alert variant="destructive">
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            )}

            <div className="grid gap-2">
              <Label htmlFor="product-name">Product name</Label>
              <Input
                id="product-name"
                value={form.name}
                onChange={(event) => updateField('name', event.target.value)}
                required
                maxLength="120"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="product-sku">SKU/code</Label>
              <Input
                id="product-sku"
                value={form.sku}
                onChange={(event) => updateField('sku', event.target.value)}
                required
                maxLength="80"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
              <div className="grid gap-2">
                <Label htmlFor="product-price">Price</Label>
                <Input
                  id="product-price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(event) => updateField('price', event.target.value)}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="product-stock">Stock</Label>
                <Input
                  id="product-stock"
                  type="number"
                  min="0"
                  step="1"
                  value={form.quantity_in_stock}
                  onChange={(event) => updateField('quantity_in_stock', event.target.value)}
                  required
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={loading}>
                {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                <span>{editingId ? 'Save product' : 'Add product'}</span>
              </Button>
              {editingId && (
                <Button variant="outline" type="button" onClick={resetForm}>
                  <X className="h-4 w-4" />
                  <span>Cancel</span>
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Products</CardTitle>
          <CardDescription>{products.length} products in catalog.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead className="w-28">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.length === 0 ? (
                <TableRow>
                  <TableCell colSpan="5" className="py-8 text-center text-muted-foreground">
                    No products yet
                  </TableCell>
                </TableRow>
              ) : products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-semibold">{product.name}</TableCell>
                  <TableCell><Badge variant="outline" className="font-mono">{product.sku}</Badge></TableCell>
                  <TableCell>{formatMoney(product.price)}</TableCell>
                  <TableCell>
                    <Badge variant={product.quantity_in_stock <= 5 ? 'warning' : 'success'}>
                      {product.quantity_in_stock}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button variant="outline" size="icon" type="button" onClick={() => editProduct(product)} title="Edit product">
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="icon" type="button" onClick={() => confirmDelete(product)} title="Delete product" className="text-destructive hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </section>
  );
}

export default Products;
