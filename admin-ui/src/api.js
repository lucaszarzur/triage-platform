const BASE = '/admin/api'

export const getTemplates = () => fetch(`${BASE}/templates`).then(r => r.json())
export const getConfig    = () => fetch(`${BASE}/config`).then(r => r.json())

export const activateTemplate = (id) =>
  fetch(`${BASE}/templates/${id}/ativar`, { method: 'POST' })

export const saveTemplate = (id, data) =>
  fetch(`${BASE}/templates/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(r => r.json())

export const createTemplate = (data) =>
  fetch(`${BASE}/templates`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(r => r.ok ? r.json() : r.text().then(t => Promise.reject(t)))
