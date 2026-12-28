import { useCVStore } from '../../store/useCVStore'
import {
  BulletText,
  ExtraSectionsBlock,
  prepareTemplateData,
  TemplateQRBadge,
} from './templatePartials'

const TemplateFive = ({ data, printRef }) => {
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
    primary: '#111827',
    accent: '#1d4ed8',
    font: 'inter',
  })

  const formattedSkills = skillsList.join(' • ')

  const sectionBlocks = {
    experience: validExp.length > 0 && (
      <section key='experience'>
        <h2
          className='text-xs font-bold uppercase tracking-widest border-b pb-1 mb-3'
          style={{ color: accentColor, borderColor: '#e5e7eb' }}
        >
          Professional Experience
        </h2>
        <div className='space-y-3'>
          {validExp.map((exp, i) => (
            <div key={i} className='space-y-1 break-inside-avoid'>
              <div className='flex justify-between items-baseline font-semibold' style={{ color: primaryColor }}>
                <span>
                  {exp?.position}{' '}
                  {exp?.company && <span className='font-normal text-gray-600'>| {exp.company}</span>}
                </span>
                <span className='text-xs text-gray-500 font-medium'>{exp?.duration}</span>
              </div>
              <BulletText text={exp?.description} className='text-xs text-gray-700 leading-relaxed' />
            </div>
          ))}
        </div>
      </section>
    ),
    projects: validProjects.length > 0 && (
      <section key='projects'>
        <h2
          className='text-xs font-bold uppercase tracking-widest border-b pb-1 mb-3'
          style={{ color: accentColor, borderColor: '#e5e7eb' }}
        >
          Key Projects
        </h2>
        <div className='space-y-3'>
          {validProjects.map((proj, i) => (
            <div key={i} className='space-y-1 break-inside-avoid'>
              <div className='flex justify-between items-baseline'>
                <span className='font-semibold' style={{ color: primaryColor }}>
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
                      Source Code
                    </a>
                  )}
                </div>
              </div>
              <BulletText text={proj?.description} className='text-gray-700 text-xs' />
            </div>
          ))}
        </div>
      </section>
    ),
    academics: educationText && (
      <section key='academics' className='break-inside-avoid'>
        <h2
          className='text-xs font-bold uppercase tracking-widest border-b pb-1 mb-2'
          style={{ color: accentColor, borderColor: '#e5e7eb' }}
        >
          Education & Certifications
        </h2>
        <p className='text-gray-800 whitespace-pre-line text-xs'>{educationText}</p>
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
      <header className='border-b-2 pb-4 flex items-start justify-between gap-4' style={{ borderColor: accentColor }}>
        <div className='flex-1 text-center space-y-1'>
          {personalDetails?.photo && (
            <div className='flex justify-center mb-2'>
              <img
                src={personalDetails.photo}
                alt='Profile'
                className='w-20 h-20 rounded-full object-cover border-2 border-gray-300 shadow-sm'
              />
            </div>
          )}
          <h1 className='text-3xl font-extrabold uppercase tracking-wide' style={{ color: accentColor }}>
            {personalDetails?.name || 'Your Full Name'}
          </h1>
          {personalDetails?.role && (
            <p className='text-base font-semibold tracking-wide uppercase' style={{ color: primaryColor }}>
              {personalDetails.role}
            </p>
          )}
          <div className='text-xs text-gray-600 flex flex-wrap justify-center gap-x-2 gap-y-0.5 pt-1'>
            {personalDetails?.email && <span>{personalDetails.email}</span>}
            {personalDetails?.phone && <span>• {personalDetails.phone}</span>}
            {personalDetails?.address && <span>• {personalDetails.address}</span>}
            {socialLinks.map((link, idx) => (
              <span key={idx}>
                •{' '}
                <a href={link.url} target='_blank' rel='noreferrer' className='underline' style={{ color: accentColor }}>
                  {link.label}
                </a>
              </span>
            ))}
          </div>
        </div>
        <TemplateQRBadge showQR={showQR} shareId={shareId} accentColor={accentColor} />
      </header>

      {personalDetails?.overview && (
        <section className='break-inside-avoid'>
          <h2
            className='text-xs font-bold uppercase tracking-widest border-b pb-1 mb-2'
            style={{ color: accentColor, borderColor: '#e5e7eb' }}
          >
            Professional Summary
          </h2>
          <p className='text-gray-700 whitespace-pre-line text-justify'>
            {personalDetails.overview}
          </p>
        </section>
      )}

      {formattedSkills && (
        <section className='break-inside-avoid'>
          <h2
            className='text-xs font-bold uppercase tracking-widest border-b pb-1 mb-2'
            style={{ color: accentColor, borderColor: '#e5e7eb' }}
          >
            Core Competencies & Skills
          </h2>
          <p className='font-medium' style={{ color: primaryColor }}>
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
        headingClass='text-xs font-bold uppercase tracking-widest border-b pb-1 mb-2'
        borderColor='#e5e7eb'
      />

      {academics?.['extracurricular-activity'] && (
        <section className='break-inside-avoid'>
          <h2
            className='text-xs font-bold uppercase tracking-widest border-b pb-1 mb-2'
            style={{ color: accentColor, borderColor: '#e5e7eb' }}
          >
            Activities & Achievements
          </h2>
          <BulletText text={academics['extracurricular-activity']} className='text-gray-800 text-xs' />
        </section>
      )}
    </div>
  )
}

export default TemplateFive
