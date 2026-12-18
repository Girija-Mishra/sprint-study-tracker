const API_URL = 'http://localhost:5000/api/sessions'

async function sendRequest(url, options = {}) {
  const response = await fetch(url, options)
  const result = await response.json().catch(() => null)

  if (!response.ok || result?.success === false) {
    throw new Error(
      result?.message || `Request failed with status ${response.status}`,
    )
  }

  return result
}

export function getSessions() {
  return sendRequest(API_URL)
}

export function createSession(sessionData) {
  return sendRequest(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(sessionData),
  })
}

export function updateSession(id, sessionData) {
  return sendRequest(`${API_URL}/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(sessionData),
  })
}

export function deleteSession(id) {
  return sendRequest(`${API_URL}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}