import React from 'react'
import { useCVStore } from '../../store/useCVStore'
import {
  BulletText,
  ExtraSectionsBlock,
  prepareTemplateData,
  TemplateQRBadge,
} from './templatePartials'

const TemplateSeven = ({ data, printRef }) => {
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
    primary: '#18181b',
    accent: '#0f766e',
    font: 'inter',
  })

  let secNum = 2

  const renderSection = key => {
    if (key === 'experience' && validExp.length > 0) {
      const num = String(secNum++).padStart(2, '0')
      return (
        <section key='experience' className='grid grid-cols-12 gap-6 items-start'>
          <div className='col-span-3 text-[11px] font-mono font-bold tracking-widest uppercase text-zinc-400'>
            {num} / Experience
          </div>
          <div className='col-span-9 space-y-4'>
            {validExp.map((exp, idx) => (
              <div key={idx} className='space-y-1 pb-3 border-b border-zinc-100 last:border-0 last:pb-0 break-inside-avoid'>
                <div className='flex justify-between items-baseline'>
                  <h3 className='font-bold text-xs' style={{ color: primaryColor }}>
                    {exp?.position}
                  </h3>
                  <span className='text-[10px] font-mono text-zinc-400'>{exp?.duration}</span>
                </div>
                <p className='text-xs font-semibold' style={{ color: accentColor }}>
                  {exp?.company}
                </p>
                <BulletText text={exp?.description} className='text-xs text-zinc-600 leading-relaxed pt-0.5' />
              </div>
            ))}
          </div>
        </section>
      )
    }

    if (key === 'projects' && validProjects.length > 0) {
      const num = String(secNum++).padStart(2, '0')
      return (
        <section key='projects' className='grid grid-cols-12 gap-6 items-start'>
          <div className='col-span-3 text-[11px] font-mono font-bold tracking-widest uppercase text-zinc-400'>
            {num} / Works
          </div>
          <div className='col-span-9 space-y-3'>
            {validProjects.map((proj, idx) => (
              <div key={idx} className='space-y-1 break-inside-avoid'>
                <div className='flex justify-between items-baseline'>
                  <h3 className='font-bold text-xs' style={{ color: primaryColor }}>
                    {proj?.title}
                  </h3>
                  <div className='flex gap-2 text-[10px] font-mono'>
                    {proj?.live && (
                      <a href={proj.live} target='_blank' rel='noreferrer' style={{ color: accentColor }} className='hover:underline'>
                        Live
                      </a>
                    )}
                    {proj?.github && (
                      <a href={proj.github} target='_blank' rel='noreferrer' className='text-zinc-400 hover:underline'>
                        Code
                      </a>
                    )}
                  </div>
                </div>
                <BulletText text={proj?.description} className='text-xs text-zinc-600 leading-relaxed' />
              </div>
            ))}
          </div>
        </section>
      )
    }

    if (key === 'academics' && (educationText || academics?.['extracurricular-activity'])) {
      const num = String(secNum++).padStart(2, '0')
      return (
        <section key='academics' className='grid grid-cols-12 gap-6 items-start break-inside-avoid'>
          <div className='col-span-3 text-[11px] font-mono font-bold tracking-widest uppercase text-zinc-400'>
            {num} / Academics
          </div>
          <div className='col-span-9 space-y-2 text-xs text-zinc-700'>
            {educationText && <p className='leading-relaxed whitespace-pre-line'>{educationText}</p>}
            {academics?.['extracurricular-activity'] && (
              <BulletText text={academics['extracurricular-activity']} className='text-zinc-500 italic text-[11px]' />
            )}
          </div>
        </section>
      )
    }

    return null
  }

  return (
    <div
      ref={printRef}
      style={{ fontFamily, color: primaryColor, minHeight: '1123px' }}
      className='bg-white w-full box-border p-12 space-y-7'
    >
      {/* 1. Header */}
      <div className='flex justify-between items-start border-b border-zinc-200 pb-6 gap-4'>
        <div className='flex items-center gap-4'>
          {personalDetails?.photo && (
            <img
              src={personalDetails.photo}
              alt='Profile'
              className='w-16 h-16 rounded-lg object-cover border border-zinc-200 shrink-0'
            />
          )}
          <div className='space-y-1'>
            <h1 className='text-3xl font-extrabold tracking-tight' style={{ color: primaryColor }}>
              {personalDetails?.name || 'Your Full Name'}
            </h1>
            {personalDetails?.role && (
              <p className='text-xs font-semibold uppercase tracking-widest text-zinc-500'>
                {personalDetails.role}
              </p>
            )}
          </div>
        </div>

        <div className='flex items-start gap-3 shrink-0'>
          <div className='text-right text-[11px] text-zinc-500 space-y-0.5'>
            {personalDetails?.email && <p>{personalDetails.email}</p>}
            {personalDetails?.phone && <p>{personalDetails.phone}</p>}
            {personalDetails?.address && <p>{personalDetails.address}</p>}
            {socialLinks.length > 0 && (
              <div className='flex justify-end gap-2 pt-0.5'>
                {socialLinks.map((link, idx) => (
                  <a
                    key={idx}
                    href={link.url}
                    target='_blank'
                    rel='noreferrer'
                    className='underline font-medium'
                    style={{ color: accentColor }}
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            )}
          </div>
          <TemplateQRBadge showQR={showQR} shareId={shareId} accentColor={accentColor} />
        </div>
      </div>

      {personalDetails?.overview && (
        <section className='grid grid-cols-12 gap-6 items-start break-inside-avoid'>
          <div className='col-span-3 text-[11px] font-mono font-bold tracking-widest uppercase text-zinc-400'>
            01 / Profile
          </div>
          <div className='col-span-9 text-xs leading-relaxed text-zinc-700 whitespace-pre-line'>
            {personalDetails.overview}
          </div>
        </section>
      )}

      {skillsList.length > 0 && (
        <section className='grid grid-cols-12 gap-6 items-start break-inside-avoid'>
          <div className='col-span-3 text-[11px] font-mono font-bold tracking-widest uppercase text-zinc-400'>
            {String(secNum++).padStart(2, '0')} / Expertise
          </div>
          <div className='col-span-9 flex flex-wrap gap-2'>
            {skillsList.map((skill, idx) => (
              <span
                key={idx}
                className='text-[10px] font-medium px-2.5 py-1 rounded-sm bg-zinc-100 border border-zinc-200/80'
                style={{ color: primaryColor }}
              >
                {skill}
              </span>
            ))}
          </div>
        </section>
      )}

      {sectionOrder.map(key => renderSection(key))}

      {(validCerts.length > 0 || validLangs.length > 0 || validCustomItems.length > 0) && (
        <div className='grid grid-cols-12 gap-6 items-start pt-1'>
          <div className='col-span-3 text-[11px] font-mono font-bold tracking-widest uppercase text-zinc-400'>
            {String(secNum).padStart(2, '0')} / Extras
          </div>
          <div className='col-span-9 space-y-4'>
            <ExtraSectionsBlock
              validCerts={validCerts}
              validLangs={validLangs}
              customTitle={customTitle}
              validCustomItems={validCustomItems}
              accentColor={accentColor}
              primaryColor={primaryColor}
              headingClass='text-[11px] font-bold uppercase tracking-wider mb-1.5'
              borderColor='transparent'
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default TemplateSeven
