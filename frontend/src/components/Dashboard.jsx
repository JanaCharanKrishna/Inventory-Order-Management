import { AlertTriangle, Boxes, ClipboardList, Users } from 'lucide-react';

import { formatMoney } from './formatters.js';
import { Badge } from './ui/badge.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card.jsx';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table.jsx';

function Dashboard({ summary, loading }) {
  const lowStockProducts = summary?.low_stock_products || [];

  return (
    <section className="grid gap-5">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Metric icon={Boxes} label="Total products" value={loading && !summary ? '...' : summary?.total_products ?? 0} />
        <Metric icon={Users} label="Total customers" value={loading && !summary ? '...' : summary?.total_customers ?? 0} />
        <Metric icon={ClipboardList} label="Total orders" value={loading && !summary ? '...' : summary?.total_orders ?? 0} />
        <Metric icon={AlertTriangle} label="Low stock products" value={loading && !summary ? '...' : summary?.low_stock_count ?? 0} tone="warning" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Low Stock</CardTitle>
          <CardDescription>Products at or below the backend threshold of 5 units.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lowStockProducts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan="4" className="py-8 text-center text-muted-foreground">
                    No low stock products
                  </TableCell>
                </TableRow>
              ) : lowStockProducts.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-semibold">{product.name}</TableCell>
                  <TableCell><Badge variant="outline" className="font-mono">{product.sku}</Badge></TableCell>
                  <TableCell>{formatMoney(product.price)}</TableCell>
                  <TableCell><Badge variant="warning">{product.quantity_in_stock}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </section>
  );
}

function Metric({ icon: Icon, label, value, tone = 'default' }) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="grid gap-5 p-5">
        <div className="flex items-center justify-between">
          <div className={`rounded-md p-2 ${tone === 'warning' ? 'bg-amber-50 text-amber-700' : 'bg-teal-50 text-teal-700'}`}>
            <Icon className="h-5 w-5" />
          </div>
          <span className="text-xs font-black uppercase text-muted-foreground">{label}</span>
        </div>
        <strong className="font-display text-3xl font-bold tracking-normal">{value}</strong>
      </CardContent>
    </Card>
  );
}

export default Dashboard;
