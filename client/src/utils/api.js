const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.feedback || data.error || 'Request failed');
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  startSession: (teamName) =>
    request('/session/start', {
      method: 'POST',
      body: JSON.stringify({ teamName }),
    }),
  getStatus: (sessionId) => request(`/session/${sessionId}/status`),
  verifyStage: (stageId, sessionId, answer) =>
    request(`/stage/${stageId}/verify`, {
      method: 'POST',
      body: JSON.stringify({ sessionId, answer }),
    }),
  requestHint: (stageId, sessionId) =>
    request(`/stage/${stageId}/hint`, {
      method: 'POST',
      body: JSON.stringify({ sessionId }),
    }),
  runSqli: (sessionId, query) =>
    request('/stage/3/sqli', {
      method: 'POST',
      body: JSON.stringify({ sessionId, query }),
    }),
  runTerminal: (sessionId, command) =>
    request('/stage/4/terminal', {
      method: 'POST',
      body: JSON.stringify({ sessionId, command }),
    }),
  getAdminSessions: () => request('/admin/sessions'),
  resetAdminSessions: () => request('/admin/reset', { method: 'POST' }),
};
