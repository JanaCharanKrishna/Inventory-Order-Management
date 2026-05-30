import { Plus, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';

import { formatDate, formatMoney } from './formatters.js';
import { Alert, AlertDescription } from './ui/alert.jsx';
import { Badge } from './ui/badge.jsx';
import { Button } from './ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card.jsx';
import { Input } from './ui/input.jsx';
import { Label } from './ui/label.jsx';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select.jsx';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table.jsx';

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
    <section className="grid gap-5">
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle>Create Order</CardTitle>
            <CardDescription>The backend calculates totals and rejects insufficient inventory.</CardDescription>
          </div>
          <Badge variant="success" className="w-fit px-3 py-1 text-sm">
            {formatMoney(estimatedTotal)}
          </Badge>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4" onSubmit={submit}>
            {formError && (
              <Alert variant="destructive">
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            )}

            <div className="grid gap-2">
              <Label>Customer</Label>
              <Select value={customerId} onValueChange={setCustomerId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select customer" />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((customer) => (
                    <SelectItem key={customer.id} value={String(customer.id)}>
                      {customer.full_name} - {customer.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-3">
              {items.map((item, index) => {
                const product = productsById.get(Number(item.product_id));
                return (
                  <div
                    className="grid gap-3 rounded-lg border bg-white/70 p-3 md:grid-cols-[minmax(220px,1fr)_130px_120px_40px] md:items-end"
                    key={`${index}-${item.product_id || 'new'}`}
                  >
                    <div className="grid gap-2">
                      <Label>Product</Label>
                      <Select
                        value={item.product_id}
                        onValueChange={(value) => updateItem(index, 'product_id', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select product" />
                        </SelectTrigger>
                        <SelectContent>
                          {products.map((productOption) => (
                            <SelectItem key={productOption.id} value={String(productOption.id)}>
                              {productOption.name} ({productOption.sku}) - {productOption.quantity_in_stock} in stock
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor={`order-quantity-${index}`}>Quantity</Label>
                      <Input
                        id={`order-quantity-${index}`}
                        type="number"
                        min="1"
                        step="1"
                        value={item.quantity}
                        onChange={(event) => updateItem(index, 'quantity', event.target.value)}
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <span className="text-sm font-bold text-muted-foreground">Line</span>
                      <strong className="flex h-10 items-center rounded-md border bg-muted px-3 text-sm">
                        {formatMoney(product ? Number(product.price) * Number(item.quantity || 0) : 0)}
                      </strong>
                    </div>
                    {items.length > 1 && (
                      <Button variant="outline" size="icon" type="button" onClick={() => removeItem(index)} title="Remove item" className="text-destructive hover:text-destructive">
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="outline" type="button" onClick={addItem}>
                <Plus className="h-4 w-4" />
                <span>Add line</span>
              </Button>
              <Button type="submit" disabled={loading || products.length === 0 || customers.length === 0}>
                <Plus className="h-4 w-4" />
                <span>Create order</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Orders</CardTitle>
          <CardDescription>{orders.length} orders recorded.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Total</TableHead>
                <TableHead className="w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan="5" className="py-8 text-center text-muted-foreground">
                    No orders yet
                  </TableCell>
                </TableRow>
              ) : orders.map((order) => (
                <TableRow key={order.id} className={selectedOrder?.id === order.id ? 'bg-accent/55' : ''}>
                  <TableCell>
                    <Button variant="link" className="h-auto p-0 font-black" type="button" onClick={() => setSelectedOrderId(String(order.id))}>
                      #{order.id}
                    </Button>
                  </TableCell>
                  <TableCell className="font-semibold">{order.customer_name}</TableCell>
                  <TableCell>{formatDate(order.created_at)}</TableCell>
                  <TableCell>{formatMoney(order.total_amount)}</TableCell>
                  <TableCell>
                    <Button variant="outline" size="icon" type="button" onClick={() => confirmDelete(order)} title="Cancel order" className="text-destructive hover:text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {selectedOrder && (
        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <CardTitle>Order #{selectedOrder.id}</CardTitle>
              <CardDescription>{selectedOrder.customer_name} - {selectedOrder.customer_email}</CardDescription>
            </div>
            <Badge variant="success" className="w-fit px-3 py-1 text-sm">
              {formatMoney(selectedOrder.total_amount)}
            </Badge>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>Unit price</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Line total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {selectedOrder.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-semibold">{item.product_name}</TableCell>
                    <TableCell><Badge variant="outline" className="font-mono">{item.product_sku}</Badge></TableCell>
                    <TableCell>{formatMoney(item.unit_price)}</TableCell>
                    <TableCell>{item.quantity}</TableCell>
                    <TableCell>{formatMoney(item.line_total)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </section>
  );
}

export default Orders;
