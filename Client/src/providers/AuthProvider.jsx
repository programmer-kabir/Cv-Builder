import React, { useEffect } from 'react'
import { useAuthStore } from '../store/useAuthStore'
import { fetchCurrentUser } from '../utils/authApi'

const AuthProvider = ({ children }) => {
  useEffect(() => {
    const verifySession = async () => {
      const { token, login, logout, setAuthLoading } = useAuthStore.getState()
      if (!token) {
        setAuthLoading(false)
        return
      }

      try {
        const user = await fetchCurrentUser(token)
        login(user, token)
      } catch {
        logout()
      }
    }

    verifySession()
  }, [])

  return <>{children}</>
}

export default AuthProvider
