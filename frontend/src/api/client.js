const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || 'API request failed');
  }

  return response.json();
}

export const api = {
  getDashboard(mode) {
    return request(`/dashboard?mode=${mode}`);
  },
  refreshSignals(mode) {
    return request(`/signals/refresh?mode=${mode}`);
  },
  signup(payload) {
    return request('/auth/signup', { method: 'POST', body: JSON.stringify(payload) });
  },
  login(payload) {
    return request('/auth/login', { method: 'POST', body: JSON.stringify(payload) });
  },
  saveTrade(payload) {
    return request('/trades', { method: 'POST', body: JSON.stringify(payload) });
  },
  addJournalEntry(payload) {
    return request('/journal', { method: 'POST', body: JSON.stringify(payload) });
  },
};
