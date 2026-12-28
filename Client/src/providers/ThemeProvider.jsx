import React, { useEffect } from 'react'
import { ConfigProvider, theme } from 'antd'

const ThemeProvider = ({ children }) => {
  useEffect(() => {
    const root = document.documentElement
    root.classList.add('dark')
    root.classList.remove('light')
    localStorage.setItem('cv_theme', 'dark')
  }, [])

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: '#2563eb',
          colorBgBase: '#0b1120',
          colorBgContainer: '#0f172a',
          colorBgElevated: '#131d33',
          colorBorder: '#1e293b',
          colorBorderSecondary: '#1e293b',
          colorText: '#f8fafc',
          colorTextSecondary: '#94a3b8',
          borderRadius: 10,
        },
      }}
    >
      <div className='min-h-screen bg-[#0b1120] text-[#f8fafc]'>
        {children}
      </div>
    </ConfigProvider>
  )
}

export default ThemeProvider
