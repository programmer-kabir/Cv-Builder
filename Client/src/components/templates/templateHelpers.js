const FONT_MAP = {
  'sans-serif': "'Inter', ui-sans-serif, system-ui, sans-serif",
  serif: "'Lora', Georgia, Cambria, serif",
  monospace: "ui-monospace, SFMono-Regular, Menlo, monospace",
  poppins: "'Poppins', ui-sans-serif, sans-serif",
  lora: "'Lora', Georgia, serif",
  inter: "'Inter', ui-sans-serif, sans-serif",
}

export const resolveTemplateTheme = (
  data,
  storeTheme,
  storeFont,
  defaults = { primary: '#1e293b', accent: '#2563eb', font: 'inter' }
) => {
  // Prefer explicit props passed in data (e.g., PublicCVView / Thumbnails) without leaking viewer store
  const hasExplicitData = Boolean(data && Object.prototype.hasOwnProperty.call(data, 'colorTheme'))
  const rawTheme = hasExplicitData ? data.colorTheme || {} : storeTheme || {}
  const rawFont =
    data && Object.prototype.hasOwnProperty.call(data, 'font')
      ? data.font || defaults.font
      : storeFont || defaults.font

  return {
    primaryColor: rawTheme.primary || defaults.primary,
    accentColor: rawTheme.accent || defaults.accent,
    fontFamily: FONT_MAP[rawFont] || rawFont || FONT_MAP.inter,
  }
}

export const normalizeSkills = skills => {
  if (Array.isArray(skills)) return skills.filter(Boolean)
  if (typeof skills === 'string') {
    return skills
      .split(',')
      .map(s => s.trim())
      .filter(Boolean)
  }
  return []
}

export const filterValidExperience = experience => {
  if (!Array.isArray(experience)) return []
  return experience.filter(
    exp =>
      exp &&
      (exp.position?.trim() ||
        exp.company?.trim() ||
        exp.duration?.trim() ||
        exp.description?.trim())
  )
}

export const filterValidProjects = projects => {
  if (!Array.isArray(projects)) return []
  return projects.filter(
    proj =>
      proj &&
      (proj.title?.trim() ||
        proj.description?.trim() ||
        proj.live?.trim() ||
        proj.github?.trim())
  )
}

export const filterValidCertifications = certifications => {
  if (!Array.isArray(certifications)) return []
  return certifications.filter(
    c => c && (c.name?.trim() || c.issuer?.trim() || c.date?.trim())
  )
}

export const filterValidLanguages = languages => {
  if (!Array.isArray(languages)) return []
  return languages.filter(l => l && l.name?.trim())
}

export const filterValidCustomItems = customSection => {
  const items = Array.isArray(customSection?.items) ? customSection.items : []
  return items.filter(
    it => it && (it.heading?.trim() || it.subheading?.trim() || it.description?.trim())
  )
}

export const getSocialLinks = personalDetails => {
  const links = []
  if (personalDetails?.linkedin) {
    links.push({ label: 'LinkedIn', url: personalDetails.linkedin })
  }
  if (personalDetails?.github) {
    links.push({ label: 'GitHub', url: personalDetails.github })
  }
  if (personalDetails?.portfolio) {
    links.push({ label: 'Portfolio', url: personalDetails.portfolio })
  }
  return links
}

export const formatEducationDisplay = academics => {
  if (Array.isArray(academics?.educationList) && academics.educationList.length > 0) {
    const formatted = academics.educationList
      .filter(e => e && (e.degree?.trim() || e.institution?.trim() || e.year?.trim() || e.gpa?.trim()))
      .map(e => {
        const parts = [e.degree, e.institution, e.year, e.gpa ? `GPA: ${e.gpa}` : ''].filter(Boolean)
        return parts.join(' • ')
      })
      .join('\n')
    if (formatted) return formatted
  }
  return academics?.education || ''
}
