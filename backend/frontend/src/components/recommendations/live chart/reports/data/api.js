const BASE = '/api'

async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Unknown error' }))
    throw new Error(err.detail || `HTTP ${res.status}`)
  }
  return res.json()
}

async function get(path) {
  const res = await fetch(`${BASE}${path}`)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

export const api = {
  chat: (message, history = [], context = null) =>
    post('/chat', { message, history, context }),

  analyzeIncident: (data) =>
    post('/analyze-incident', data),

  generateReport: (data) =>
    post('/generate-report', data),

  detectAnomalies: (data) =>
    post('/detect-anomalies', data),

  cityStatus: () =>
    get('/city-status'),
}