import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useCVStore } from './useCVStore'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      authLoading: true,

      login: (user, token) => set({ user, token, authLoading: false }),
      logout: () => {
        useCVStore.getState().reset()
        set({ user: null, token: null, authLoading: false })
      },
      setAuthLoading: authLoading => set({ authLoading }),

      isAuthenticated: () => !!get().token,
    }),
    {
      name: 'auth-storage',
      partialize: state => ({ user: state.user, token: state.token }),
    }
  )
)
