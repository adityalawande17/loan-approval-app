const BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || data.details?.join(', ') || 'Request failed');
  return data;
}

export const api = {
  submitApplication: (body) =>
    request('/applications', { method: 'POST', body: JSON.stringify(body) }),

  getApplications: (status, search) => {
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    if (search)  params.set('search', search);
    const qs = params.toString();
    return request(`/applications${qs ? '?' + qs : ''}`);
  },

  updateStatus: (id, status) =>
    request(`/applications/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  getSummary: () => request('/summary'),
};
