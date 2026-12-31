const BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message)
    this.status = status
  }
}

export function apiUrl(path, params = {}) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value === '' || value === null || value === undefined) return
    if (Array.isArray(value)) value.forEach((item) => query.append(key, item))
    else query.append(key, value)
  })
  const text = query.toString()
  return `${BASE_URL}/api${path}${text ? `?${text}` : ''}`
}

async function request(url, options) {
  let response
  try {
    response = await fetch(url, options)
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError('The EduLogic server is not responding. Check that the backend is running, then try again.')
  }
  const isJson = response.headers.get('content-type')?.includes('application/json')
  if (!isJson) {
    throw new ApiError(
      'The EduLogic server could not be reached at this address. Check that the backend is running and that VITE_API_URL is set.',
      response.status,
    )
  }
  const body = await response.json()
  if (!response.ok) {
    const detail = typeof body.detail === 'string' ? body.detail : 'One of the values is outside its allowed range.'
    throw new ApiError(detail, response.status)
  }
  return body
}

export const getJson = (path, params, signal) => request(apiUrl(path, params), { signal })

export const postJson = (path, body, signal) =>
  request(apiUrl(path), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  })

export function importDataset(file) {
  const form = new FormData()
  form.append('file', file)
  return request(apiUrl('/dataset/import'), { method: 'POST', body: form })
}
