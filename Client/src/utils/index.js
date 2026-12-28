import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import html2pdf from 'html2pdf.js'
import { saveAs } from 'file-saver'
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  TabStopPosition,
  TabStopType,
  BorderStyle,
} from 'docx'
import {
  filterValidCertifications,
  filterValidCustomItems,
  filterValidExperience,
  filterValidLanguages,
  filterValidProjects,
  formatEducationDisplay,
  normalizeSkills,
} from '../components/templates/templateHelpers'

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

/**
 * Vector ATS-Selectable Print-to-PDF via native @media print + @page A4 rules.
 * Preserves 100% selectable text, clickable URLs, crisp vector edges, and Page-2+ flow.
 */
export const printVectorPDF = (customName = '') => {
  const prevTitle = document.title
  const safeName = (customName || 'CV')
    .trim()
    .replace(/[^a-z0-9_\-\s]/gi, '')
    .replace(/\s+/g, '_')

  document.title = safeName || 'CV'
  window.print()
  setTimeout(() => {
    document.title = prevTitle
  }, 500)
}

/**
 * Convert modern CSS color functions (oklch, oklab, color-mix) to standard rgb/rgba
 * inside the html2canvas cloned document so html2canvas never fails parsing Tailwind v4 colors.
 */
const sanitizeClonedDocumentForPdf = (clonedDoc, targetEl) => {
  const canvas = clonedDoc.createElement('canvas')
  canvas.width = 1
  canvas.height = 1
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  const colorCache = new Map()

  const toRgba = cssColor => {
    if (!cssColor || cssColor === 'none' || cssColor === 'transparent') return cssColor
    if (!/oklch|oklab|color-mix|color\(/i.test(cssColor)) return cssColor
    if (cssColor.includes('var(')) return cssColor
    if (colorCache.has(cssColor)) return colorCache.get(cssColor)

    try {
      ctx.clearRect(0, 0, 1, 1)
      ctx.fillStyle = '#0f172a'
      ctx.fillStyle = cssColor
      ctx.fillRect(0, 0, 1, 1)
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data
      const rgba =
        a === 255 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${(a / 255).toFixed(3)})`
      colorCache.set(cssColor, rgba)
      return rgba
    } catch {
      return '#1e293b'
    }
  }

  let node = targetEl
  while (node && node !== clonedDoc.body) {
    if (node.style) {
      node.style.transform = 'none'
      node.style.maxHeight = 'none'
      node.style.overflow = 'visible'
    }
    node = node.parentElement
  }
  if (targetEl?.style) {
    targetEl.style.width = '794px'
    targetEl.style.minHeight = '1123px'
    targetEl.style.boxShadow = 'none'
  }

  const styleTags = clonedDoc.querySelectorAll('style')
  styleTags.forEach(styleTag => {
    if (styleTag.textContent && /oklch|oklab|color-mix/i.test(styleTag.textContent)) {
      styleTag.textContent = styleTag.textContent
        .replace(/oklch\([^()]+\)/gi, m => toRgba(m))
        .replace(/oklab\([^()]+\)/gi, m => toRgba(m))
        .replace(/color-mix\((?:[^()]+|\([^()]*\))+\)/gi, m => toRgba(m))
    }
  })

  if (targetEl) {
    const view = clonedDoc.defaultView || window
    const colorProps = [
      'color',
      'backgroundColor',
      'borderTopColor',
      'borderRightColor',
      'borderBottomColor',
      'borderLeftColor',
      'outlineColor',
    ]
    const allEls = [targetEl, ...targetEl.querySelectorAll('*')]
    allEls.forEach(el => {
      const computed = view.getComputedStyle(el)
      colorProps.forEach(prop => {
        const val = computed[prop]
        if (val && /oklch|oklab|color-mix|color\(/i.test(val)) {
          el.style[prop] = toRgba(val)
        }
      })
      if (computed.boxShadow && /oklch|oklab|color-mix/i.test(computed.boxShadow)) {
        el.style.boxShadow = 'none'
      }
    })
  }
}

// Instant File PDF Download (A4 Format: 210 x 297 mm)
export const downloadPDF = async (printRef, customName = '') => {
  const element = printRef?.current
  if (!element) {
    throw new Error('Preview element not ready for PDF export')
  }

  const safeName = (customName || 'cv')
    .trim()
    .replace(/[^a-z0-9_\-\s]/gi, '')
    .replace(/\s+/g, '_')

  const opt = {
    margin: [0, 0, 0, 0],
    filename: `${safeName || 'cv'}.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: {
      scale: 2,
      useCORS: true,
      logging: false,
      windowWidth: 794,
      onclone: (clonedDoc, clonedEl) => sanitizeClonedDocumentForPdf(clonedDoc, clonedEl),
    },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
  }

  await html2pdf().set(opt).from(element).save()
}

const docSectionHeading = (title, accentHex) =>
  new Paragraph({
    spacing: { before: 220, after: 100 },
    border: {
      bottom: { color: accentHex, space: 4, size: 8, style: BorderStyle.SINGLE },
    },
    children: [
      new TextRun({
        text: title.toUpperCase(),
        bold: true,
        size: 22,
        color: accentHex,
      }),
    ],
  })

const docBulletLines = text => {
  if (!text) return []
  return String(text)
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean)
    .map(
      line =>
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 60 },
          children: [new TextRun({ text: line.replace(/^[•\-*]\s+/, ''), size: 20, color: '334155' })],
        })
    )
}

// Styled Word (.docx) Export matching user theme colors & structured sections
export const downloadDOC = async cvData => {
  const {
    personalDetails = {},
    experience = [],
    projects = [],
    academics = {},
    certifications = [],
    languages = [],
    customSection = {},
    hiddenSections = [],
    colorTheme = {},
  } = cvData || {}

  const accentHex = (colorTheme.accent || '#2563eb').replace('#', '')
  const primaryHex = (colorTheme.primary || '#1e293b').replace('#', '')

  const skillsList = normalizeSkills(personalDetails.skills)
  const formattedSkills = skillsList.join('  •  ')
  const educationText = formatEducationDisplay(academics)
  const validExp = hiddenSections.includes('experience') ? [] : filterValidExperience(experience)
  const validProjects = hiddenSections.includes('projects') ? [] : filterValidProjects(projects)
  const validCerts = filterValidCertifications(certifications)
  const validLangs = filterValidLanguages(languages)
  const validCustom = filterValidCustomItems(customSection)

  const contactParts = [
    personalDetails.email,
    personalDetails.phone,
    personalDetails.address,
    personalDetails.linkedin,
    personalDetails.github,
    personalDetails.portfolio,
  ].filter(Boolean)

  const children = [
    new Paragraph({
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: personalDetails.name || 'Curriculum Vitae',
          bold: true,
          size: 40,
          color: accentHex,
        }),
      ],
    }),
  ]

  if (personalDetails.role) {
    children.push(
      new Paragraph({
        spacing: { after: 80 },
        children: [
          new TextRun({
            text: personalDetails.role,
            bold: true,
            size: 24,
            color: primaryHex,
          }),
        ],
      })
    )
  }

  if (contactParts.length > 0) {
    children.push(
      new Paragraph({
        spacing: { after: 120 },
        children: [new TextRun({ text: contactParts.join('  |  '), size: 18, color: '64748b' })],
      })
    )
  }

  if (personalDetails.overview) {
    children.push(
      docSectionHeading('Professional Summary', accentHex),
      new Paragraph({
        spacing: { after: 100 },
        children: [new TextRun({ text: personalDetails.overview, size: 20, color: '334155' })],
      })
    )
  }

  if (formattedSkills) {
    children.push(
      docSectionHeading('Core Skills', accentHex),
      new Paragraph({
        spacing: { after: 100 },
        children: [new TextRun({ text: formattedSkills, size: 20, color: primaryHex })],
      })
    )
  }

  if (validExp.length > 0) {
    children.push(docSectionHeading('Work Experience', accentHex))
    validExp.forEach(exp => {
      children.push(
        new Paragraph({
          spacing: { before: 80, after: 40 },
          tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
          children: [
            new TextRun({
              text: `${exp?.position || ''}${exp?.company ? ` — ${exp.company}` : ''}`,
              bold: true,
              size: 22,
              color: primaryHex,
            }),
            ...(exp?.duration
              ? [new TextRun({ text: `\t${exp.duration}`, size: 19, color: '64748b' })]
              : []),
          ],
        }),
        ...docBulletLines(exp?.description)
      )
    })
  }

  if (validProjects.length > 0) {
    children.push(docSectionHeading('Key Projects', accentHex))
    validProjects.forEach(proj => {
      children.push(
        new Paragraph({
          spacing: { before: 80, after: 40 },
          children: [new TextRun({ text: proj?.title || '', bold: true, size: 22, color: primaryHex })],
        }),
        ...docBulletLines(proj?.description)
      )
      const links = [
        proj?.live ? `Live: ${proj.live}` : '',
        proj?.github ? `GitHub: ${proj.github}` : '',
      ].filter(Boolean)
      if (links.length > 0) {
        children.push(
          new Paragraph({
            spacing: { after: 60 },
            children: [new TextRun({ text: links.join('  |  '), size: 18, color: accentHex })],
          })
        )
      }
    })
  }

  if (educationText) {
    children.push(
      docSectionHeading('Education', accentHex),
      ...educationText
        .split('\n')
        .filter(Boolean)
        .map(
          line =>
            new Paragraph({
              spacing: { after: 60 },
              children: [new TextRun({ text: line, size: 20, color: '334155' })],
            })
        )
    )
  }

  if (validCerts.length > 0) {
    children.push(docSectionHeading('Certifications & Licenses', accentHex))
    validCerts.forEach(c => {
      children.push(
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 60 },
          children: [
            new TextRun({ text: c.name || '', bold: true, size: 20, color: primaryHex }),
            new TextRun({
              text: `${c.issuer ? ` — ${c.issuer}` : ''}${c.date ? ` (${c.date})` : ''}`,
              size: 20,
              color: '64748b',
            }),
          ],
        })
      )
    })
  }

  if (validLangs.length > 0) {
    children.push(
      docSectionHeading('Languages', accentHex),
      new Paragraph({
        spacing: { after: 80 },
        children: [
          new TextRun({
            text: validLangs.map(l => `${l.name}${l.level ? ` (${l.level})` : ''}`).join('  •  '),
            size: 20,
            color: '334155',
          }),
        ],
      })
    )
  }

  if (validCustom.length > 0) {
    children.push(docSectionHeading(customSection?.title || 'Additional Information', accentHex))
    validCustom.forEach(item => {
      children.push(
        new Paragraph({
          spacing: { before: 60, after: 40 },
          children: [
            new TextRun({ text: item.heading || '', bold: true, size: 21, color: primaryHex }),
            ...(item.subheading
              ? [new TextRun({ text: ` — ${item.subheading}`, size: 20, color: '64748b' })]
              : []),
          ],
        }),
        ...docBulletLines(item.description)
      )
    })
  }

  if (academics?.['extracurricular-activity']) {
    children.push(
      docSectionHeading('Extracurricular Activities', accentHex),
      ...docBulletLines(academics['extracurricular-activity'])
    )
  }

  const doc = new Document({
    sections: [{ properties: {}, children }],
  })

  const blob = await Packer.toBlob(doc)
  const safeName = (personalDetails.name || 'cv')
    .trim()
    .replace(/[^a-z0-9_\-\s]/gi, '')
    .replace(/\s+/g, '_')
  saveAs(blob, `${safeName || 'cv'}.docx`)
}
