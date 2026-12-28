import { useAuthStore } from '../store/useAuthStore'
import { Navigate } from 'react-router'
import { Spin } from 'antd'

const PrivateRoute = ({ children }) => {
  const token = useAuthStore(state => state.token)
  const authLoading = useAuthStore(state => state.authLoading)

  if (authLoading) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-[#0f172a]'>
        <Spin size='large' />
      </div>
    )
  }

  return token ? children : <Navigate to='/authentication' replace />
}

export default PrivateRoute
