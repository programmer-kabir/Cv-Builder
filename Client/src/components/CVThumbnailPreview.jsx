import React, { useState } from 'react'
import TemplateOne from './templates/TemplateOne'
import TemplateTwo from './templates/TemplateTwo'
import TemplateThree from './templates/TemplateThree'
import TemplateFour from './templates/TemplateFour'
import TemplateFive from './templates/TemplateFive'
import TemplateSix from './templates/TemplateSix'
import TemplateSeven from './templates/TemplateSeven'
import TemplateEight from './templates/TemplateEight'
import { Modal } from 'antd'
import { EyeOutlined } from '@ant-design/icons'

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

const CVThumbnailPreview = ({
  template = 'template1',
  data,
  onSelect,
  actionLabel = 'Use This Template',
}) => {
  const SelectedTemplate = templates[template] || TemplateOne
  const [previewModalOpen, setPreviewModalOpen] = useState(false)

  const A4_WIDTH = 794
  const A4_HEIGHT = 1123

  return (
    <>
      <div className='relative w-full h-[330px] rounded-xl overflow-hidden bg-slate-950/90 border border-slate-800 flex justify-center pt-3 px-2 shadow-inner group/thumb'>
        {/* Standard A4 Paper Document Scaled into Thumbnail */}
        <div
          style={{
            width: `${A4_WIDTH}px`,
            minHeight: `${A4_HEIGHT}px`,
            transform: 'scale(0.31)',
            transformOrigin: 'top center',
          }}
          className='bg-white shadow-xl rounded-xs pointer-events-none select-none text-slate-900 border border-slate-300 shrink-0 origin-top'
        >
          <SelectedTemplate data={data} />
        </div>

        {/* Bottom Fade Gradient */}
        <div className='pointer-events-none absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-slate-950 via-slate-950/75 to-transparent' />

        {/* Always-accessible subtle top-right Preview button for touchscreens */}
        <button
          type='button'
          onClick={() => setPreviewModalOpen(true)}
          aria-label='Full Size Preview'
          className='lg:hidden absolute top-2.5 right-2.5 z-20 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-900/85 text-white border border-slate-700 backdrop-blur-md cursor-pointer'
        >
          <EyeOutlined />
          <span>Preview</span>
        </button>

        {/* Desktop Hover Overlay (Single distinct action: Full Size Preview) */}
        <div className='hidden lg:flex absolute inset-0 bg-slate-950/65 backdrop-blur-[2px] opacity-0 group-hover/thumb:opacity-100 transition-all duration-200 items-center justify-center p-4 z-10'>
          <button
            type='button'
            onClick={() => setPreviewModalOpen(true)}
            className='inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-slate-900/90 hover:bg-blue-600 text-white border border-white/20 backdrop-blur-md cursor-pointer transition-colors shadow-lg'
          >
            <EyeOutlined />
            <span>Full Size Preview</span>
          </button>
        </div>
      </div>

      {/* Large Full-Size A4 Preview Modal */}
      <Modal
        title={
          <div className='flex items-center gap-2 text-white'>
            <EyeOutlined className='text-blue-500' />
            <span className='font-bold'>Full Size Resume Preview (A4 Paper)</span>
          </div>
        }
        open={previewModalOpen}
        onCancel={() => setPreviewModalOpen(false)}
        footer={
          onSelect ? (
            <div className='flex justify-end gap-2 pt-2'>
              <button
                type='button'
                onClick={() => setPreviewModalOpen(false)}
                className='px-4 py-2 text-xs font-medium rounded-lg text-slate-300 hover:bg-slate-800 cursor-pointer'
              >
                Close
              </button>
              <button
                type='button'
                onClick={() => {
                  setPreviewModalOpen(false)
                  onSelect()
                }}
                className='px-5 py-2 text-xs font-bold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-sm cursor-pointer'
              >
                {actionLabel}
              </button>
            </div>
          ) : null
        }
        width={890}
        centered
        styles={{ body: { maxHeight: '85vh', overflowY: 'auto', padding: '20px', background: '#0b1120' } }}
      >
        <div className='flex justify-center overflow-x-auto'>
          <div
            style={{ width: `${A4_WIDTH}px`, minHeight: `${A4_HEIGHT}px` }}
            className='bg-white shadow-2xl border border-slate-300 rounded-xs text-slate-900 shrink-0'
          >
            <SelectedTemplate data={data} />
          </div>
        </div>
      </Modal>
    </>
  )
}

export default CVThumbnailPreview
