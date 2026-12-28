import React from 'react'
import { useCVStore } from '../../store/useCVStore'
import {
  BulletText,
  ExternalArrowSvg,
  ExtraSectionsBlock,
  LinkSvg,
  MailSvg,
  PhoneSvg,
  PinSvg,
  prepareTemplateData,
  TemplateQRBadge,
} from './templatePartials'

const TemplateEight = ({ data, printRef }) => {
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
    accent: '#d97706',
    font: 'inter',
  })

  const mainBlocks = {
    experience: validExp.length > 0 && (
      <section key='experience' className='space-y-3.5'>
        <div className='flex items-center gap-2'>
          <div className='w-2 h-4 rounded-xs' style={{ backgroundColor: accentColor }} />
          <h2 className='text-xs font-black uppercase tracking-wider' style={{ color: primaryColor }}>
            Career History & Impact
          </h2>
        </div>
        <div className='space-y-4'>
          {validExp.map((exp, idx) => (
            <div key={idx} className='space-y-1 break-inside-avoid'>
              <div className='flex justify-between items-baseline'>
                <h3 className='font-bold text-sm' style={{ color: primaryColor }}>
                  {exp?.position}
                </h3>
                <span className='text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded'>
                  {exp?.duration}
                </span>
              </div>
              <p className='text-xs font-semibold' style={{ color: accentColor }}>
                {exp?.company}
              </p>
              <BulletText text={exp?.description} className='text-xs text-slate-600 pt-1 leading-relaxed' />
            </div>
          ))}
        </div>
      </section>
    ),
    projects: validProjects.length > 0 && (
      <section key='projects' className='space-y-3'>
        <div className='flex items-center gap-2'>
          <div className='w-2 h-4 rounded-xs' style={{ backgroundColor: accentColor }} />
          <h2 className='text-xs font-black uppercase tracking-wider' style={{ color: primaryColor }}>
            Key Initiatives & Projects
          </h2>
        </div>
        <div className='space-y-3'>
          {validProjects.map((proj, idx) => (
            <div key={idx} className='p-3 rounded-lg border border-slate-200/90 space-y-1 break-inside-avoid'>
              <div className='flex justify-between items-start'>
                <h3 className='font-bold text-xs' style={{ color: primaryColor }}>
                  {proj?.title}
                </h3>
                <div className='flex gap-2.5 text-[10px] font-semibold'>
                  {proj?.live && (
                    <a href={proj.live} target='_blank' rel='noreferrer' style={{ color: accentColor }} className='hover:underline inline-flex items-center'>
                      Live URL <ExternalArrowSvg color={accentColor} size={9} />
                    </a>
                  )}
                  {proj?.github && (
                    <a href={proj.github} target='_blank' rel='noreferrer' className='text-slate-500 hover:underline inline-flex items-center'>
                      Repo <ExternalArrowSvg color='#64748b' size={9} />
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
      className='bg-white w-full box-border flex overflow-hidden'
    >
      {/* 1. Deep Sidebar (34% width) */}
      <div
        style={{ backgroundColor: primaryColor }}
        className='w-[34%] p-8 text-slate-200 flex flex-col justify-between space-y-6 shrink-0'
      >
        <div className='space-y-6'>
          {personalDetails?.photo ? (
            <div className='flex justify-center'>
              <img
                src={personalDetails.photo}
                alt='Profile'
                className='w-28 h-28 rounded-full object-cover border-4 shadow-xl'
                style={{ borderColor: accentColor }}
              />
            </div>
          ) : (
            <div className='w-16 h-1 rounded-full' style={{ backgroundColor: accentColor }} />
          )}

          <div className='text-center space-y-1'>
            <h1 className='text-2xl font-black text-white tracking-tight'>
              {personalDetails?.name || 'Your Full Name'}
            </h1>
            {personalDetails?.role && (
              <p className='text-xs font-bold uppercase tracking-wider' style={{ color: accentColor }}>
                {personalDetails.role}
              </p>
            )}
          </div>

          <hr className='border-white/15' />

          <div className='space-y-2.5 text-xs text-slate-300'>
            <p className='text-[10px] font-bold uppercase tracking-widest text-slate-400'>
              Contact
            </p>
            {personalDetails?.email && (
              <p className='break-all flex items-center gap-2'>
                <MailSvg color={accentColor} />
                <span>{personalDetails.email}</span>
              </p>
            )}
            {personalDetails?.phone && (
              <p className='flex items-center gap-2'>
                <PhoneSvg color={accentColor} />
                <span>{personalDetails.phone}</span>
              </p>
            )}
            {personalDetails?.address && (
              <p className='flex items-center gap-2'>
                <PinSvg color={accentColor} />
                <span>{personalDetails.address}</span>
              </p>
            )}
            {socialLinks.map((link, idx) => (
              <p key={idx} className='flex items-center gap-2'>
                <LinkSvg color={accentColor} />
                <a href={link.url} target='_blank' rel='noreferrer' className='underline text-slate-200'>
                  {link.label}
                </a>
              </p>
            ))}
          </div>

          {skillsList.length > 0 && (
            <div className='space-y-2.5 break-inside-avoid'>
              <p className='text-[10px] font-bold uppercase tracking-widest text-slate-400'>
                Core Competencies
              </p>
              <div className='flex flex-wrap gap-1.5'>
                {skillsList.map((skill, idx) => (
                  <span
                    key={idx}
                    className='text-[10px] font-medium px-2 py-1 rounded bg-white/10 text-slate-100 border border-white/15'
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {educationText && (
            <div className='space-y-1.5 break-inside-avoid'>
              <p className='text-[10px] font-bold uppercase tracking-widest text-slate-400'>
                Education
              </p>
              <p className='text-xs text-slate-200 leading-relaxed whitespace-pre-line'>{educationText}</p>
            </div>
          )}

          {validLangs.length > 0 && (
            <div className='space-y-1.5 break-inside-avoid'>
              <p className='text-[10px] font-bold uppercase tracking-widest text-slate-400'>
                Languages
              </p>
              <p className='text-xs text-slate-200 leading-relaxed'>
                {validLangs.map(l => `${l.name}${l.level ? ` (${l.level})` : ''}`).join(' • ')}
              </p>
            </div>
          )}
        </div>

        <div className='pt-4 border-t border-white/15 flex flex-col items-center gap-3'>
          <TemplateQRBadge showQR={showQR} shareId={shareId} accentColor={accentColor} />
          <span className='text-[10px] text-slate-400 font-mono'>
            CURRICULUM VITAE
          </span>
        </div>
      </div>

      {/* 2. Main Executive White Column (66% width) */}
      <div className='w-[66%] p-9 space-y-6 flex-1 text-slate-800'>
        {personalDetails?.overview && (
          <section className='space-y-2 break-inside-avoid'>
            <div className='flex items-center gap-2'>
              <div className='w-2 h-4 rounded-xs' style={{ backgroundColor: accentColor }} />
              <h2 className='text-xs font-black uppercase tracking-wider' style={{ color: primaryColor }}>
                Executive Profile
              </h2>
            </div>
            <p className='text-xs leading-relaxed text-slate-600 whitespace-pre-line'>
              {personalDetails.overview}
            </p>
          </section>
        )}

        {sectionOrder.map(key => mainBlocks[key]).filter(Boolean)}

        <ExtraSectionsBlock
          validCerts={validCerts}
          validLangs={[]}
          customTitle={customTitle}
          validCustomItems={validCustomItems}
          accentColor={accentColor}
          primaryColor={primaryColor}
          headingClass='text-xs font-black uppercase tracking-wider border-b pb-1 mb-2'
          borderColor='#e2e8f0'
        />

        {academics?.['extracurricular-activity'] && (
          <section className='space-y-2 break-inside-avoid'>
            <div className='flex items-center gap-2'>
              <div className='w-2 h-4 rounded-xs' style={{ backgroundColor: accentColor }} />
              <h2 className='text-xs font-black uppercase tracking-wider' style={{ color: primaryColor }}>
                Leadership & Accolades
              </h2>
            </div>
            <BulletText text={academics['extracurricular-activity']} className='text-xs text-slate-600 leading-relaxed' />
          </section>
        )}
      </div>
    </div>
  )
}

export default TemplateEight
