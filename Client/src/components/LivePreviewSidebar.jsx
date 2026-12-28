import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useCVStore } from '../store/useCVStore'
import TemplateOne from './templates/TemplateOne'
import TemplateTwo from './templates/TemplateTwo'
import TemplateThree from './templates/TemplateThree'
import TemplateFour from './templates/TemplateFour'
import TemplateFive from './templates/TemplateFive'
import TemplateSix from './templates/TemplateSix'
import TemplateSeven from './templates/TemplateSeven'
import TemplateEight from './templates/TemplateEight'
import ATSScoreModal from './ATSScoreModal'
import { calculateATSScore } from '../utils/atsScorer'
import { Modal, Tooltip, Badge } from 'antd'
import {
  FullscreenOutlined,
  EyeOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
  ReloadOutlined,
  FileTextOutlined,
  SafetyCertificateFilled,
} from '@ant-design/icons'

const templates = {
  template1: TemplateOne,
  template2: TemplateTwo,
  template3: TemplateThree,
  template4: TemplateFour,
  template5: TemplateFive,
  template6: TemplateSix,
  template7: TemplateSeven,
  template8: TemplateEight,
}

const templateNames = {
  template1: 'Modern Clean Blue',
  template2: 'Classic Professional',
  template3: 'Executive Sidebar',
  template4: 'Modern Sleek Tech',
  template5: 'ATS Corporate Standard',
  template6: 'Creative Bold Banner',
  template7: 'Nordic Minimalist',
  template8: 'Executive Navy & Gold',
}

const A4_WIDTH = 794
const A4_HEIGHT = 1123

const LivePreviewSidebar = ({ inDrawer = false }) => {
  const {
    currentCVId,
    personalDetails,
    experience,
    projects,
    academics,
    certifications,
    languages,
    customSection,
    hiddenSections,
    sectionOrder,
    targetJD,
    showQR,
    template,
    colorTheme,
    font,
  } = useCVStore()
  const [modalOpen, setModalOpen] = useState(false)
  const [atsModalOpen, setAtsModalOpen] = useState(false)
  const [zoom, setZoom] = useState(0.55)
  const [userZoomed, setUserZoomed] = useState(false)
  const [sheetHeight, setSheetHeight] = useState(A4_HEIGHT)
  const deskRef = useRef(null)
  const sheetRef = useRef(null)
  const printRef = useRef(null)

  const cvData = useMemo(
    () => ({
      _id: currentCVId,
      personalDetails,
      experience,
      projects,
      academics,
      certifications,
      languages,
      customSection,
      hiddenSections,
      sectionOrder,
      targetJD,
      showQR,
      colorTheme,
      font,
    }),
    [
      currentCVId,
      personalDetails,
      experience,
      projects,
      academics,
      certifications,
      languages,
      customSection,
      hiddenSections,
      sectionOrder,
      targetJD,
      showQR,
      colorTheme,
      font,
    ]
  )
  const SelectedTemplate = templates[template] || TemplateOne
  const activeTemplateName = templateNames[template] || 'Modern Clean Blue'

  const atsData = calculateATSScore(cvData)

  useEffect(() => {
    const desk = deskRef.current
    if (!desk) return

    const fitZoom = () => {
      if (userZoomed) return
      const availableWidth = desk.clientWidth - 36
      if (availableWidth > 100) {
        const fitted = Math.min(0.7, Math.max(0.36, +(availableWidth / A4_WIDTH).toFixed(2)))
        setZoom(fitted)
      }
    }

    fitZoom()
    const observer = new ResizeObserver(fitZoom)
    observer.observe(desk)
    return () => observer.disconnect()
  }, [userZoomed])

  useEffect(() => {
    const sheet = sheetRef.current
    if (!sheet) return

    const updateHeight = () => setSheetHeight(sheet.scrollHeight || A4_HEIGHT)
    updateHeight()
    const observer = new ResizeObserver(updateHeight)
    observer.observe(sheet)
    return () => observer.disconnect()
  }, [cvData, template])

  const pageCount = Math.max(1, Math.ceil((sheetHeight - 12) / A4_HEIGHT))

  const handleZoomIn = () => {
    setUserZoomed(true)
    setZoom(prev => Math.min(1.10, +(prev + 0.06).toFixed(2)))
  }

  const handleZoomOut = () => {
    setUserZoomed(true)
    setZoom(prev => Math.max(0.35, +(prev - 0.06).toFixed(2)))
  }

  const handleZoomReset = () => {
    setUserZoomed(false)
    if (deskRef.current) {
      const availableWidth = deskRef.current.clientWidth - 36
      const fitted = Math.min(0.7, Math.max(0.36, +(availableWidth / A4_WIDTH).toFixed(2)))
      setZoom(fitted)
    } else {
      setZoom(0.55)
    }
  }

  return (
    <div className='w-full bg-slate-900 border border-slate-800 rounded-2xl shadow-sm overflow-hidden flex flex-col'>
      {/* 1. Header Toolbar */}
      <div className='px-4 py-3 bg-slate-800/80 border-b border-slate-800 flex flex-wrap justify-between items-center gap-2'>
        <div className='flex items-center gap-2 flex-wrap'>
          <Badge status='processing' color='#10b981' />
          <div className='flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-950/60 border border-blue-800/60'>
            <FileTextOutlined className='text-xs text-blue-400' />
            <span className='font-semibold text-xs text-blue-300'>
              {activeTemplateName}
            </span>
            <span className='text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded bg-blue-600 text-white ml-1'>
              A4
            </span>
          </div>

          <Tooltip title='Click to view ATS Audit & Job Description Matcher'>
            <button
              type='button'
              onClick={() => setAtsModalOpen(true)}
              className='inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer transition-all hover:scale-105 active:scale-95 shadow-xs'
              style={{
                backgroundColor: `${atsData.color}15`,
                borderColor: `${atsData.color}40`,
                color: atsData.color,
              }}
            >
              <SafetyCertificateFilled className='text-xs' />
              <span>ATS {atsData.score}%</span>
            </button>
          </Tooltip>
        </div>

        <div className='flex items-center gap-1.5'>
          <Tooltip title='Zoom Out'>
            <button
              type='button'
              onClick={handleZoomOut}
              disabled={zoom <= 0.35}
              className='p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 border border-slate-600 text-slate-200 disabled:opacity-40 cursor-pointer transition-colors'
            >
              <ZoomOutOutlined className='text-xs' />
            </button>
          </Tooltip>

          <Tooltip title='Click to Fit Width'>
            <button
              type='button'
              onClick={handleZoomReset}
              className='px-2.5 py-1 rounded-lg text-xs font-mono font-semibold bg-slate-700 hover:bg-slate-600 border border-slate-600 text-slate-200 cursor-pointer transition-colors flex items-center gap-1'
            >
              <span>{Math.round(zoom * 100)}%</span>
              <ReloadOutlined className='text-[10px] text-slate-400' />
            </button>
          </Tooltip>

          <Tooltip title='Zoom In'>
            <button
              type='button'
              onClick={handleZoomIn}
              disabled={zoom >= 1.10}
              className='p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 border border-slate-600 text-slate-200 disabled:opacity-40 cursor-pointer transition-colors'
            >
              <ZoomInOutlined className='text-xs' />
            </button>
          </Tooltip>

          <Tooltip title='View Full Size'>
            <button
              type='button'
              onClick={() => setModalOpen(true)}
              className='p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 border border-slate-600 text-slate-200 cursor-pointer transition-colors ml-1'
            >
              <FullscreenOutlined className='text-xs' />
            </button>
          </Tooltip>
        </div>
      </div>

      {/* 2. Realistic A4 Paper Studio Desk Canvas */}
      <div
        ref={deskRef}
        className={`relative w-full ${inDrawer ? 'max-h-[70vh]' : 'h-[640px]'} overflow-auto bg-slate-950 p-4 flex flex-col items-center select-none`}
      >
        <div
          style={{
            width: `${Math.round(A4_WIDTH * zoom)}px`,
            minHeight: `${Math.round(sheetHeight * zoom)}px`,
          }}
          className='transition-all duration-150 flex justify-center items-start shrink-0'
        >
          <div
            ref={sheetRef}
            style={{
              width: `${A4_WIDTH}px`,
              minHeight: `${A4_HEIGHT}px`,
              transform: `scale(${zoom})`,
              transformOrigin: 'top center',
            }}
            className='relative bg-white text-slate-900 shadow-2xl rounded-xs border border-slate-700/80 select-text origin-top shrink-0'
          >
            <SelectedTemplate printRef={printRef} data={cvData} />

            {pageCount > 1 && (
              <div
                style={{ top: `${A4_HEIGHT}px` }}
                className='pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-amber-500/70 flex justify-end pr-3'
              >
                <span className='-mt-3 px-2 py-0.5 rounded bg-amber-500 text-slate-950 text-[10px] font-bold uppercase tracking-wider shadow-sm'>
                  Page 1 Break (210 × 297 mm)
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. Footer Bar */}
      <div className='px-4 py-2 bg-slate-800/60 border-t border-slate-800 flex justify-between items-center text-[11px] text-slate-400'>
        <div className='flex items-center gap-1.5'>
          <span className={`w-1.5 h-1.5 rounded-full ${pageCount === 1 ? 'bg-emerald-500' : 'bg-amber-400'}`} />
          <span>{pageCount === 1 ? 'Fits 1 A4 Page' : `Est. ${pageCount} A4 Pages`}</span>
        </div>
        <span className='text-[10px] text-slate-400'>Live Reactive Sync</span>
      </div>

      {/* 4. Fullscreen Preview Modal */}
      <Modal
        title={
          <div className='flex items-center gap-2'>
            <EyeOutlined className='text-blue-500' />
            <span className='font-bold text-white'>
              Full Size CV Preview ({activeTemplateName})
            </span>
          </div>
        }
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        width={890}
        centered
        styles={{ body: { maxHeight: '85vh', overflowY: 'auto', padding: '20px', background: '#0b1120' } }}
      >
        <div className='flex justify-center overflow-x-auto'>
          <div
            style={{ width: `${A4_WIDTH}px`, minHeight: `${A4_HEIGHT}px` }}
            className='bg-white shadow-2xl border border-slate-300 rounded-xs text-slate-900 shrink-0'
          >
            <SelectedTemplate data={cvData} />
          </div>
        </div>
      </Modal>

      {/* 5. ATS Score & Audit Modal */}
      <ATSScoreModal
        open={atsModalOpen}
        onClose={() => setAtsModalOpen(false)}
        atsData={atsData}
      />
    </div>
  )
}

export default LivePreviewSidebar
