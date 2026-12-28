import { useEffect, useState } from 'react'
import { useCVStore } from '../store/useCVStore'
import { useAuthStore } from '../store/useAuthStore'
import { useNavigate } from 'react-router'
import {
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  EyeOutlined,
  ShareAltOutlined,
  CopyOutlined,
  SearchOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
import { message, Popconfirm, Empty, Tooltip, Input, Badge } from 'antd'
import { fetchAllCVs, deleteCV, saveCV } from '../utils/cvApi'
import CVThumbnailPreview from '../components/CVThumbnailPreview'
import { defaultStarterTemplates } from '../data/starterTemplates'

const Dashboard = () => {
  const [messageApi, contextHolder] = message.useMessage()
  const navigate = useNavigate()
  const [cvList, setCvList] = useState([])
  const [listLoading, setListLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  const { reset, loadCV } = useCVStore()
  const { user } = useAuthStore()

  const templateCategories = [
    { id: 'all', label: 'All (8)' },
    { id: 'tech', label: 'Tech' },
    { id: 'corporate', label: 'Corporate & ATS' },
    { id: 'executive', label: 'Executive' },
    { id: 'creative', label: 'Creative' },
    { id: 'minimal', label: 'Minimalist' },
  ]

  const templateDisplayNames = {
    template1: 'Modern Clean Blue',
    template2: 'Classic Corporate Pro',
    template3: 'Executive Sidebar',
    template4: 'Modern Sleek Tech',
    template5: 'ATS Corporate Standard',
    template6: 'Creative Bold Banner',
    template7: 'Nordic Minimalist',
    template8: 'Executive Navy & Gold',
  }

  const filteredTemplates = defaultStarterTemplates.filter(starter => {
    if (selectedCategory === 'all') return true
    return starter.category === selectedCategory
  })

  // Load CV list from server
  useEffect(() => {
    setListLoading(true)
    fetchAllCVs()
      .then(res => {
        if (res.success) setCvList(res.data)
        else setCvList([])
      })
      .catch(err => {
        console.warn('CV fetch error:', err.message)
        setCvList([]) // show empty state gracefully
      })
      .finally(() => setListLoading(false))
  }, [])

  // Create Blank CV
  const handleCreateNew = () => {
    reset()
    navigate('personal-details')
  }

  // Load Starter Template Directly (defer cloud save until user edits/saves)
  const handleUseStarterTemplate = starter => {
    loadCV({
      ...starter.data,
      title: `${starter.title} (${user?.name || 'My CV'})`,
    })
    messageApi.success(`"${starter.title}" loaded! Customize your details below.`)
    navigate('personal-details')
  }

  // Edit CV
  const handleEdit = cv => {
    loadCV(cv)
    navigate('personal-details')
  }

  // Preview CV
  const handlePreview = cv => {
    loadCV(cv)
    navigate('/preview')
  }

  // Duplicate CV
  const handleDuplicate = async cv => {
    try {
      messageApi.open({ key: 'dup', type: 'loading', content: 'Duplicating CV...', duration: 0 })
      const duplicatePayload = {
        ...cv,
        _id: undefined,
        title: `${cv.title || cv.personalDetails?.name || 'Resume'} (Copy)`,
      }
      const res = await saveCV(duplicatePayload)
      if (res.success && res.data) {
        setCvList(prev => [res.data, ...prev])
        messageApi.success({ key: 'dup', content: 'CV duplicated!' })
      }
    } catch (err) {
      messageApi.error({ key: 'dup', content: err.message || 'Failed to duplicate CV' })
    }
  }

  // Share Public Link
  const handleShare = cvId => {
    const shareUrl = `${window.location.origin}/share/${cvId}`
    navigator.clipboard.writeText(shareUrl)
      .then(() => {
        messageApi.success('Public share link copied to clipboard!')
      })
      .catch(() => {
        messageApi.info(`Share link: ${shareUrl}`)
      })
  }

  // Delete CV
  const handleDelete = async id => {
    try {
      await deleteCV(id)
      setCvList(prev => prev.filter(cv => cv._id !== id))
      messageApi.success('CV deleted successfully!')
    } catch (err) {
      messageApi.error(err.message || 'Failed to delete CV')
    }
  }

  // Filtered by Search
  const filteredList = cvList.filter(cv => {
    const search = searchQuery.toLowerCase()
    const name = cv.personalDetails?.name?.toLowerCase() || ''
    const title = cv.title?.toLowerCase() || ''
    const role = cv.personalDetails?.role?.toLowerCase() || ''
    return name.includes(search) || title.includes(search) || role.includes(search)
  })

  return (
    <div className='space-y-10 pb-16'>
      {/* 1. WELCOME HEADER BAR */}
      <div className='bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6'>
        <div className='space-y-1.5'>
          <div className='flex items-center gap-2'>
            <Badge status='processing' color='#10b981' />
            <span className='text-xs font-semibold uppercase tracking-wider text-blue-200'>
              Resume Management Studio
            </span>
          </div>
          <h1 className='text-2xl sm:text-3xl font-extrabold tracking-tight'>
            Welcome back{user?.name ? `, ${user.name}` : ''} 👋
          </h1>
          <p className='text-sm text-blue-100 max-w-xl'>
            Manage your tailored resumes, pick a pre-built visual template, and edit with live reactive preview.
          </p>
        </div>

        {/* Quick Stats Pill */}
        <div className='flex items-center gap-4 bg-white/10 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/20'>
          <div className='text-center'>
            <span className='text-2xl font-extrabold'>{cvList.length}</span>
            <span className='block text-[11px] text-blue-200 font-medium'>Saved Resumes</span>
          </div>
        </div>
      </div>

      {/* 2. VISUAL TEMPLATE GALLERY WITH LIVE MINI-DOCUMENT PREVIEWS */}
      <div className='space-y-5'>
        <div className='flex flex-col md:flex-row justify-between items-start md:items-end gap-4'>
          <div>
            <div className='flex items-center gap-2'>
              <ThunderboltOutlined className='text-amber-500 text-lg' />
              <h2 className='text-lg sm:text-xl font-bold text-slate-900 dark:text-white'>
                Choose a Template & Start Editing ({filteredTemplates.length})
              </h2>
            </div>
            <p className='text-xs sm:text-sm text-slate-400 pt-0.5'>
              Live A4 previews of all 8 templates. Click any template to start customizing immediately.
            </p>
          </div>

          {/* Category Filter Pills (Single-row horizontally scrollable on mobile) */}
          <div className='flex items-center gap-1.5 p-1 bg-slate-900 rounded-xl border border-slate-800 overflow-x-auto no-scrollbar max-w-full shrink-0'>
            {templateCategories.map(cat => (
              <button
                key={cat.id}
                type='button'
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all whitespace-nowrap ${
                  selectedCategory === cat.id
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Real Visual Document Preview Cards Grid */}
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'>
          {filteredTemplates.map(starter => (
            <div
              key={starter.id}
              className='bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs hover:shadow-2xl transition-all duration-300 flex flex-col justify-between group hover:border-blue-500 dark:hover:border-blue-500'
            >
              {/* Document Thumbnail with Hover Preview & Select Action */}
              <div className='mb-3.5'>
                <CVThumbnailPreview
                  template={starter.template}
                  data={starter.data}
                  onSelect={() => handleUseStarterTemplate(starter)}
                  actionLabel='Use This Template'
                />
              </div>

              {/* Card Meta Info */}
              <div className='space-y-2.5'>
                <div className='flex justify-between items-center'>
                  <span className='px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200/60 dark:border-blue-800/60'>
                    {starter.badge}
                  </span>
                </div>

                <div>
                  <h3 className='font-bold text-slate-900 dark:text-white text-base group-hover:text-blue-600 transition-colors'>
                    {starter.title}
                  </h3>
                  <p className='text-xs text-slate-500 dark:text-slate-400 line-clamp-1 pt-0.5'>
                    {starter.role}
                  </p>
                </div>

                <button
                  type='button'
                  onClick={() => handleUseStarterTemplate(starter)}
                  className='w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 transition-all cursor-pointer shadow-sm hover:shadow-md'
                >
                  <EditOutlined />
                  <span>Use This Template</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. USER'S SAVED RESUMES SECTION */}
      <div className='space-y-5 pt-4 border-t border-slate-200 dark:border-slate-800'>
        <div className='flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4'>
          <div>
            <h2 className='text-lg sm:text-xl font-bold text-white'>
              Your Saved Resumes
            </h2>
            <p className='text-xs text-slate-400'>
              Your cloud-saved resumes are listed below
            </p>
          </div>

          <div className='flex items-center gap-3'>
            <div className='relative w-full sm:w-64'>
              <Input
                id='search-resumes'
                name='searchResumes'
                prefix={<SearchOutlined className='text-slate-400 mr-1' />}
                placeholder='Search resumes...'
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className='py-2 rounded-xl border-slate-700 bg-slate-900'
                allowClear
              />
            </div>

            {cvList.length > 0 && (
              <button
                onClick={handleCreateNew}
                className='inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-all cursor-pointer shadow-xs whitespace-nowrap'
              >
                <PlusOutlined />
                <span>Blank Resume</span>
              </button>
            )}
          </div>
        </div>

        {/* Resumes Grid */}
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'>
          {/* Create Blank Card (only shown inline when saved CVs exist) */}
          {!listLoading && filteredList.length > 0 && (
            <div
              onClick={handleCreateNew}
              className='group border-2 border-dashed border-slate-700 hover:border-blue-500 rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer bg-slate-900/40 hover:bg-blue-950/20 transition-all duration-200 min-h-[320px]'
            >
              <div className='w-12 h-12 rounded-2xl bg-blue-900/50 text-blue-400 flex items-center justify-center text-xl mb-3 group-hover:scale-110 transition-transform shadow-xs'>
                <PlusOutlined />
              </div>
              <h3 className='font-bold text-slate-100 text-sm mb-1'>New Blank Resume</h3>
              <p className='text-xs text-slate-400 max-w-[200px] leading-relaxed'>
                Start fresh from an empty canvas
              </p>
            </div>
          )}

          {/* Loading Skeletons */}
          {listLoading &&
            Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className='bg-slate-900 border border-slate-800 rounded-2xl p-6 h-[320px] animate-pulse flex flex-col justify-between'
              >
                <div className='space-y-3'>
                  <div className='h-[160px] bg-slate-800 rounded-xl' />
                  <div className='h-4 bg-slate-800 rounded w-3/4' />
                  <div className='h-3 bg-slate-800 rounded w-1/2' />
                </div>
              </div>
            ))}

          {/* Saved CV Cards with Document Preview */}
          {!listLoading &&
            filteredList.map(cv => (
              <div
                key={cv._id}
                className='bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group'
              >
                {/* Visual Document Thumbnail */}
                <div className='mb-3'>
                  <CVThumbnailPreview
                    template={cv.template}
                    data={{
                      personalDetails: cv.personalDetails || {},
                      experience: cv.experience || [],
                      projects: cv.projects || [],
                      academics: cv.academics || {},
                      colorTheme: cv.colorTheme,
                      font: cv.font,
                    }}
                  />
                </div>

                {/* Card Meta & Actions */}
                <div className='space-y-3'>
                  <div>
                    <h3
                      className='font-bold text-white text-sm leading-snug line-clamp-1 group-hover:text-blue-400 transition-colors'
                      title={cv.title || cv.personalDetails?.name || 'Untitled CV'}
                    >
                      {cv.title || cv.personalDetails?.name || 'Untitled CV'}
                    </h3>
                    <p className='text-xs font-semibold text-blue-400 pt-0.5 line-clamp-1'>
                      {cv.personalDetails?.role || 'Professional Resume'}
                    </p>
                  </div>

                  <div className='flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-800 pt-2 gap-2'>
                    <span>Updated {new Date(cv.updatedAt).toLocaleDateString()}</span>
                    <span className='font-semibold text-[10px] text-slate-300 truncate'>
                      {templateDisplayNames[cv.template] || 'Modern Clean Blue'}
                    </span>
                  </div>

                  {/* Card Action Buttons Toolbar */}
                  <div className='border-t border-slate-800 pt-3 flex justify-between items-center'>
                    <div className='flex items-center gap-1.5'>
                      <Tooltip title='Preview CV'>
                        <button
                          type='button'
                          onClick={() => handlePreview(cv)}
                          aria-label='Preview CV'
                          className='p-2 rounded-lg bg-slate-800 hover:bg-blue-600/20 text-slate-300 hover:text-blue-400 border border-slate-700/80 transition-colors cursor-pointer text-xs'
                        >
                          <EyeOutlined />
                        </button>
                      </Tooltip>

                      <Tooltip title='Share Public Link'>
                        <button
                          type='button'
                          onClick={() => handleShare(cv._id)}
                          aria-label='Share Public Link'
                          className='p-2 rounded-lg bg-slate-800 hover:bg-emerald-600/20 text-slate-300 hover:text-emerald-400 border border-slate-700/80 transition-colors cursor-pointer text-xs'
                        >
                          <ShareAltOutlined />
                        </button>
                      </Tooltip>

                      <Tooltip title='Duplicate CV'>
                        <button
                          type='button'
                          onClick={() => handleDuplicate(cv)}
                          aria-label='Duplicate CV'
                          className='p-2 rounded-lg bg-slate-800 hover:bg-purple-600/20 text-slate-300 hover:text-purple-400 border border-slate-700/80 transition-colors cursor-pointer text-xs'
                        >
                          <CopyOutlined />
                        </button>
                      </Tooltip>

                      <Popconfirm
                        title='Delete this CV?'
                        description='This action cannot be undone.'
                        onConfirm={() => handleDelete(cv._id)}
                        okText='Yes, Delete'
                        cancelText='Cancel'
                        okButtonProps={{ danger: true }}
                      >
                        <button
                          type='button'
                          aria-label='Delete CV'
                          className='p-2 rounded-lg bg-slate-800 hover:bg-rose-600/20 text-slate-300 hover:text-rose-400 border border-slate-700/80 transition-colors cursor-pointer text-xs'
                        >
                          <DeleteOutlined />
                        </button>
                      </Popconfirm>
                    </div>

                    <button
                      onClick={() => handleEdit(cv)}
                      className='inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 transition-all cursor-pointer shadow-xs hover:shadow-md'
                    >
                      <EditOutlined />
                      <span>Edit</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}

          {/* Unified Empty State */}
          {!listLoading && filteredList.length === 0 && (
            <div className='col-span-full py-12 flex flex-col items-center justify-center text-center bg-slate-900/70 border border-dashed border-slate-700 rounded-3xl p-8 space-y-4'>
              <Empty
                description={
                  <div className='space-y-1 mt-2'>
                    <p className='font-bold text-slate-200 text-sm'>
                      {searchQuery ? 'No matching resumes found' : 'No saved resumes yet'}
                    </p>
                    <p className='text-xs text-slate-400'>
                      {searchQuery
                        ? 'Try another search keyword or clear the filter.'
                        : 'Pick any starter template above or start from a blank canvas.'}
                    </p>
                  </div>
                }
              />
              {!searchQuery && (
                <button
                  type='button'
                  onClick={handleCreateNew}
                  className='inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 transition-all cursor-pointer shadow-sm'
                >
                  <PlusOutlined />
                  <span>Create Blank Resume</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {contextHolder}
    </div>
  )
}

export default Dashboard
