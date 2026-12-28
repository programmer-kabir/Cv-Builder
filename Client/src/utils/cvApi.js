import { useAuthStore } from '../store/useAuthStore'

const BASE_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:5000'

const authHeaders = () => {
  const token = useAuthStore.getState().token
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

const handleResponse = async (res, fallbackError) => {
  if (res.status === 401) {
    useAuthStore.getState().logout()
    throw new Error('Session expired. Please sign in again.')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.message || fallbackError)
  }
  return data
}

// GET — Public CV fetch (no token required for share link)
export const fetchPublicCVById = async (id) => {
  const res = await fetch(`${BASE_URL}/api/cvs/public/${id}`)
  if (!res.ok) throw new Error('Failed to fetch public CV')
  return res.json()
}

// GET — All CVs for authenticated user
export const fetchAllCVs = async () => {
  const res = await fetch(`${BASE_URL}/api/cvs`, { headers: authHeaders() })
  return handleResponse(res, 'Failed to fetch CVs')
}

// POST — Save new CV
export const saveCV = async (cvData) => {
  const res = await fetch(`${BASE_URL}/api/cvs`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(cvData),
  })
  return handleResponse(res, 'Failed to save CV')
}

// PUT — Update existing CV
export const updateCV = async (id, cvData) => {
  const res = await fetch(`${BASE_URL}/api/cvs/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(cvData),
  })
  return handleResponse(res, 'Failed to update CV')
}

// DELETE — Delete CV
export const deleteCV = async (id) => {
  const res = await fetch(`${BASE_URL}/api/cvs/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  })
  return handleResponse(res, 'Failed to delete CV')
}
