import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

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
    <section className="split-layout">
      <form className="surface form-panel" onSubmit={submit}>
        <div className="section-heading">
          <div>
            <h2>Add Customer</h2>
            <p>Email addresses are validated and must be unique.</p>
          </div>
        </div>

        {formError && <p className="form-error">{formError}</p>}

        <label>
          <span>Full name</span>
          <input
            value={form.full_name}
            onChange={(event) => updateField('full_name', event.target.value)}
            required
            maxLength="140"
          />
        </label>
        <label>
          <span>Email address</span>
          <input
            type="email"
            value={form.email}
            onChange={(event) => updateField('email', event.target.value)}
            required
            maxLength="255"
          />
        </label>
        <label>
          <span>Phone number</span>
          <input
            value={form.phone_number}
            onChange={(event) => updateField('phone_number', event.target.value)}
            required
            maxLength="40"
          />
        </label>

        <button className="primary-button" type="submit" disabled={loading}>
          <Plus size={17} />
          <span>Add customer</span>
        </button>
      </form>

      <section className="surface list-panel">
        <div className="section-heading">
          <div>
            <h2>Customers</h2>
            <p>{customers.length} customer records.</p>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th className="actions-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.length === 0 ? (
                <tr>
                  <td colSpan="4" className="empty-cell">No customers yet</td>
                </tr>
              ) : customers.map((customer) => (
                <tr key={customer.id}>
                  <td>{customer.full_name}</td>
                  <td>{customer.email}</td>
                  <td>{customer.phone_number}</td>
                  <td>
                    <button className="icon-button danger" type="button" onClick={() => confirmDelete(customer)} title="Delete customer">
                      <Trash2 size={16} />
                    </button>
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

export default Customers;
