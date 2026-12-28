import React from 'react'
import { useRouteError, isRouteErrorResponse } from 'react-router'

export class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className='min-h-screen bg-[#0b1120] text-slate-100 flex items-center justify-center p-6'>
          <div className='max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center space-y-4 shadow-2xl'>
            <h1 className='text-xl font-bold text-white'>Something went wrong</h1>
            <p className='text-xs text-slate-400'>
              {this.state.error?.message || 'An unexpected application error occurred.'}
            </p>
            <div className='flex justify-center gap-3 pt-2'>
              <button
                type='button'
                onClick={() => window.location.assign('/')}
                className='px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer'
              >
                Go Home
              </button>
              <button
                type='button'
                onClick={() => window.location.reload()}
                className='px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export const RouteErrorFallback = () => {
  const error = useRouteError()
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error?.message || 'An unexpected route error occurred.'

  return (
    <div className='min-h-screen bg-[#0b1120] text-slate-100 flex items-center justify-center p-6'>
      <div className='max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center space-y-4 shadow-2xl'>
        <h1 className='text-xl font-bold text-white'>Unable to Load Page</h1>
        <p className='text-xs text-slate-400'>{message}</p>
        <div className='flex justify-center gap-3 pt-2'>
          <button
            type='button'
            onClick={() => window.location.assign('/dashboard')}
            className='px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer'
          >
            Dashboard
          </button>
          <button
            type='button'
            onClick={() => window.location.reload()}
            className='px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'
          >
            Retry
          </button>
        </div>
      </div>
    </div>
  )
}
