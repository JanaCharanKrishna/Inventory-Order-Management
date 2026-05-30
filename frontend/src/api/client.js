const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const detail = data?.detail;
    const message = Array.isArray(detail)
      ? detail.map((item) => item.msg).join(', ')
      : detail || data?.message || response.statusText;
    throw new Error(message);
  }

  return data;
}

export const api = {
  getProducts: () => request('/products'),
  createProduct: (product) => request('/products', {
    method: 'POST',
    body: JSON.stringify(product),
  }),
  updateProduct: (id, product) => request(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(product),
  }),
  deleteProduct: (id) => request(`/products/${id}`, { method: 'DELETE' }),

  getCustomers: () => request('/customers'),
  createCustomer: (customer) => request('/customers', {
    method: 'POST',
    body: JSON.stringify(customer),
  }),
  deleteCustomer: (id) => request(`/customers/${id}`, { method: 'DELETE' }),

  getOrders: () => request('/orders'),
  createOrder: (order) => request('/orders', {
    method: 'POST',
    body: JSON.stringify(order),
  }),
  deleteOrder: (id) => request(`/orders/${id}`, { method: 'DELETE' }),

  getDashboard: () => request('/dashboard/summary'),
};

export { API_BASE_URL };
