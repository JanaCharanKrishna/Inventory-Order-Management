import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { Alert, AlertDescription } from './ui/alert.jsx';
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

const emptyCustomer = {
  full_name: '',
  email: '',
  phone_number: '',
};

function Customers({ customers, loading, onCreate, onDelete }) {
  const [form, setForm] = useState(emptyCustomer);
  const [formError, setFormError] = useState('');

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const validate = () => {
    if (!form.full_name.trim() || !form.email.trim() || !form.phone_number.trim()) {
      return 'Name, email, and phone number are required';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return 'Enter a valid email address';
    }
    if (form.phone_number.trim().length < 3) {
      return 'Phone number is too short';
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
      full_name: form.full_name.trim(),
      email: form.email.trim(),
      phone_number: form.phone_number.trim(),
    });
    if (saved) {
      setForm(emptyCustomer);
      setFormError('');
    }
  };

  const confirmDelete = async (customer) => {
    if (window.confirm(`Delete customer "${customer.full_name}"?`)) {
      await onDelete(customer.id);
    }
  };

  return (
    <section className="grid gap-5 xl:grid-cols-[360px_minmax(0,1fr)]">
      <Card>
        <CardHeader>
          <CardTitle>Add Customer</CardTitle>
          <CardDescription>Email addresses are validated and must be unique.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4" onSubmit={submit}>
            {formError && (
              <Alert variant="destructive">
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            )}

            <div className="grid gap-2">
              <Label htmlFor="customer-name">Full name</Label>
              <Input
                id="customer-name"
                value={form.full_name}
                onChange={(event) => updateField('full_name', event.target.value)}
                required
                maxLength="140"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="customer-email">Email address</Label>
              <Input
                id="customer-email"
                type="email"
                value={form.email}
                onChange={(event) => updateField('email', event.target.value)}
                required
                maxLength="255"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="customer-phone">Phone number</Label>
              <Input
                id="customer-phone"
                value={form.phone_number}
                onChange={(event) => updateField('phone_number', event.target.value)}
                required
                maxLength="40"
              />
            </div>

            <Button type="submit" disabled={loading}>
              <Plus className="h-4 w-4" />
              <span>Add customer</span>
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Customers</CardTitle>
          <CardDescription>{customers.length} customer records.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead className="w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan="4" className="py-8 text-center text-muted-foreground">
                    No customers yet
                  </TableCell>
                </TableRow>
              ) : customers.map((customer) => (
                <TableRow key={customer.id}>
                  <TableCell className="font-semibold">{customer.full_name}</TableCell>
                  <TableCell>{customer.email}</TableCell>
                  <TableCell>{customer.phone_number}</TableCell>
                  <TableCell>
                    <Button variant="outline" size="icon" type="button" onClick={() => confirmDelete(customer)} title="Delete customer" className="text-destructive hover:text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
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

export default Customers;
