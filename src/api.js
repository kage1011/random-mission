const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `HTTP ${res.status}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  getState: () => request('/state'),
  updateSettings: (settings) =>
    request('/settings', { method: 'PATCH', body: JSON.stringify(settings) }),
  resetSystem: (mode) =>
    request('/system/reset', { method: 'POST', body: JSON.stringify({ mode }) }),

  // Players
  getPlayer: (userId) => request(`/players/${encodeURIComponent(userId)}`),
  createPlayer: (player) =>
    request('/players', { method: 'POST', body: JSON.stringify(player) }),
  updatePlayer: (userId, player) =>
    request(`/players/${encodeURIComponent(userId)}`, {
      method: 'PUT',
      body: JSON.stringify(player),
    }),
  allocateStat: (userId, stat) =>
    request(`/players/${encodeURIComponent(userId)}/allocate`, {
      method: 'POST',
      body: JSON.stringify({ stat }),
    }),
  deletePlayer: (userId) =>
    request(`/players/${encodeURIComponent(userId)}`, { method: 'DELETE' }),
  importPlayers: (rows, mode) =>
    request('/players/import', {
      method: 'POST',
      body: JSON.stringify({ rows, mode }),
    }),

  // Quests
  createQuest: (quest) =>
    request('/quests', { method: 'POST', body: JSON.stringify(quest) }),
  updateQuest: (id, quest) =>
    request(`/quests/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(quest),
    }),
  deleteQuest: (id) =>
    request(`/quests/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  importQuests: (rows, mode) =>
    request('/quests/import', {
      method: 'POST',
      body: JSON.stringify({ rows, mode }),
    }),
  assignRandomQuest: (userId) =>
    request('/quests/assign-random', {
      method: 'POST',
      body: JSON.stringify({ userId }),
    }),
  completeQuest: (id) =>
    request(`/quests/${encodeURIComponent(id)}/complete`, { method: 'POST' }),
  releaseQuest: (id) =>
    request(`/quests/${encodeURIComponent(id)}/release`, { method: 'POST' }),
};
