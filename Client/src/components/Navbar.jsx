import React from 'react'
import { logoutUser } from '../utils/authApi'
import { Tooltip } from 'antd'
import { useAuthStore } from '../store/useAuthStore'
import { LogoutOutlined, FileTextOutlined, LoginOutlined } from '@ant-design/icons'
import { Link, NavLink, useLocation, useNavigate } from 'react-router'

const Navbar = () => {
  const { user } = useAuthStore()
  const location = useLocation()
  const navigate = useNavigate()
  const pathSegments = location.pathname
    .split('/')
    .filter(segment => segment !== '')

  const handleLogout = () => {
    logoutUser()
    navigate('/authentication')
  }

  const userInitial = (user?.name || user?.email || 'U').charAt(0).toUpperCase()
  const subBreadcrumbs =
    pathSegments[0] === 'preview' ? ['preview'] : pathSegments.slice(1)

  return (
    <div className='flex justify-between items-center py-2'>
      {/* Brand & Breadcrumb path */}
      <div className='flex items-center gap-3 sm:gap-4 min-w-0'>
        <Link to='/' className='flex items-center gap-2 group shrink-0'>
          <div className='w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform'>
            <FileTextOutlined className='text-sm' />
          </div>
          <span className='font-bold text-base tracking-tight text-white hidden sm:inline'>
            CV<span className='text-blue-500'>Builder</span>
          </span>
        </Link>

        <span className='text-slate-700 hidden sm:inline'>/</span>

        {/* Breadcrumbs */}
        <div className='flex items-center gap-1.5 sm:gap-2 text-xs font-semibold min-w-0'>
          <NavLink
            to='/dashboard'
            end
            className={({ isActive }) =>
              `px-2.5 py-1 rounded-lg transition-colors shrink-0 ${
                isActive
                  ? 'bg-blue-950/60 text-blue-400 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`
            }
          >
            Dashboard
          </NavLink>

          {subBreadcrumbs.map((segment, idx) => (
            <React.Fragment key={idx}>
              <span className='text-slate-700'>/</span>
              <span className='px-2 py-0.5 rounded text-slate-200 uppercase tracking-wide font-medium truncate'>
                {segment.replace('-', ' ')}
              </span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Right controls */}
      <div className='flex items-center gap-3 shrink-0'>
        {user ? (
          <div className='flex items-center gap-2.5'>
            {user.photo ? (
              <img
                src={user.photo}
                referrerPolicy='no-referrer'
                alt='avatar'
                className='w-7 h-7 rounded-full border border-slate-700 object-cover'
              />
            ) : (
              <div className='w-7 h-7 rounded-full bg-blue-600/20 border border-blue-500/40 text-blue-400 flex items-center justify-center text-xs font-bold'>
                {userInitial}
              </div>
            )}
            <span className='text-xs font-semibold text-slate-300 hidden md:inline truncate max-w-[140px]'>
              {user.name || user.email}
            </span>
            <Tooltip title='Sign Out'>
              <button
                type='button'
                onClick={handleLogout}
                aria-label='Sign Out'
                className='p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition-colors cursor-pointer text-xs'
              >
                <LogoutOutlined />
              </button>
            </Tooltip>
          </div>
        ) : (
          <Link
            to='/authentication'
            className='inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors'
          >
            <LoginOutlined />
            <span>Sign In</span>
          </Link>
        )}
      </div>
    </div>
  )
}

export default Navbar
