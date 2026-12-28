import { useNavigate } from 'react-router'
import { useCVStore } from '../store/useCVStore'
import { useAuthStore } from '../store/useAuthStore'
import { Input, message, Tooltip, Progress, Modal, Switch } from 'antd'
import { useEffect, useMemo, useRef, useState } from 'react'
import TemplateOne from '../components/templates/TemplateOne'
import TemplateTwo from '../components/templates/TemplateTwo'
import TemplateThree from '../components/templates/TemplateThree'
import TemplateFour from '../components/templates/TemplateFour'
import TemplateFive from '../components/templates/TemplateFive'
import TemplateSix from '../components/templates/TemplateSix'
import TemplateSeven from '../components/templates/TemplateSeven'
import TemplateEight from '../components/templates/TemplateEight'
import ThemeCustomizer from '../components/ThemeCustomizer'
import Container from '../components/ui/Container'
import { downloadDOC, downloadPDF, printVectorPDF } from '../utils'
import Navbar from '../components/Navbar'
import CustomButton from '../components/ui/CustomButton'
import ATSScoreModal from '../components/ATSScoreModal'
import CVThumbnailPreview from '../components/CVThumbnailPreview'
import { calculateATSScore } from '../utils/atsScorer'
import {
  FilePdfOutlined,
  FileWordOutlined,
  LeftSquareOutlined,
  RightSquareOutlined,
  SaveOutlined,
  ShareAltOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
  ReloadOutlined,
  FileTextOutlined,
  SafetyCertificateFilled,
  PrinterOutlined,
  SwapOutlined,
  CopyOutlined,
  QrcodeOutlined,
  GlobalOutlined,
} from '@ant-design/icons'
import { saveCV, updateCV } from '../utils/cvApi.js'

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

const templateCatalog = [
  { id: 'template1', name: 'Modern Clean Blue', tag: 'Popular' },
  { id: 'template5', name: 'ATS Corporate Standard', tag: 'ATS Approved' },
  { id: 'template4', name: 'Modern Sleek Tech', tag: 'Tech' },
  { id: 'template3', name: 'Executive Sidebar', tag: 'Leadership' },
  { id: 'template6', name: 'Creative Bold Banner', tag: 'Creative' },
  { id: 'template7', name: 'Nordic Minimalist', tag: 'Minimalist' },
  { id: 'template8', name: 'Executive Navy & Gold', tag: 'C-Suite' },
  { id: 'template2', name: 'Classic Professional', tag: 'Corporate' },
]

const A4_WIDTH = 794
const A4_HEIGHT = 1123

const FinalPreview = () => {
  const [messageApi, contextHolder] = message.useMessage()
  const navigate = useNavigate()
  const deskRef = useRef(null)
  const sheetRef = useRef(null)
  const printRef = useRef(null)
  const [saving, setSaving] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [zoom, setZoom] = useState(0.75)
  const [userZoomed, setUserZoomed] = useState(false)
  const [sheetHeight, setSheetHeight] = useState(A4_HEIGHT)
  const [atsModalOpen, setAtsModalOpen] = useState(false)
  const [templateModalOpen, setTemplateModalOpen] = useState(false)

  const { user } = useAuthStore()
  const {
    currentCVId,
    setCurrentCVId,
    title,
    setTitle,
    personalDetails,
    experience,
    projects,
    academics,
    certifications,
    languages,
    customSection,
    hiddenSections,
    sectionOrder,
    setSectionOrder,
    targetJD,
    showQR,
    setShowQR,
    isPublic,
    setIsPublic,
    template,
    setTemplate,
    colorTheme,
    font,
  } = useCVStore()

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
  const activeTemplateName =
    templateCatalog.find(t => t.id === template)?.name || 'Modern Clean Blue'

  const atsData = calculateATSScore(cvData)

  useEffect(() => {
    const desk = deskRef.current
    if (!desk) return

    const fitZoom = () => {
      if (userZoomed) return
      const available = desk.clientWidth - 48
      if (available > 100) {
        const fitted = Math.min(0.82, Math.max(0.38, +(available / A4_WIDTH).toFixed(2)))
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
  const isEducationFirst = sectionOrder?.[0] === 'academics'
  const shareUrl = currentCVId ? `${window.location.origin}/share/${currentCVId}` : ''

  const handleZoomIn = () => {
    setUserZoomed(true)
    setZoom(prev => Math.min(1.15, +(prev + 0.05).toFixed(2)))
  }

  const handleZoomOut = () => {
    setUserZoomed(true)
    setZoom(prev => Math.max(0.38, +(prev - 0.05).toFixed(2)))
  }

  const handleZoomReset = () => {
    setUserZoomed(false)
    if (deskRef.current) {
      const available = deskRef.current.clientWidth - 48
      const fitted = Math.min(0.82, Math.max(0.38, +(available / A4_WIDTH).toFixed(2)))
      setZoom(fitted)
    } else {
      setZoom(0.75)
    }
  }

  const handleDownload = async type => {
    setDownloading(true)
    messageApi.open({
      key: 'export',
      type: 'loading',
      content: type === 'pdf' ? 'Generating PDF file...' : 'Generating Word (.docx)...',
      duration: 0,
    })
    try {
      if (type === 'pdf') {
        await downloadPDF(printRef, personalDetails?.name || title || 'cv')
      } else {
        await downloadDOC(cvData)
      }
      messageApi.success({
        key: 'export',
        content: type === 'pdf' ? 'PDF downloaded successfully!' : 'Word document downloaded!',
      })
    } catch (err) {
      messageApi.error({
        key: 'export',
        content: err.message || 'Failed to generate file.',
      })
    } finally {
      setDownloading(false)
    }
  }

  const handleSave = async () => {
    if (!user) {
      messageApi.info('Sign in to save your CV to the cloud. Your draft is safely preserved.')
      navigate('/authentication')
      return
    }

    setSaving(true)
    const payload = {
      title: title || personalDetails?.name || 'My CV',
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
      isPublic,
      template,
      colorTheme,
      font,
    }

    try {
      if (currentCVId) {
        await updateCV(currentCVId, payload)
        messageApi.success('CV updated in cloud!')
      } else {
        const res = await saveCV(payload)
        if (res.data?._id) {
          setCurrentCVId(res.data._id)
        }
        messageApi.success('CV saved to cloud! Your public share link is ready.')
      }
    } catch (err) {
      messageApi.error(err.message || 'Failed to save CV. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleCopyShareLink = () => {
    if (!shareUrl) {
      messageApi.warning('Please click "Save in Cloud" first to generate your share link.')
      return
    }
    navigator.clipboard
      .writeText(shareUrl)
      .then(() => messageApi.success('Public share link copied to clipboard!'))
      .catch(() => messageApi.info(`Share link: ${shareUrl}`))
  }

  const handleToggleOrder = checked => {
    setSectionOrder(
      checked
        ? ['academics', 'experience', 'projects']
        : ['experience', 'projects', 'academics']
    )
  }

  return (
    <Container>
      <div className='py-6'>
        <Navbar />
      </div>

      <div className='flex flex-col lg:flex-row justify-between gap-8 pb-16 pt-2'>
        {/* Left Column: CV A4 Preview Desk */}
        <div className='flex-1 space-y-4 min-w-0'>
          <div className='flex flex-wrap items-center justify-between gap-3 bg-slate-900 px-5 py-3 rounded-2xl border border-slate-800 shadow-xs'>
            <div className='flex items-center gap-2 flex-wrap'>
              <h2 className='text-base sm:text-lg font-bold text-white'>
                CV Print Preview
              </h2>
              <span className='text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-600 text-white'>
                A4 (210 × 297 mm)
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                  pageCount === 1
                    ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800'
                    : 'bg-amber-950/60 text-amber-400 border-amber-800'
                }`}
              >
                {pageCount === 1 ? 'Fits 1 Page' : `Est. ${pageCount} Pages`}
              </span>
            </div>

            <div className='flex items-center gap-1.5'>
              <Tooltip title='Zoom Out'>
                <button
                  type='button'
                  onClick={handleZoomOut}
                  disabled={zoom <= 0.38}
                  className='p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-40 cursor-pointer transition-colors border border-slate-700'
                >
                  <ZoomOutOutlined className='text-xs' />
                </button>
              </Tooltip>

              <Tooltip title='Fit to Screen'>
                <button
                  type='button'
                  onClick={handleZoomReset}
                  className='px-2.5 py-1 rounded-lg text-xs font-mono font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer transition-colors border border-slate-700 flex items-center gap-1'
                >
                  <span>{Math.round(zoom * 100)}%</span>
                  <ReloadOutlined className='text-[10px] text-slate-400' />
                </button>
              </Tooltip>

              <Tooltip title='Zoom In'>
                <button
                  type='button'
                  onClick={handleZoomIn}
                  disabled={zoom >= 1.15}
                  className='p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-40 cursor-pointer transition-colors border border-slate-700'
                >
                  <ZoomInOutlined className='text-xs' />
                </button>
              </Tooltip>
            </div>
          </div>

          {/* Studio Desk Canvas */}
          <div
            ref={deskRef}
            className='bg-slate-950 p-4 sm:p-6 rounded-2xl border border-slate-800 flex justify-center overflow-auto max-h-[820px] shadow-inner'
          >
            <div
              style={{
                width: `${Math.round(A4_WIDTH * zoom)}px`,
                minHeight: `${Math.round(sheetHeight * zoom)}px`,
              }}
              className='transition-all duration-150 flex justify-center items-start shrink-0'
            >
              <div
                id='cv-print-root'
                ref={sheetRef}
                style={{
                  width: `${A4_WIDTH}px`,
                  minHeight: `${A4_HEIGHT}px`,
                  transform: `scale(${zoom})`,
                  transformOrigin: 'top center',
                }}
                className='relative bg-white text-slate-900 shadow-2xl rounded-xs border border-slate-700/80 shrink-0 origin-top'
              >
                <SelectedTemplate printRef={printRef} data={cvData} />

                {pageCount > 1 && (
                  <div
                    style={{ top: `${A4_HEIGHT}px` }}
                    className='pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-amber-500/70 flex justify-end pr-3 print:hidden'
                  >
                    <span className='-mt-3 px-2 py-0.5 rounded bg-amber-500 text-slate-950 text-[10px] font-bold uppercase tracking-wider shadow-sm'>
                      Page 1 Break (210 × 297 mm)
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Audit, Theme, Controls & Export */}
        <div className='w-full lg:w-[390px] xl:w-[420px] space-y-5 shrink-0'>
          {/* 1. Real-Time ATS Score Readiness Card */}
          <div className='bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border border-slate-700/60 text-white rounded-2xl p-5 shadow-lg space-y-3'>
            <div className='flex justify-between items-center'>
              <span className='inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-400 bg-white/10 px-2.5 py-1 rounded-full border border-white/15'>
                <SafetyCertificateFilled />
                <span>{atsData.tag}</span>
              </span>
              <span className='text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold'>
                ATS Audit
              </span>
            </div>

            <div className='flex justify-between items-baseline pt-1'>
              <div>
                <span className='text-3xl font-black tracking-tight' style={{ color: atsData.color }}>
                  {atsData.score}
                </span>
                <span className='text-slate-400 font-bold text-sm'> / 100</span>
              </div>
              <span className='text-xs font-bold uppercase tracking-wider' style={{ color: atsData.color }}>
                {atsData.status}
              </span>
            </div>

            <Progress
              percent={atsData.score}
              showInfo={false}
              strokeColor={{ '0%': '#3b82f6', '100%': atsData.color }}
              size='small'
            />

            <button
              type='button'
              onClick={() => setAtsModalOpen(true)}
              className='w-full py-2.5 px-3 rounded-xl text-xs font-bold text-white bg-white/15 hover:bg-white/25 border border-white/20 cursor-pointer transition-all flex items-center justify-center gap-1.5 shadow-xs'
            >
              <span>ATS Checklist & Job Description Match</span>
              <span className='text-[10px]'>↗</span>
            </button>
          </div>

          {/* 2. Resume Title & Template Switcher */}
          <div className='bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xs space-y-3.5'>
            <div className='space-y-1'>
              <label htmlFor='cv-title-input' className='text-xs font-semibold text-slate-400 block'>
                Resume Title
              </label>
              <Input
                id='cv-title-input'
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder={personalDetails?.name ? `${personalDetails.name} Resume` : 'e.g. Senior React Developer CV'}
              />
            </div>

            <div className='flex items-center justify-between gap-3 pt-1 border-t border-slate-800'>
              <div className='flex items-center gap-2.5 min-w-0'>
                <div className='w-9 h-9 rounded-xl bg-blue-950/60 text-blue-400 flex items-center justify-center border border-blue-800 shrink-0'>
                  <FileTextOutlined className='text-base' />
                </div>
                <div className='min-w-0'>
                  <h3 className='font-bold text-sm text-white truncate'>
                    {activeTemplateName}
                  </h3>
                  <p className='text-[11px] text-slate-400'>A4 Standard Layout</p>
                </div>
              </div>
              <button
                type='button'
                onClick={() => setTemplateModalOpen(true)}
                className='inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-blue-400 border border-slate-700 cursor-pointer shrink-0 transition-colors'
              >
                <SwapOutlined />
                <span>Switch</span>
              </button>
            </div>
          </div>

          {/* 3. Theme, Layout Order & QR Options */}
          <div className='bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xs space-y-4'>
            <div>
              <h3 className='font-bold text-white text-base'>
                Customize Theme & Layout
              </h3>
              <p className='text-xs text-slate-400 pt-0.5'>
                Fine-tune colors, fonts, section priority, and QR code
              </p>
            </div>
            <ThemeCustomizer />

            <div className='space-y-2.5 pt-2 border-t border-slate-800 text-xs text-slate-300'>
              <div className='flex items-center justify-between'>
                <span>Put Education Before Experience</span>
                <Switch size='small' checked={isEducationFirst} onChange={handleToggleOrder} />
              </div>
              <div className='flex items-center justify-between'>
                <span className='inline-flex items-center gap-1.5'>
                  <QrcodeOutlined className='text-blue-400' />
                  <span>Embed Public Link QR Code</span>
                </span>
                <Switch
                  size='small'
                  checked={showQR}
                  onChange={val => {
                    if (val && !currentCVId) {
                      messageApi.info('Save your CV in cloud to generate the scannable QR link.')
                    }
                    setShowQR(val)
                  }}
                />
              </div>
              <div className='flex items-center justify-between'>
                <span className='inline-flex items-center gap-1.5'>
                  <GlobalOutlined className='text-emerald-400' />
                  <span>Allow Public Share Link</span>
                </span>
                <Switch size='small' checked={isPublic} onChange={setIsPublic} />
              </div>
            </div>
          </div>

          {/* 4. Export & Share Options */}
          <div className='bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xs space-y-3'>
            <h3 className='font-bold text-white text-base'>
              Export & Share Options
            </h3>
            <div className='flex flex-col gap-2.5'>
              <Tooltip title='Prints crisp vector PDF with selectable text, clickable URLs, and clean ATS parsing'>
                <div>
                  <CustomButton
                    onClick={() => printVectorPDF(personalDetails?.name || title || 'cv')}
                    label='Save Selectable Vector PDF (Recommended)'
                    variant='primary'
                    icon={<PrinterOutlined />}
                  />
                </div>
              </Tooltip>
              <CustomButton
                onClick={() => handleDownload('pdf')}
                disabled={downloading}
                label={downloading ? 'Generating PDF...' : 'Quick Download PDF File'}
                variant='outline'
                icon={<FilePdfOutlined />}
              />
              <CustomButton
                onClick={() => handleDownload('doc')}
                disabled={downloading}
                label='Download Styled Word (.docx)'
                variant='outline'
                icon={<FileWordOutlined />}
              />
              <CustomButton
                onClick={handleCopyShareLink}
                label='Copy Public Share Link'
                variant='outline'
                styles='text-emerald-400 border-emerald-800 hover:bg-emerald-950/40'
                icon={<ShareAltOutlined />}
              />

              {shareUrl && isPublic && (
                <div className='flex items-center gap-2 p-2 rounded-xl bg-slate-950 border border-slate-800'>
                  <input
                    readOnly
                    value={shareUrl}
                    aria-label='Public Share URL'
                    className='flex-1 bg-transparent text-[11px] text-slate-300 font-mono outline-none truncate'
                  />
                  <button
                    type='button'
                    onClick={handleCopyShareLink}
                    className='p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer text-xs shrink-0'
                  >
                    <CopyOutlined />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 5. Cloud Save & Navigation Actions */}
          <div className='bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xs space-y-3'>
            <h3 className='font-bold text-white text-base'>Actions</h3>
            <div className='flex flex-col gap-2.5'>
              <CustomButton
                onClick={handleSave}
                label={
                  !user
                    ? 'Sign In to Save in Cloud'
                    : saving
                    ? 'Saving...'
                    : currentCVId
                    ? 'Update in Cloud'
                    : 'Save in Cloud'
                }
                variant='primary'
                styles='bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/20'
                icon={<SaveOutlined />}
                disabled={saving}
              />
              <CustomButton
                onClick={() => navigate('/dashboard/personal-details')}
                label='Back To Edit Details'
                variant='outline'
                icon={<LeftSquareOutlined />}
              />
              <CustomButton
                onClick={() => navigate(user ? '/dashboard' : '/')}
                label={user ? 'Go to Dashboard' : 'Back to Home'}
                variant='outline'
                icon={<RightSquareOutlined />}
              />
            </div>
          </div>
        </div>
      </div>

      {/* In-Preview Template Switcher Modal */}
      <Modal
        title='Switch Resume Template'
        open={templateModalOpen}
        onCancel={() => setTemplateModalOpen(false)}
        footer={null}
        width={960}
        centered
        styles={{ body: { maxHeight: '78vh', overflowY: 'auto', padding: '16px' } }}
      >
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
          {templateCatalog.map(item => {
            const isActive = template === item.id
            return (
              <div
                key={item.id}
                className={`p-3 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                  isActive
                    ? 'border-blue-500 bg-blue-950/30'
                    : 'border-slate-800 bg-slate-900/70 hover:border-slate-600'
                }`}
              >
                <CVThumbnailPreview
                  template={item.id}
                  data={cvData}
                  onSelect={() => {
                    setTemplate(item.id)
                    setTemplateModalOpen(false)
                    messageApi.success(`Switched to ${item.name}`)
                  }}
                  actionLabel='Use Template'
                />
                <div className='space-y-2'>
                  <div className='flex items-center justify-between gap-1'>
                    <span className='text-xs font-bold text-white truncate'>{item.name}</span>
                    <span className='text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 shrink-0'>
                      {item.tag}
                    </span>
                  </div>
                  <button
                    type='button'
                    onClick={() => {
                      setTemplate(item.id)
                      setTemplateModalOpen(false)
                      messageApi.success(`Switched to ${item.name}`)
                    }}
                    className={`w-full py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-emerald-600 text-white'
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                  >
                    {isActive ? 'Selected ✓' : 'Apply Template'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </Modal>

      <ATSScoreModal
        open={atsModalOpen}
        onClose={() => setAtsModalOpen(false)}
        atsData={atsData}
      />
      {contextHolder}
    </Container>
  )
}

export default FinalPreview
