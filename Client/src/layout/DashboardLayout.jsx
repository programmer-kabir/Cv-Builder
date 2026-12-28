import React, { useEffect, useRef, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import DashboardSteps from '../components/steps/DashboardSteps'
import StepsNavigation from '../components/steps/StepsNavigation'
import LivePreviewSidebar from '../components/LivePreviewSidebar'
import Container from '../components/ui/Container'
import Navbar from '../components/Navbar'
import { useCVStore } from '../store/useCVStore'
import { useAuthStore } from '../store/useAuthStore'
import { saveCV, updateCV } from '../utils/cvApi'
import { Drawer, message } from 'antd'
import {
  EyeOutlined,
  EyeInvisibleOutlined,
  CloudSyncOutlined,
  CheckCircleOutlined,
  SaveOutlined,
} from '@ant-design/icons'

const steps = [
  { title: 'Personal Details', path: '/dashboard/personal-details' },
  { title: 'Experience', path: '/dashboard/experience' },
  { title: 'Projects', path: '/dashboard/projects' },
  { title: 'Academics', path: '/dashboard/academics' },
]

const DashboardLayout = () => {
  const [current, setCurrent] = useState(0)
  const [showPreview, setShowPreview] = useState(true)
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false)
  const [autoSaveStatus, setAutoSaveStatus] = useState('idle') // 'idle' | 'saving' | 'saved'
  const [savingDraft, setSavingDraft] = useState(false)
  const location = useLocation()
  const lastCVIdRef = useRef(null)
  const skipNextAutoSaveRef = useRef(true)
  const [messageApi, contextHolder] = message.useMessage()

  const { user } = useAuthStore()
  const {
    currentCVId,
    setCurrentCVId,
    title,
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
  } = useCVStore()

  const isWizardStep = location.pathname !== '/dashboard'

  useEffect(() => {
    const idx = steps.findIndex(s => s.path === location.pathname)
    if (idx !== -1) setCurrent(idx)
  }, [location.pathname])

  useEffect(() => {
    if (lastCVIdRef.current !== currentCVId) {
      lastCVIdRef.current = currentCVId
      skipNextAutoSaveRef.current = true
      setAutoSaveStatus('idle')
    }
  }, [currentCVId])

  useEffect(() => {
    if (!isWizardStep || !currentCVId || !user) return
    if (skipNextAutoSaveRef.current) {
      skipNextAutoSaveRef.current = false
      return
    }

    setAutoSaveStatus('saving')
    const timer = setTimeout(async () => {
      try {
        await updateCV(currentCVId, {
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
        })
        setAutoSaveStatus('saved')
      } catch {
        setAutoSaveStatus('idle')
      }
    }, 1500)

    return () => clearTimeout(timer)
  }, [
    isWizardStep,
    currentCVId,
    user,
    title,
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
  ])

  const handleSaveDraftNow = async () => {
    setSavingDraft(true)
    try {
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
      const res = await saveCV(payload)
      if (res?.data?._id) {
        setCurrentCVId(res.data._id)
        setAutoSaveStatus('saved')
        messageApi.success('Draft saved to cloud!')
      }
    } catch (err) {
      messageApi.error(err.message || 'Failed to save draft')
    } finally {
      setSavingDraft(false)
    }
  }

  return (
    <Container>
      {contextHolder}
      <div className='py-4'>
        <Navbar />
      </div>

      {isWizardStep && (
        <div className='w-full pt-2 pb-1'>
          <div className='flex flex-col lg:flex-row justify-between items-stretch lg:items-start gap-3 mb-2'>
            <div className='flex-1 w-full'>
              <DashboardSteps current={current} steps={steps} />
            </div>

            <div className='flex items-center justify-end gap-2 pb-2 lg:pt-0.5 shrink-0'>
              {currentCVId ? (
                autoSaveStatus !== 'idle' && (
                  <span className='inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-slate-800/80 border border-slate-700 text-slate-300'>
                    {autoSaveStatus === 'saving' ? (
                      <>
                        <CloudSyncOutlined className='text-blue-400 animate-spin' />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircleOutlined className='text-emerald-400' />
                        <span>Saved</span>
                      </>
                    )}
                  </span>
                )
              ) : user ? (
                <button
                  type='button'
                  onClick={handleSaveDraftNow}
                  disabled={savingDraft}
                  className='inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-amber-950/50 hover:bg-amber-900/60 text-amber-300 border border-amber-700/60 cursor-pointer transition-colors'
                >
                  <SaveOutlined />
                  <span>{savingDraft ? 'Saving...' : 'Local Draft • Save to Cloud'}</span>
                </button>
              ) : (
                <Link
                  to='/authentication'
                  className='inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors'
                >
                  <span>Guest Draft • Sign in to Sync</span>
                </Link>
              )}

              {/* Desktop Toggle Live Preview Button */}
              <button
                type='button'
                onClick={() => setShowPreview(prev => !prev)}
                className='hidden lg:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 shadow-xs'
              >
                {showPreview ? (
                  <>
                    <EyeInvisibleOutlined className='text-blue-500' />
                    <span>Hide Preview</span>
                  </>
                ) : (
                  <>
                    <EyeOutlined className='text-blue-500' />
                    <span>Show Preview</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      {isWizardStep ? (
        <>
          <div className='flex flex-col lg:flex-row gap-6 items-start my-3 pb-10'>
            {/* Form Step Section */}
            <div className={`w-full transition-all duration-300 ${showPreview ? 'lg:w-[56%]' : 'w-full'}`}>
              <div className='bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-7 shadow-xs mb-6'>
                <Outlet />
              </div>
              <div className='pb-6'>
                <StepsNavigation
                  current={current}
                  setCurrent={setCurrent}
                  steps={steps}
                  onOpenMobilePreview={() => setMobilePreviewOpen(true)}
                />
              </div>
            </div>

            {/* Desktop Sticky Live Preview Column */}
            {showPreview && (
              <div className='hidden lg:block w-full lg:w-[44%] sticky top-6 mb-8'>
                <LivePreviewSidebar />
              </div>
            )}
          </div>

          {/* Mobile Slide-Over Preview Drawer */}
          <Drawer
            title='Live CV Preview (A4)'
            placement='bottom'
            height='90vh'
            open={mobilePreviewOpen}
            onClose={() => setMobilePreviewOpen(false)}
            styles={{ body: { padding: 12, background: '#0b1120' } }}
          >
            <LivePreviewSidebar inDrawer />
          </Drawer>
        </>
      ) : (
        <div className='w-full py-4'>
          <Outlet />
        </div>
      )}
    </Container>
  )
}

export default DashboardLayout
