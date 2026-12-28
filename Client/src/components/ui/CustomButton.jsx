import React from 'react'
import { cn } from '../../utils'

const CustomButton = ({ label, onClick, disabled, styles, icon, variant = 'primary' }) => {
  const isOutline = variant === 'outline'

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer shadow-xs disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]',
        isOutline
          ? 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/80 shadow-xs'
          : 'bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-600/20 hover:shadow-lg',
        styles && styles
      )}
    >
      <span>{label}</span>
      {icon && <span className='text-sm'>{icon}</span>}
    </button>
  )
}

export default CustomButton
