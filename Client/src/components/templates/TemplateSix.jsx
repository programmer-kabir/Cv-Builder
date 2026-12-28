import React from 'react'
import { useCVStore } from '../../store/useCVStore'
import {
  BulletText,
  ExternalArrowSvg,
  ExtraSectionsBlock,
  MailSvg,
  PhoneSvg,
  PinSvg,
  prepareTemplateData,
  TemplateQRBadge,
} from './templatePartials'

const TemplateSix = ({ data, printRef }) => {
  const { colorTheme: storeTheme, font: storeFont } = useCVStore()
  const {
    personalDetails,
    academics,
    primaryColor,
    accentColor,
    fontFamily,
    skillsList,
    socialLinks,
    educationText,
    validExp,
    validProjects,
    validCerts,
    validLangs,
    customTitle,
    validCustomItems,
    sectionOrder,
    showQR,
    shareId,
  } = prepareTemplateData(data, storeTheme, storeFont, {
    primary: '#0f172a',
    accent: '#4f46e5',
    font: 'inter',
  })

  const mainBlocks = {
    experience: validExp.length > 0 && (
      <section key='experience' className='space-y-3.5'>
        <h2
          className='text-xs font-black uppercase tracking-widest pb-1 border-b-2 inline-block'
          style={{ borderColor: accentColor, color: accentColor }}
        >
          Work Experience
        </h2>
        <div className='space-y-4'>
          {validExp.map((exp, idx) => (
            <div key={idx} className='relative pl-4 border-l-2 border-slate-200 break-inside-avoid'>
              <div
                className='absolute -left-[5px] top-1.5 w-2 h-2 rounded-full'
                style={{ backgroundColor: accentColor }}
              />
              <div className='flex justify-between items-baseline'>
                <h3 className='font-bold text-sm' style={{ color: primaryColor }}>
                  {exp?.position}
                </h3>
                <span className='text-[10px] font-semibold text-slate-400'>{exp?.duration}</span>
              </div>
              <p className='text-xs font-medium text-slate-600'>{exp?.company}</p>
              <BulletText text={exp?.description} className='text-xs text-slate-500 pt-1 leading-relaxed' />
            </div>
          ))}
        </div>
      </section>
    ),
    projects: validProjects.length > 0 && (
      <section key='projects' className='space-y-3.5'>
        <h2
          className='text-xs font-black uppercase tracking-widest pb-1 border-b-2 inline-block'
          style={{ borderColor: accentColor, color: accentColor }}
        >
          Featured Projects
        </h2>
        <div className='space-y-3'>
          {validProjects.map((proj, idx) => (
            <div key={idx} className='p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5 break-inside-avoid'>
              <div className='flex justify-between items-start'>
                <h3 className='font-bold text-xs' style={{ color: primaryColor }}>
                  {proj?.title}
                </h3>
                <div className='flex gap-2.5 text-[10px]'>
                  {proj?.live && (
                    <a href={proj.live} target='_blank' rel='noreferrer' style={{ color: accentColor }} className='font-bold hover:underline inline-flex items-center'>
                      Live <ExternalArrowSvg color={accentColor} size={9} />
                    </a>
                  )}
                  {proj?.github && (
                    <a href={proj.github} target='_blank' rel='noreferrer' className='text-slate-500 hover:underline inline-flex items-center'>
                      GitHub <ExternalArrowSvg color='#64748b' size={9} />
                    </a>
                  )}
                </div>
              </div>
              <BulletText text={proj?.description} className='text-xs text-slate-600 leading-relaxed' />
            </div>
          ))}
        </div>
      </section>
    ),
  }

  return (
    <div
      ref={printRef}
      style={{ fontFamily, color: primaryColor, minHeight: '1123px' }}
      className='bg-white w-full box-border'
    >
      {/* 1. Stylish Top Colored Banner */}
      <div
        className='px-10 pt-8 pb-9 text-white relative'
        style={{ backgroundColor: accentColor }}
      >
        <div className='flex items-start justify-between gap-6'>
          <div className='flex items-start gap-6 flex-1'>
            {personalDetails?.photo && (
              <img
                src={personalDetails.photo}
                alt='Profile'
                className='w-24 h-24 rounded-2xl object-cover border-4 border-white/80 shadow-lg shrink-0'
              />
            )}
            <div className='flex-1 text-left space-y-1.5'>
              <h1 className='text-3xl font-black tracking-tight text-white'>
                {personalDetails?.name || 'Your Full Name'}
              </h1>
              {personalDetails?.role && (
                <p className='text-xs font-semibold text-white/90 uppercase tracking-wider'>
                  {personalDetails.role}
                </p>
              )}
              <div className='flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/90 pt-1'>
                {personalDetails?.email && (
                  <span className='inline-flex items-center gap-1.5'>
                    <MailSvg color='#ffffff' />
                    <span>{personalDetails.email}</span>
                  </span>
                )}
                {personalDetails?.phone && (
                  <span className='inline-flex items-center gap-1.5'>
                    <PhoneSvg color='#ffffff' />
                    <span>{personalDetails.phone}</span>
                  </span>
                )}
                {personalDetails?.address && (
                  <span className='inline-flex items-center gap-1.5'>
                    <PinSvg color='#ffffff' />
                    <span>{personalDetails.address}</span>
                  </span>
                )}
                {socialLinks.map((link, idx) => (
                  <a
                    key={idx}
                    href={link.url}
                    target='_blank'
                    rel='noreferrer'
                    className='underline text-white font-semibold inline-flex items-center'
                  >
                    {link.label} <ExternalArrowSvg color='#ffffff' size={9} />
                  </a>
                ))}
              </div>
            </div>
          </div>
          <TemplateQRBadge showQR={showQR} shareId={shareId} accentColor={accentColor} />
        </div>
      </div>

      {/* 2. Body Content (Two-Column Layout) */}
      <div className='p-10 grid grid-cols-12 gap-8'>
        <div className='col-span-8 space-y-6'>
          {personalDetails?.overview && (
            <section className='space-y-2 break-inside-avoid'>
              <h2
                className='text-xs font-black uppercase tracking-widest pb-1 border-b-2 inline-block'
                style={{ borderColor: accentColor, color: accentColor }}
              >
                About Me
              </h2>
              <p className='text-xs leading-relaxed text-slate-600 whitespace-pre-line'>
                {personalDetails.overview}
              </p>
            </section>
          )}

          {sectionOrder.map(key => mainBlocks[key]).filter(Boolean)}

          {validCustomItems.length > 0 && (
            <ExtraSectionsBlock
              validCerts={[]}
              validLangs={[]}
              customTitle={customTitle}
              validCustomItems={validCustomItems}
              accentColor={accentColor}
              primaryColor={primaryColor}
              headingClass='text-xs font-black uppercase tracking-widest pb-1 border-b-2 inline-block mb-2'
              borderColor={accentColor}
            />
          )}
        </div>

        {/* Sidebar Column (4 cols) */}
        <div className='col-span-4 space-y-6'>
          {skillsList.length > 0 && (
            <section className='space-y-2.5 break-inside-avoid'>
              <h2
                className='text-xs font-black uppercase tracking-widest pb-1 border-b-2 inline-block'
                style={{ borderColor: accentColor, color: accentColor }}
              >
                Expertise
              </h2>
              <div className='flex flex-wrap gap-1.5'>
                {skillsList.map((skill, idx) => (
                  <span
                    key={idx}
                    className='text-[10px] font-semibold px-2.5 py-1 rounded-md'
                    style={{
                      backgroundColor: `${accentColor}15`,
                      color: accentColor,
                    }}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </section>
          )}

          {educationText && (
            <section className='space-y-2 break-inside-avoid'>
              <h2
                className='text-xs font-black uppercase tracking-widest pb-1 border-b-2 inline-block'
                style={{ borderColor: accentColor, color: accentColor }}
              >
                Education
              </h2>
              <p className='text-xs text-slate-700 leading-relaxed whitespace-pre-line'>{educationText}</p>
            </section>
          )}

          <ExtraSectionsBlock
            validCerts={validCerts}
            validLangs={validLangs}
            customTitle=''
            validCustomItems={[]}
            accentColor={accentColor}
            primaryColor={primaryColor}
            headingClass='text-xs font-black uppercase tracking-widest pb-1 border-b-2 inline-block mb-2'
            borderColor={accentColor}
          />

          {academics?.['extracurricular-activity'] && (
            <section className='space-y-2 break-inside-avoid'>
              <h2
                className='text-xs font-black uppercase tracking-widest pb-1 border-b-2 inline-block'
                style={{ borderColor: accentColor, color: accentColor }}
              >
                Achievements
              </h2>
              <BulletText text={academics['extracurricular-activity']} className='text-xs text-slate-600 leading-relaxed' />
            </section>
          )}
        </div>
      </div>
    </div>
  )
}

export default TemplateSix
