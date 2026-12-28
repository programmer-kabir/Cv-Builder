import React from 'react'
import QRCodeSVG from '../ui/QRCodeSVG'
import {
  filterValidCertifications,
  filterValidCustomItems,
  filterValidExperience,
  filterValidLanguages,
  filterValidProjects,
  formatEducationDisplay,
  getSocialLinks,
  normalizeSkills,
  resolveTemplateTheme,
} from './templateHelpers'

export const MailSvg = ({ color = 'currentColor', size = 12 }) => (
  <svg width={size} height={size} viewBox='0 0 24 24' fill='none' stroke={color} strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' className='shrink-0 inline-block'>
    <rect width='20' height='16' x='2' y='4' rx='2' />
    <path d='m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7' />
  </svg>
)

export const PhoneSvg = ({ color = 'currentColor', size = 12 }) => (
  <svg width={size} height={size} viewBox='0 0 24 24' fill='none' stroke={color} strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' className='shrink-0 inline-block'>
    <path d='M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z' />
  </svg>
)

export const PinSvg = ({ color = 'currentColor', size = 12 }) => (
  <svg width={size} height={size} viewBox='0 0 24 24' fill='none' stroke={color} strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' className='shrink-0 inline-block'>
    <path d='M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z' />
    <circle cx='12' cy='10' r='3' />
  </svg>
)

export const LinkSvg = ({ color = 'currentColor', size = 11 }) => (
  <svg width={size} height={size} viewBox='0 0 24 24' fill='none' stroke={color} strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' className='shrink-0 inline-block'>
    <path d='M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71' />
    <path d='M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71' />
  </svg>
)

export const ExternalArrowSvg = ({ color = 'currentColor', size = 10 }) => (
  <svg width={size} height={size} viewBox='0 0 24 24' fill='none' stroke={color} strokeWidth='2.2' strokeLinecap='round' strokeLinejoin='round' className='shrink-0 inline-block ml-0.5'>
    <path d='M7 17 17 7' />
    <path d='M7 7h10v10' />
  </svg>
)

export const BulletText = ({ text, className = 'text-xs text-slate-600 leading-relaxed' }) => {
  if (!text) return null
  const lines = String(text)
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean)

  if (lines.length === 0) return null

  const hasBulletSyntax = lines.some(l => /^[•\-*]\s+/.test(l))
  if (hasBulletSyntax || lines.length > 1) {
    return (
      <ul className={`list-disc pl-4 space-y-0.5 ${className}`}>
        {lines.map((line, i) => (
          <li key={i}>{line.replace(/^[•\-*]\s+/, '')}</li>
        ))}
      </ul>
    )
  }

  return <p className={`whitespace-pre-line ${className}`}>{lines[0]}</p>
}

export const TemplateQRBadge = ({ showQR, shareId, accentColor = '#2563eb' }) => {
  if (!showQR || !shareId) return null
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  const shareUrl = `${origin}/share/${shareId}`

  return (
    <div className='inline-flex items-center gap-2 p-1.5 rounded-lg border border-slate-200 bg-white shrink-0 break-inside-avoid'>
      <QRCodeSVG value={shareUrl} size={46} fgColor='#0f172a' bgColor='#ffffff' />
      <div className='text-[9px] leading-tight text-slate-500 max-w-[64px]'>
        <span className='block font-bold uppercase' style={{ color: accentColor }}>
          Scan CV
        </span>
        <span>Live link</span>
      </div>
    </div>
  )
}

export const prepareTemplateData = (data, storeTheme, storeFont, defaults) => {
  const {
    personalDetails = {},
    experience = [],
    projects = [],
    academics = {},
    certifications = [],
    languages = [],
    customSection = {},
    hiddenSections = [],
    sectionOrder = ['experience', 'projects', 'academics'],
    showQR = false,
    _id = null,
  } = data || {}

  const theme = resolveTemplateTheme(data, storeTheme, storeFont, defaults)
  const skillsList = normalizeSkills(personalDetails?.skills)
  const socialLinks = getSocialLinks(personalDetails)
  const educationText = formatEducationDisplay(academics)
  const validExp = hiddenSections.includes('experience') ? [] : filterValidExperience(experience)
  const validProjects = hiddenSections.includes('projects') ? [] : filterValidProjects(projects)
  const validCerts = filterValidCertifications(certifications)
  const validLangs = filterValidLanguages(languages)
  const validCustomItems = filterValidCustomItems(customSection)

  return {
    personalDetails,
    academics,
    ...theme,
    skillsList,
    socialLinks,
    educationText,
    validExp,
    validProjects,
    validCerts,
    validLangs,
    customTitle: customSection?.title || 'Additional Highlights',
    validCustomItems,
    sectionOrder: Array.isArray(sectionOrder) && sectionOrder.length > 0
      ? sectionOrder
      : ['experience', 'projects', 'academics'],
    showQR,
    shareId: _id,
  }
}

export const ExtraSectionsBlock = ({
  validCerts,
  validLangs,
  customTitle,
  validCustomItems,
  accentColor,
  primaryColor,
  headingClass = 'text-xs font-bold uppercase tracking-widest pb-1 mb-2 border-b',
  borderColor = '#e2e8f0',
}) => {
  return (
    <>
      {validCerts.length > 0 && (
        <section className='break-inside-avoid'>
          <h2 className={headingClass} style={{ color: accentColor, borderColor }}>
            Certifications & Licenses
          </h2>
          <ul className='space-y-1 text-xs'>
            {validCerts.map((c, idx) => (
              <li key={idx} style={{ color: primaryColor }}>
                <strong>{c.name}</strong>
                {c.issuer && <span className='text-slate-600'> — {c.issuer}</span>}
                {c.date && <span className='text-slate-500'> ({c.date})</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {validLangs.length > 0 && (
        <section className='break-inside-avoid'>
          <h2 className={headingClass} style={{ color: accentColor, borderColor }}>
            Languages
          </h2>
          <p className='text-xs' style={{ color: primaryColor }}>
            {validLangs.map(l => `${l.name}${l.level ? ` (${l.level})` : ''}`).join('  •  ')}
          </p>
        </section>
      )}

      {validCustomItems.length > 0 && (
        <section className='break-inside-avoid space-y-2'>
          <h2 className={headingClass} style={{ color: accentColor, borderColor }}>
            {customTitle}
          </h2>
          {validCustomItems.map((item, idx) => (
            <div key={idx} className='space-y-0.5 break-inside-avoid'>
              <p className='text-xs font-semibold' style={{ color: primaryColor }}>
                {item.heading}
                {item.subheading && <span className='font-normal text-slate-500'> — {item.subheading}</span>}
              </p>
              <BulletText text={item.description} />
            </div>
          ))}
        </section>
      )}
    </>
  )
}
