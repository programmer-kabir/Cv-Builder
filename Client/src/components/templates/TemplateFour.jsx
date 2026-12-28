import { useCVStore } from '../../store/useCVStore'
import {
  BulletText,
  ExtraSectionsBlock,
  prepareTemplateData,
  TemplateQRBadge,
} from './templatePartials'

const TemplateFour = ({ data, printRef }) => {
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
    accent: '#6366f1',
    font: 'inter',
  })

  const sectionBlocks = {
    experience: validExp.length > 0 && (
      <section key='experience'>
        <h2 className='text-lg font-semibold' style={{ color: accentColor }}>
          Experience
        </h2>
        <div className='space-y-2.5 pt-1'>
          {validExp.map((exp, i) => (
            <div key={i} className='break-inside-avoid space-y-0.5'>
              <p className='text-xs sm:text-sm' style={{ color: primaryColor }}>
                <strong>{exp?.position}</strong>
                {exp?.company && ` at ${exp.company}`} {exp?.duration && `(${exp.duration})`}
              </p>
              <BulletText text={exp?.description} className='text-xs text-gray-600 leading-relaxed' />
            </div>
          ))}
        </div>
      </section>
    ),
    projects: validProjects.length > 0 && (
      <section key='projects'>
        <h2 className='text-lg font-semibold' style={{ color: accentColor }}>
          Projects
        </h2>
        <div className='space-y-2 pt-1'>
          {validProjects.map((proj, i) => (
            <div key={i} className='space-y-0.5 break-inside-avoid'>
              <div className='flex items-center gap-2'>
                <strong style={{ color: primaryColor }}>{proj?.title}</strong>
                {proj?.live && (
                  <a href={proj.live} target='_blank' rel='noreferrer' className='text-xs font-semibold underline' style={{ color: accentColor }}>
                    Demo
                  </a>
                )}
                {proj?.live && proj?.github && <span>•</span>}
                {proj?.github && (
                  <a href={proj.github} target='_blank' rel='noreferrer' className='text-xs font-semibold underline' style={{ color: accentColor }}>
                    Code
                  </a>
                )}
              </div>
              <BulletText text={proj?.description} className='text-xs text-gray-600 pl-1' />
            </div>
          ))}
        </div>
      </section>
    ),
    academics: educationText && (
      <section key='academics' className='break-inside-avoid'>
        <h2 className='text-lg font-semibold' style={{ color: accentColor }}>
          Academics
        </h2>
        <p className='whitespace-pre-line text-gray-700 text-xs sm:text-sm'>{educationText}</p>
      </section>
    ),
  }

  return (
    <div
      ref={printRef}
      style={{ fontFamily, color: primaryColor, minHeight: '1123px' }}
      className='bg-white space-y-6 p-10 w-full box-border'
    >
      <section className='flex justify-between items-center gap-4'>
        <div className='flex items-center gap-4'>
          {personalDetails?.photo && (
            <img
              src={personalDetails.photo}
              alt='Profile'
              className='w-16 h-16 rounded-full object-cover border-2 shadow-sm'
              style={{ borderColor: accentColor }}
            />
          )}
          <div>
            <h1 className='text-3xl font-bold' style={{ color: accentColor }}>
              {personalDetails?.name || 'Your Full Name'}
            </h1>
            {personalDetails?.role && (
              <p className='text-base font-semibold' style={{ color: primaryColor }}>
                {personalDetails.role}
              </p>
            )}
          </div>
        </div>

        <div className='flex items-center gap-3'>
          <div className='text-right text-xs text-gray-600 space-y-0.5'>
            {personalDetails?.address && (
              <p className='font-medium' style={{ color: primaryColor }}>
                {personalDetails.address}
              </p>
            )}
            {personalDetails?.email && <p>Email: {personalDetails.email}</p>}
            {personalDetails?.phone && <p>Phone: {personalDetails.phone}</p>}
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
      </section>

      <hr className='border-gray-200' />

      {personalDetails?.overview && (
        <section className='break-inside-avoid'>
          <h2 className='text-lg font-semibold' style={{ color: accentColor }}>
            Overview
          </h2>
          <p className='break-words whitespace-pre-line text-gray-700 text-xs sm:text-sm'>
            {personalDetails.overview}
          </p>
        </section>
      )}

      {skillsList.length > 0 && (
        <section className='break-inside-avoid'>
          <h2 className='text-lg font-semibold' style={{ color: accentColor }}>
            Skills
          </h2>
          <div className='flex flex-wrap gap-1.5 pt-1'>
            {skillsList.map((skill, idx) => (
              <span
                key={idx}
                className='px-2 py-0.5 text-xs rounded bg-gray-100 font-medium'
                style={{ color: primaryColor }}
              >
                {skill}
              </span>
            ))}
          </div>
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
        headingClass='text-lg font-semibold mb-1'
        borderColor='transparent'
      />

      {academics?.['extracurricular-activity'] && (
        <section className='break-inside-avoid'>
          <h2 className='text-lg font-semibold' style={{ color: accentColor }}>
            Extracurriculars
          </h2>
          <BulletText text={academics['extracurricular-activity']} className='text-gray-700 text-xs sm:text-sm' />
        </section>
      )}
    </div>
  )
}

export default TemplateFour
