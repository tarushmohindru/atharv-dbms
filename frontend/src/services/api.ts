const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api';

export type Role = 'ADMIN' | 'MANAGER' | 'SUPPLIER';

export interface SessionUser {
  userId: number;
  name: string;
  email: string;
  role: Role;
  supplierId: number | null;
}

export interface Session {
  token: string;
  user: SessionUser;
}

let authToken = localStorage.getItem('scm_token');

export function setAuthToken(token: string | null) {
  authToken = token;
  if (token) localStorage.setItem('scm_token', token);
  else localStorage.removeItem('scm_token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...options.headers
    }
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: response.statusText }));
    throw new Error(error.message ?? error.error ?? 'Request failed');
  }

  return response.json();
}

export const api = {
  login: (email: string, password: string) =>
    request<Session>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),
  dashboard: () => request<Record<string, unknown>>('/analytics/dashboard'),
  reports: () => request<Record<string, unknown>>('/analytics/reports'),
  inventory: (search = '') => request<any[]>(`/inventory${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  adjustInventory: (payload: unknown) =>
    request('/inventory/adjust', {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),
  products: () => request<any[]>('/products'),
  warehouses: () => request<any[]>('/warehouses'),
  customers: () => request<any[]>('/customers'),
  orders: () => request<any[]>('/orders'),
  createOrder: (payload: unknown) =>
    request('/orders', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  updateOrderStatus: (orderId: number, status: string) =>
    request(`/orders/${orderId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    }),
  shipments: () => request<any[]>('/shipments'),
  updateShipment: (shipmentId: number, payload: unknown) =>
    request(`/shipments/${shipmentId}/status`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),
  supplierPortal: () => request<any>('/suppliers/portal'),
  updateAvailability: (payload: unknown) =>
    request('/suppliers/availability', {
      method: 'PUT',
      body: JSON.stringify(payload)
    })
};
