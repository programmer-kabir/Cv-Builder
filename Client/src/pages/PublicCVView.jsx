import { useEffect, useState, useRef } from 'react'
import { useParams, Link } from 'react-router'
import { fetchPublicCVById } from '../utils/cvApi'
import { downloadPDF, printVectorPDF } from '../utils'
import TemplateOne from '../components/templates/TemplateOne'
import TemplateTwo from '../components/templates/TemplateTwo'
import TemplateThree from '../components/templates/TemplateThree'
import TemplateFour from '../components/templates/TemplateFour'
import TemplateFive from '../components/templates/TemplateFive'
import TemplateSix from '../components/templates/TemplateSix'
import TemplateSeven from '../components/templates/TemplateSeven'
import TemplateEight from '../components/templates/TemplateEight'
import CustomButton from '../components/ui/CustomButton'
import { FilePdfOutlined, PrinterOutlined, ToolFilled } from '@ant-design/icons'
import { Spin, Result, Button, message } from 'antd'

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

const A4_WIDTH = 794
const A4_HEIGHT = 1123

const PublicCVView = () => {
  const { id } = useParams()
  const printRef = useRef(null)
  const wrapperRef = useRef(null)
  const sheetRef = useRef(null)
  const [cvData, setCvData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState(false)
  const [error, setError] = useState(null)
  const [scale, setScale] = useState(1)
  const [sheetHeight, setSheetHeight] = useState(A4_HEIGHT)
  const [messageApi, contextHolder] = message.useMessage()

  useEffect(() => {
    if (!id) return
    setLoading(true)
    fetchPublicCVById(id)
      .then(res => {
        if (res.success && res.data) {
          setCvData(res.data)
          const personName = res.data.personalDetails?.name || res.data.title || 'Curriculum Vitae'
          document.title = `${personName} — CVBuilder`
        } else {
          setError('CV not found')
        }
      })
      .catch(err => {
        setError(err.message || 'Failed to load CV')
      })
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    const wrapper = wrapperRef.current
    if (!wrapper) return

    const updateScale = () => {
      const available = wrapper.clientWidth
      if (available > 0) {
        setScale(available < A4_WIDTH ? Math.max(0.35, +(available / A4_WIDTH).toFixed(3)) : 1)
      }
    }

    updateScale()
    const observer = new ResizeObserver(updateScale)
    observer.observe(wrapper)
    return () => observer.disconnect()
  }, [cvData])

  useEffect(() => {
    const sheet = sheetRef.current
    if (!sheet) return
    const updateHeight = () => setSheetHeight(sheet.scrollHeight || A4_HEIGHT)
    updateHeight()
    const observer = new ResizeObserver(updateHeight)
    observer.observe(sheet)
    return () => observer.disconnect()
  }, [cvData])

  const handleDownload = async () => {
    setDownloading(true)
    messageApi.open({ key: 'pdf', type: 'loading', content: 'Generating A4 PDF...', duration: 0 })
    try {
      await downloadPDF(printRef, cvData?.personalDetails?.name || cvData?.title || 'cv')
      messageApi.success({ key: 'pdf', content: 'PDF downloaded!' })
    } catch (err) {
      messageApi.error({ key: 'pdf', content: err.message || 'Failed to generate PDF' })
    } finally {
      setDownloading(false)
    }
  }

  if (loading) {
    return (
      <div className='min-h-screen flex flex-col justify-center items-center bg-[#0b1120]'>
        <Spin size='large' />
        <p className='mt-4 text-slate-400 font-medium'>Loading CV...</p>
      </div>
    )
  }

  if (error || !cvData) {
    return (
      <div className='min-h-screen flex justify-center items-center bg-[#0b1120] p-4'>
        <Result
          status='404'
          title='CV Not Found'
          subTitle='This shared CV could not be found or has been made private.'
          extra={
            <Link to='/'>
              <Button type='primary'>Back to Home</Button>
            </Link>
          }
        />
      </div>
    )
  }

  const SelectedTemplate = templates[cvData.template] || TemplateOne
  const formattedData = {
    _id: cvData._id,
    personalDetails: cvData.personalDetails || {},
    experience: cvData.experience || [],
    projects: cvData.projects || [],
    academics: cvData.academics || {},
    certifications: cvData.certifications || [],
    languages: cvData.languages || [],
    customSection: cvData.customSection || {},
    hiddenSections: cvData.hiddenSections || [],
    sectionOrder: cvData.sectionOrder || ['experience', 'projects', 'academics'],
    showQR: Boolean(cvData.showQR),
    colorTheme: cvData.colorTheme || null,
    font: cvData.font || null,
  }

  const scaledWidth = Math.floor(A4_WIDTH * scale)
  const scaledHeight = Math.ceil(sheetHeight * scale)

  return (
    <div className='min-h-screen bg-[#0b1120] py-6 sm:py-8 px-3 sm:px-4 overflow-x-hidden'>
      {contextHolder}
      {/* Top Action Bar */}
      <div className='max-w-4xl mx-auto mb-6 bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-sm flex flex-col sm:flex-row justify-between items-center gap-3'>
        <div className='text-center sm:text-left'>
          <h1 className='text-lg font-bold text-slate-100'>
            {cvData.personalDetails?.name || cvData.title || 'Curriculum Vitae'}
          </h1>
          <p className='text-xs text-slate-400'>
            Published with CVBuilder • Shared Public View
          </p>
        </div>
        <div className='flex flex-wrap justify-center items-center gap-2'>
          <CustomButton
            onClick={() => printVectorPDF(cvData.personalDetails?.name || cvData.title || 'cv')}
            label='Print / Vector PDF'
            variant='primary'
            styles='whitespace-nowrap text-xs px-3.5 py-2'
            icon={<PrinterOutlined />}
          />
          <CustomButton
            onClick={handleDownload}
            disabled={downloading}
            label={downloading ? 'Exporting...' : 'Download PDF'}
            variant='outline'
            styles='whitespace-nowrap text-xs px-3.5 py-2'
            icon={<FilePdfOutlined />}
          />
          <Link to='/'>
            <CustomButton
              label='Build Your Own'
              variant='outline'
              styles='whitespace-nowrap text-xs px-3.5 py-2'
              icon={<ToolFilled />}
            />
          </Link>
        </div>
      </div>

      {/* CV Document Container */}
      <div ref={wrapperRef} className='w-full max-w-[820px] mx-auto flex justify-center py-2'>
        <div
          id='cv-print-root'
          style={{
            width: `${scaledWidth}px`,
            height: `${scaledHeight}px`,
          }}
          className='relative overflow-hidden shadow-2xl rounded-xs border border-slate-700 bg-white'
        >
          <div
            ref={sheetRef}
            style={{
              width: `${A4_WIDTH}px`,
              minHeight: `${A4_HEIGHT}px`,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
            className='bg-white text-slate-900'
          >
            <SelectedTemplate printRef={printRef} data={formattedData} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default PublicCVView
