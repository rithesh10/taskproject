const apiBase = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:3000' : '');
const TOKEN_KEY = 'pastebox_token';

export const auth = {
  getToken: () => window.localStorage.getItem(TOKEN_KEY),
  setToken: (token) => window.localStorage.setItem(TOKEN_KEY, token),
  clearToken: () => window.localStorage.removeItem(TOKEN_KEY),
};

async function request(path, options = {}) {
  const token = auth.getToken();
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${apiBase}${path}`, {
    ...options,
    headers,
  });
  const data = response.status === 204 ? {} : await response.json();
  if (response.status === 401) auth.clearToken();
  if (!response.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body = {}) => request(path, { method: 'POST', body: JSON.stringify(body) }),
  put: (path, body) => request(path, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (path, body) => request(path, { method: 'DELETE', body: JSON.stringify(body) }),
};
