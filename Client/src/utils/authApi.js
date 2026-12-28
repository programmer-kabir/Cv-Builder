import { useAuthStore } from '../store/useAuthStore'

const BASE_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:5000'

export const registerUser = async ({ name, email, password }) => {
  const res = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  })
  const data = await res.json()
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Registration failed')
  }
  useAuthStore.getState().login(data.user, data.token)
  return data
}

export const loginUser = async ({ email, password }) => {
  const res = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  const data = await res.json()
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Login failed')
  }
  useAuthStore.getState().login(data.user, data.token)
  return data
}

export const requestPasswordReset = async email => {
  const res = await fetch(`${BASE_URL}/api/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  })
  const data = await res.json()
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Failed to request password reset')
  }
  return data
}

export const confirmPasswordReset = async ({ email, code, newPassword }) => {
  const res = await fetch(`${BASE_URL}/api/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, code, newPassword }),
  })
  const data = await res.json()
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Password reset failed')
  }
  useAuthStore.getState().login(data.user, data.token)
  return data
}

export const fetchCurrentUser = async token => {
  const res = await fetch(`${BASE_URL}/api/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
  const data = await res.json()
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Session expired')
  }
  return data.user
}

export const logoutUser = () => {
  useAuthStore.getState().logout()
}
