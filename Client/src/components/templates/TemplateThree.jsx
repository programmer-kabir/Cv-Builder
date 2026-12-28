import { useCVStore } from '../../store/useCVStore'
import {
  BulletText,
  ExtraSectionsBlock,
  LinkSvg,
  MailSvg,
  PhoneSvg,
  PinSvg,
  prepareTemplateData,
  TemplateQRBadge,
} from './templatePartials'

const TemplateThree = ({ data, printRef }) => {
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
      <section key='experience' className='space-y-3'>
        <h2 className='text-lg font-bold border-b border-gray-200 pb-1' style={{ color: accentColor }}>
          Work Experience
        </h2>
        {validExp.map((exp, i) => (
          <div
            key={i}
            style={{ backgroundColor: '#f9fafb' }}
            className='p-3.5 rounded border border-gray-100 break-inside-avoid space-y-1'
          >
            <div className='flex justify-between items-baseline font-semibold text-sm' style={{ color: primaryColor }}>
              <span>{exp?.position}</span>
              <span className='text-xs text-gray-500 font-normal'>{exp?.duration}</span>
            </div>
            <p className='text-xs text-gray-600 font-medium'>{exp?.company}</p>
            <BulletText text={exp?.description} className='text-xs text-gray-600 leading-relaxed pt-0.5' />
          </div>
        ))}
      </section>
    ),
    projects: validProjects.length > 0 && (
      <section key='projects' className='space-y-3'>
        <h2 className='text-lg font-bold border-b border-gray-200 pb-1' style={{ color: accentColor }}>
          Projects
        </h2>
        {validProjects.map((proj, i) => (
          <div
            key={i}
            style={{ backgroundColor: '#f9fafb' }}
            className='p-3.5 rounded border border-gray-100 space-y-1 break-inside-avoid'
          >
            <div className='flex justify-between items-baseline'>
              <span className='font-semibold text-sm' style={{ color: primaryColor }}>
                {proj?.title}
              </span>
              <div className='text-xs space-x-2'>
                {proj?.live && (
                  <a href={proj.live} target='_blank' rel='noreferrer' className='underline' style={{ color: accentColor }}>
                    Live
                  </a>
                )}
                {proj?.github && (
                  <a href={proj.github} target='_blank' rel='noreferrer' className='underline' style={{ color: accentColor }}>
                    Code
                  </a>
                )}
              </div>
            </div>
            <BulletText text={proj?.description} className='text-xs text-gray-600 leading-relaxed' />
          </div>
        ))}
      </section>
    ),
    academics: educationText && (
      <section key='academics' className='space-y-2 break-inside-avoid'>
        <h2 className='text-lg font-bold border-b border-gray-200 pb-1' style={{ color: accentColor }}>
          Education
        </h2>
        <p className='text-xs text-gray-700 whitespace-pre-line bg-gray-50 p-3 rounded'>
          {educationText}
        </p>
      </section>
    ),
  }

  return (
    <div
      ref={printRef}
      className='flex overflow-hidden bg-white w-full box-border'
      style={{ fontFamily, color: primaryColor, minHeight: '1123px' }}
    >
      {/* Sidebar */}
      <div
        style={{ backgroundColor: '#f3f4f6' }}
        className='w-[37%] p-6 space-y-4 wrap-break-word border-r border-gray-200 shrink-0'
      >
        {personalDetails?.photo && (
          <div className='flex justify-center mb-3'>
            <img
              src={personalDetails.photo}
              alt='Profile'
              className='w-24 h-24 rounded-full object-cover border-2 shadow-sm'
              style={{ borderColor: accentColor }}
            />
          </div>
        )}
        <h1 className='text-2xl font-bold' style={{ color: accentColor }}>
          {personalDetails?.name || 'Your Full Name'}
        </h1>
        {personalDetails?.role && (
          <p className='text-sm font-semibold -mt-2' style={{ color: primaryColor }}>
            {personalDetails.role}
          </p>
        )}
        <div className='text-xs text-gray-600 space-y-1.5 pt-2'>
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
              <a href={link.url} target='_blank' rel='noreferrer' className='underline' style={{ color: accentColor }}>
                {link.label}
              </a>
            </p>
          ))}
        </div>

        {personalDetails?.overview && (
          <div className='mt-6 break-inside-avoid'>
            <h2 className='text-base font-bold pb-1 border-b border-gray-300' style={{ color: accentColor }}>
              Overview
            </h2>
            <p className='break-words whitespace-pre-line text-xs text-gray-700 pt-2'>
              {personalDetails.overview}
            </p>
          </div>
        )}

        {skillsList.length > 0 && (
          <div className='mt-6 break-inside-avoid'>
            <h2 className='text-base font-bold pb-1 border-b border-gray-300' style={{ color: accentColor }}>
              Skills
            </h2>
            <div className='flex flex-wrap gap-1.5 pt-2'>
              {skillsList.map((skill, idx) => (
                <span
                  key={idx}
                  className='px-2 py-0.5 text-xs rounded font-medium bg-white border border-gray-300'
                  style={{ color: primaryColor }}
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {academics?.['extracurricular-activity'] && (
          <div className='mt-6 break-inside-avoid'>
            <h2 className='text-base font-bold pb-1 border-b border-gray-300' style={{ color: accentColor }}>
              Activities
            </h2>
            <BulletText text={academics['extracurricular-activity']} className='text-xs text-gray-700 pt-2' />
          </div>
        )}

        <div className='pt-2'>
          <TemplateQRBadge showQR={showQR} shareId={shareId} accentColor={accentColor} />
        </div>
      </div>

      {/* Main Content Area */}
      <div className='w-[63%] p-7 space-y-5 bg-white'>
        {sectionOrder.map(key => sectionBlocks[key])}

        <ExtraSectionsBlock
          validCerts={validCerts}
          validLangs={validLangs}
          customTitle={customTitle}
          validCustomItems={validCustomItems}
          accentColor={accentColor}
          primaryColor={primaryColor}
          headingClass='text-lg font-bold border-b pb-1 mb-2'
          borderColor='#e5e7eb'
        />
      </div>
    </div>
  )
}

export default TemplateThree
