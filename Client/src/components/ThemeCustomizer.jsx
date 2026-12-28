import { useCVStore } from '../store/useCVStore'
import { Select } from 'antd'

const fonts = [
  { label: 'Inter (Modern Clean)', value: 'inter' },
  { label: 'Poppins (Geometric)', value: 'poppins' },
  { label: 'Lora (Classic Serif)', value: 'lora' },
  { label: 'System Sans', value: 'sans-serif' },
  { label: 'System Serif', value: 'serif' },
]

const palettePresets = [
  { name: 'Royal Blue', primary: '#1e293b', accent: '#2563eb' },
  { name: 'Emerald Slate', primary: '#0f172a', accent: '#059669' },
  { name: 'Indigo Creative', primary: '#1e293b', accent: '#4f46e5' },
  { name: 'Navy & Gold', primary: '#0f172a', accent: '#d97706' },
  { name: 'Nordic Teal', primary: '#18181b', accent: '#0f766e' },
  { name: 'Charcoal Rose', primary: '#18181b', accent: '#e11d48' },
]

const ThemeCustomizer = () => {
  const { colorTheme, font, setColorTheme, setFont } = useCVStore()

  return (
    <div className='space-y-4'>
      {/* Curated Palettes */}
      <div className='space-y-2'>
        <p className='font-medium text-xs text-slate-300'>Quick Color Presets</p>
        <div className='grid grid-cols-2 gap-2'>
          {palettePresets.map(preset => {
            const isActive =
              colorTheme.primary?.toLowerCase() === preset.primary &&
              colorTheme.accent?.toLowerCase() === preset.accent
            return (
              <button
                key={preset.name}
                type='button'
                onClick={() => setColorTheme({ primary: preset.primary, accent: preset.accent })}
                className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-[11px] font-medium cursor-pointer transition-all text-left ${
                  isActive
                    ? 'border-blue-500 bg-blue-950/60 text-white'
                    : 'border-slate-800 bg-slate-800/50 text-slate-300 hover:border-slate-600'
                }`}
              >
                <span className='flex items-center -space-x-1 shrink-0'>
                  <span
                    className='w-3 h-3 rounded-full border border-white/25'
                    style={{ backgroundColor: preset.primary }}
                  />
                  <span
                    className='w-3 h-3 rounded-full border border-white/25'
                    style={{ backgroundColor: preset.accent }}
                  />
                </span>
                <span className='truncate'>{preset.name}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Custom Color Pickers with Hex Readout */}
      <div className='grid grid-cols-2 gap-3'>
        <label className='flex items-center gap-2.5 p-2 rounded-xl bg-slate-800/50 border border-slate-800 cursor-pointer hover:border-slate-700 transition-colors'>
          <input
            type='color'
            value={colorTheme.primary || '#1e293b'}
            onChange={e =>
              setColorTheme({ ...colorTheme, primary: e.target.value })
            }
            className='w-8 h-8 rounded cursor-pointer bg-transparent border-0 p-0 shrink-0'
          />
          <div className='min-w-0'>
            <p className='text-[11px] text-slate-400'>Primary</p>
            <p className='text-xs font-mono font-semibold text-slate-200 uppercase truncate'>
              {colorTheme.primary || '#1e293b'}
            </p>
          </div>
        </label>

        <label className='flex items-center gap-2.5 p-2 rounded-xl bg-slate-800/50 border border-slate-800 cursor-pointer hover:border-slate-700 transition-colors'>
          <input
            type='color'
            value={colorTheme.accent || '#2563eb'}
            onChange={e =>
              setColorTheme({ ...colorTheme, accent: e.target.value })
            }
            className='w-8 h-8 rounded cursor-pointer bg-transparent border-0 p-0 shrink-0'
          />
          <div className='min-w-0'>
            <p className='text-[11px] text-slate-400'>Accent</p>
            <p className='text-xs font-mono font-semibold text-slate-200 uppercase truncate'>
              {colorTheme.accent || '#2563eb'}
            </p>
          </div>
        </label>
      </div>

      <div>
        <p className='font-medium mb-1.5 text-xs text-slate-300'>Font Style</p>
        <Select
          value={font}
          onChange={setFont}
          className='w-full'
          options={fonts}
        />
      </div>
    </div>
  )
}

export default ThemeCustomizer
