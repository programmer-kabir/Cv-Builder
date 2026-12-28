import { useCVStore } from '../../store/useCVStore'
import {
  BulletText,
  ExtraSectionsBlock,
  prepareTemplateData,
  TemplateQRBadge,
} from './templatePartials'

const TemplateOne = ({ data, printRef }) => {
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

  const sectionBlocks = {
    experience: validExp.length > 0 && (
      <section key='experience' className='space-y-2'>
        <h2
          className='text-base font-bold underline cursor-default'
          style={{ color: accentColor, textUnderlineOffset: '4px' }}
        >
          Experience
        </h2>
        <div className='space-y-2.5'>
          {validExp.map((exp, i) => (
            <div key={i} className='space-y-0.5 break-inside-avoid'>
              <p className='text-xs sm:text-sm' style={{ color: primaryColor }}>
                <strong>{exp?.position}</strong>
                {exp?.company && ` @ ${exp.company}`}{' '}
                {exp?.duration && <span className='text-slate-500'>({exp.duration})</span>}
              </p>
              <BulletText text={exp?.description} className='text-xs text-slate-600 leading-relaxed' />
            </div>
          ))}
        </div>
      </section>
    ),
    projects: validProjects.length > 0 && (
      <section key='projects' className='space-y-2'>
        <h2
          className='text-base font-bold underline cursor-default'
          style={{ color: accentColor, textUnderlineOffset: '4px' }}
        >
          Projects
        </h2>
        <div className='space-y-2.5'>
          {validProjects.map((proj, i) => (
            <div key={i} className='space-y-0.5 text-xs sm:text-sm break-inside-avoid'>
              <div className='flex flex-wrap justify-between items-baseline gap-2'>
                <p style={{ color: primaryColor }}>
                  <strong>{proj?.title}</strong>
                </p>
                <div className='text-xs space-x-2'>
                  {proj?.live && (
                    <a href={proj.live} target='_blank' rel='noreferrer' className='underline' style={{ color: accentColor }}>
                      Live
                    </a>
                  )}
                  {proj?.github && (
                    <a href={proj.github} target='_blank' rel='noreferrer' className='underline' style={{ color: accentColor }}>
                      GitHub
                    </a>
                  )}
                </div>
              </div>
              <BulletText text={proj?.description} className='text-xs text-slate-700 leading-relaxed' />
            </div>
          ))}
        </div>
      </section>
    ),
    academics: educationText && (
      <section key='academics' className='space-y-1.5 break-inside-avoid'>
        <h2
          className='text-base font-bold underline cursor-default'
          style={{ color: accentColor, textUnderlineOffset: '4px' }}
        >
          Academics
        </h2>
        <p className='whitespace-pre-line text-slate-700 text-xs sm:text-sm leading-relaxed'>
          {educationText}
        </p>
      </section>
    ),
  }

  return (
    <div
      ref={printRef}
      style={{ fontFamily, color: primaryColor, minHeight: '1123px' }}
      className='bg-white space-y-5 p-10 text-sm leading-relaxed w-full box-border'
    >
      {/* Header */}
      <div className='flex items-start justify-between gap-4'>
        <div className='flex-1 space-y-1.5 text-center'>
          {personalDetails?.photo && (
            <div className='flex justify-center mb-2'>
              <img
                src={personalDetails.photo}
                alt='Profile'
                className='w-20 h-20 rounded-full object-cover border-2 shadow-xs'
                style={{ borderColor: accentColor }}
              />
            </div>
          )}
          <h1 className='text-3xl font-bold tracking-tight' style={{ color: accentColor }}>
            {personalDetails?.name || 'Your Full Name'}
          </h1>
          {personalDetails?.role && (
            <p className='font-bold text-sm' style={{ color: primaryColor }}>
              {personalDetails.role}
            </p>
          )}
          <p className='text-slate-500 text-xs flex flex-wrap justify-center gap-x-2 gap-y-0.5'>
            {personalDetails?.email && <span>{personalDetails.email}</span>}
            {personalDetails?.phone && <span>| {personalDetails.phone}</span>}
            {personalDetails?.address && <span>| {personalDetails.address}</span>}
          </p>
          {socialLinks.length > 0 && (
            <p className='text-xs flex flex-wrap justify-center gap-x-3 pt-0.5'>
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
            </p>
          )}
        </div>
        <TemplateQRBadge showQR={showQR} shareId={shareId} accentColor={accentColor} />
      </div>

      <hr className='border-slate-200' />

      {/* Overview */}
      {personalDetails?.overview && (
        <section className='space-y-1.5 break-inside-avoid'>
          <h2
            className='text-base font-bold underline cursor-default'
            style={{ color: accentColor, textUnderlineOffset: '4px' }}
          >
            Overview
          </h2>
          <p className='break-words whitespace-pre-line text-slate-700 text-xs sm:text-sm leading-relaxed'>
            {personalDetails.overview}
          </p>
        </section>
      )}

      {/* Skills */}
      {skillsList.length > 0 && (
        <section className='space-y-1.5 break-inside-avoid'>
          <h2
            className='text-base font-bold underline cursor-default'
            style={{ color: accentColor, textUnderlineOffset: '4px' }}
          >
            Skills
          </h2>
          <p className='text-xs sm:text-sm leading-relaxed' style={{ color: primaryColor }}>
            {skillsList.join(', ')}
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
        headingClass='text-base font-bold underline pb-0.5 mb-1.5'
        borderColor='transparent'
      />

      {academics?.['extracurricular-activity'] && (
        <section className='space-y-1.5 break-inside-avoid'>
          <h2
            className='text-base font-bold underline cursor-default'
            style={{ color: accentColor, textUnderlineOffset: '4px' }}
          >
            Extracurriculars
          </h2>
          <BulletText text={academics['extracurricular-activity']} className='text-slate-700 text-xs sm:text-sm leading-relaxed' />
        </section>
      )}
    </div>
  )
}

export default TemplateOne
