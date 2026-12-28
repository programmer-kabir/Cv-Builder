import { useCVStore } from '../../store/useCVStore'
import {
  BulletText,
  ExtraSectionsBlock,
  prepareTemplateData,
  TemplateQRBadge,
} from './templatePartials'

const TemplateTwo = ({ data, printRef }) => {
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
    primary: '#1e293b',
    accent: '#2563eb',
    font: 'inter',
  })

  const formattedSkills = skillsList.join(' • ')

  const sectionBlocks = {
    experience: validExp.length > 0 && (
      <section key='experience'>
        <h2
          className='text-xs font-bold uppercase tracking-widest pb-1 mb-2.5 border-b'
          style={{ color: accentColor, borderColor: '#e2e8f0' }}
        >
          Work Experience
        </h2>
        <div className='space-y-3'>
          {validExp.map((exp, i) => (
            <div key={i} className='space-y-1 break-inside-avoid'>
              <div className='flex justify-between items-baseline font-semibold text-xs sm:text-sm' style={{ color: primaryColor }}>
                <span>
                  {exp?.position}{' '}
                  {exp?.company && <span className='font-normal text-slate-600'>at {exp.company}</span>}
                </span>
                <span className='text-xs text-slate-500 font-normal'>{exp?.duration}</span>
              </div>
              <BulletText text={exp?.description} className='text-xs text-slate-600 leading-relaxed' />
            </div>
          ))}
        </div>
      </section>
    ),
    projects: validProjects.length > 0 && (
      <section key='projects'>
        <h2
          className='text-xs font-bold uppercase tracking-widest pb-1 mb-2.5 border-b'
          style={{ color: accentColor, borderColor: '#e2e8f0' }}
        >
          Key Projects
        </h2>
        <div className='space-y-3'>
          {validProjects.map((proj, i) => (
            <div key={i} className='space-y-1 break-inside-avoid'>
              <div className='flex justify-between items-baseline'>
                <span className='font-semibold text-xs sm:text-sm' style={{ color: primaryColor }}>
                  {proj?.title}
                </span>
                <div className='text-xs space-x-2'>
                  {proj?.live && (
                    <a href={proj.live} target='_blank' rel='noreferrer' className='underline' style={{ color: accentColor }}>
                      Live Demo
                    </a>
                  )}
                  {proj?.github && (
                    <a href={proj.github} target='_blank' rel='noreferrer' className='underline' style={{ color: accentColor }}>
                      GitHub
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
    academics: educationText && (
      <section key='academics' className='break-inside-avoid'>
        <h2
          className='text-xs font-bold uppercase tracking-widest pb-1 mb-2 border-b'
          style={{ color: accentColor, borderColor: '#e2e8f0' }}
        >
          Education
        </h2>
        <p className='text-xs sm:text-sm text-slate-700 whitespace-pre-line'>{educationText}</p>
      </section>
    ),
  }

  return (
    <div
      ref={printRef}
      style={{ fontFamily, color: primaryColor, minHeight: '1123px' }}
      className='bg-white p-10 space-y-5 text-sm leading-relaxed w-full box-border'
    >
      {/* Header */}
      <div className='border-b-2 pb-4 flex justify-between items-start gap-4' style={{ borderColor: accentColor }}>
        <div className='flex-1 space-y-1.5'>
          {personalDetails?.photo && (
            <div className='flex mb-2'>
              <img
                src={personalDetails.photo}
                alt='Profile'
                className='w-16 h-16 rounded-full object-cover border-2 shadow-xs'
                style={{ borderColor: accentColor }}
              />
            </div>
          )}
          <div className='flex justify-between items-baseline gap-2'>
            <h1 className='text-3xl font-extrabold tracking-tight' style={{ color: accentColor }}>
              {personalDetails?.name || 'Your Full Name'}
            </h1>
            {personalDetails?.role && (
              <p className='text-sm font-semibold uppercase tracking-wider text-right' style={{ color: primaryColor }}>
                {personalDetails.role}
              </p>
            )}
          </div>
          <div className='text-xs text-slate-600 flex flex-wrap gap-x-2 gap-y-0.5 pt-1'>
            {personalDetails?.email && <span>{personalDetails.email}</span>}
            {personalDetails?.phone && <span>| {personalDetails.phone}</span>}
            {personalDetails?.address && <span>| {personalDetails.address}</span>}
            {socialLinks.map((link, idx) => (
              <span key={idx}>
                |{' '}
                <a href={link.url} target='_blank' rel='noreferrer' className='underline' style={{ color: accentColor }}>
                  {link.label}
                </a>
              </span>
            ))}
          </div>
        </div>
        <TemplateQRBadge showQR={showQR} shareId={shareId} accentColor={accentColor} />
      </div>

      {personalDetails?.overview && (
        <section className='break-inside-avoid'>
          <h2
            className='text-xs font-bold uppercase tracking-widest pb-1 mb-2 border-b'
            style={{ color: accentColor, borderColor: '#e2e8f0' }}
          >
            Professional Summary
          </h2>
          <p className='break-words whitespace-pre-line text-slate-700 text-xs sm:text-sm'>
            {personalDetails.overview}
          </p>
        </section>
      )}

      {formattedSkills && (
        <section className='break-inside-avoid'>
          <h2
            className='text-xs font-bold uppercase tracking-widest pb-1 mb-2 border-b'
            style={{ color: accentColor, borderColor: '#e2e8f0' }}
          >
            Core Skills
          </h2>
          <p className='font-medium text-xs sm:text-sm' style={{ color: primaryColor }}>
            {formattedSkills}
          </p>
        </section>
      )}

      {sectionOrder.map(key => sectionBlocks[key])}

      <ExtraSectionsBlock
        validCerts={validCerts}
        validLangs={validLangs}
        customTitle={customTitle}
        validCustomItems={validCustomItems}
        accentColor={accentColor}
        primaryColor={primaryColor}
      />

      {academics?.['extracurricular-activity'] && (
        <section className='break-inside-avoid'>
          <h2
            className='text-xs font-bold uppercase tracking-widest pb-1 mb-2 border-b'
            style={{ color: accentColor, borderColor: '#e2e8f0' }}
          >
            Activities & Achievements
          </h2>
          <BulletText text={academics['extracurricular-activity']} className='text-xs sm:text-sm text-slate-700' />
        </section>
      )}
    </div>
  )
}

export default TemplateTwo
