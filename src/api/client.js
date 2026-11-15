// Small fetch wrapper for the TixHub REST API (server/).
// In development Vite proxies /api to http://localhost:5000 (see vite.config.js).
import { readJson, removeItem, storageKeys, writeText } from '../storage/prototypeStorage';

const BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function getSession() {
  const session = readJson(storageKeys.authSession, null);
  return session?.isLoggedIn && session?.token ? session : null;
}

export function getToken() {
  return getSession()?.token || '';
}

export async function api(path, { method = 'GET', body, auth = false, formData } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (auth && !token) throw new ApiError('Please log in to continue.', 401, 'NO_SESSION');
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: formData || (body !== undefined ? JSON.stringify(body) : undefined),
    });
  } catch {
    throw new ApiError('Cannot reach the TixHub server. Check that the backend is running and try again.', 0, 'NETWORK');
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && data.code === 'SESSION_EXPIRED') {
      removeItem(storageKeys.authSession);
      writeText(storageKeys.authSessionExpired, 'true');
    }
    throw new ApiError(data.message || `Request failed (${response.status}).`, response.status, data.code);
  }
  return data;
}

export const authApi = {
  login: (email, password) => api('/auth/login', { method: 'POST', body: { email, password } }),
  register: (payload) => api('/auth/register', { method: 'POST', body: payload }),
  me: () => api('/auth/me', { auth: true }),
};

export const eventsApi = {
  list: () => api('/events'),
  listings: (eventId) => api(`/events/${encodeURIComponent(eventId)}/tickets`),
  priceSuggestion: (eventId) => api(`/events/${encodeURIComponent(eventId)}/price-suggestion`),
};

export const sellersApi = {
  list: () => api('/sellers'),
  get: (sellerId) => api(`/sellers/${encodeURIComponent(sellerId)}`),
};

export const ticketsApi = {
  create: (formData) => api('/tickets', { method: 'POST', formData, auth: true }),
  mine: () => api('/tickets/mine', { auth: true }),
  withdraw: (id) => api(`/tickets/${encodeURIComponent(id)}/withdraw`, { method: 'PATCH', auth: true }),
};

export const ordersApi = {
  create: (payload) => api('/orders', { method: 'POST', body: payload, auth: true }),
  mine: () => api('/orders/mine', { auth: true }),
  setStatus: (reference, status) => api(`/orders/${encodeURIComponent(reference)}/status`, { method: 'PATCH', body: { status }, auth: true }),
};

export const reviewsApi = {
  create: (payload) => api('/reviews', { method: 'POST', body: payload, auth: true }),
};

export const accountApi = {
  get: () => api('/account', { auth: true }),
  update: (payload) => api('/account', { method: 'PATCH', body: payload, auth: true }),
  uploadAvatar: (file) => {
    const data = new FormData();
    data.append('photo', file);
    return api('/account/avatar', { method: 'POST', formData: data, auth: true });
  },
  changePassword: (currentPassword, newPassword) => api('/account/password', { method: 'PATCH', body: { currentPassword, newPassword }, auth: true }),
  updateSettings: (settings) => api('/account/settings', { method: 'PATCH', body: settings, auth: true }),
  paymentCards: () => api('/account/payment-cards', { auth: true }),
  emails: () => api('/account/emails', { auth: true }),
  remove: (password) => api('/account', { method: 'DELETE', body: { password }, auth: true }),
};
