import {
  filterValidCertifications,
  filterValidCustomItems,
  filterValidExperience,
  filterValidLanguages,
  filterValidProjects,
  formatEducationDisplay,
  normalizeSkills,
} from '../components/templates/templateHelpers'

const ACTION_VERBS = [
  'led', 'managed', 'developed', 'designed', 'built', 'increased', 'reduced',
  'improved', 'created', 'implemented', 'optimized', 'delivered', 'achieved',
  'launched', 'architected', 'spearheaded', 'automated', 'scaled', 'generated',
  'executed', 'orchestrated', 'streamlined', 'transformed', 'formulated',
]

const STOP_WORDS = new Set([
  'about', 'above', 'after', 'again', 'against', 'all', 'also', 'and', 'any', 'are',
  'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'can',
  'could', 'did', 'does', 'doing', 'down', 'during', 'each', 'few', 'for', 'from',
  'further', 'had', 'has', 'have', 'having', 'her', 'here', 'hers', 'herself', 'him',
  'himself', 'his', 'how', 'into', 'its', 'itself', 'just', 'more', 'most', 'must',
  'nor', 'not', 'now', 'off', 'once', 'only', 'other', 'our', 'ours', 'out', 'over',
  'own', 'same', 'she', 'should', 'some', 'such', 'than', 'that', 'the', 'their',
  'theirs', 'them', 'themselves', 'then', 'there', 'these', 'they', 'this', 'those',
  'through', 'too', 'under', 'until', 'very', 'was', 'were', 'what', 'when', 'where',
  'which', 'while', 'who', 'whom', 'why', 'will', 'with', 'would', 'you', 'your',
  'role', 'team', 'work', 'working', 'experience', 'years', 'year', 'strong', 'skills',
  'ability', 'looking', 'seeking', 'join', 'using', 'including', 'required', 'preferred',
  'plus', 'good', 'great', 'well', 'excellent', 'knowledge', 'understanding', 'build',
  'help', 'make', 'across', 'within', 'ensure', 'support', 'related', 'field', 'degree',
])

export const matchJobDescription = (cvData = {}, targetJD = '') => {
  const jdText = (targetJD || '').trim()
  if (!jdText) return null

  const {
    personalDetails = {},
    experience = [],
    projects = [],
    academics = {},
    certifications = [],
    languages = [],
    customSection = {},
  } = cvData

  const corpusParts = [
    personalDetails.role,
    personalDetails.overview,
    ...normalizeSkills(personalDetails.skills),
    ...filterValidExperience(experience).flatMap(e => [e.position, e.company, e.description]),
    ...filterValidProjects(projects).flatMap(p => [p.title, p.description]),
    formatEducationDisplay(academics),
    academics?.['extracurricular-activity'],
    ...filterValidCertifications(certifications).flatMap(c => [c.name, c.issuer]),
    ...filterValidLanguages(languages).map(l => l.name),
    customSection?.title,
    ...filterValidCustomItems(customSection).flatMap(i => [i.heading, i.subheading, i.description]),
  ]
  const cvCorpus = corpusParts.filter(Boolean).join(' ').toLowerCase()

  const rawTokens = jdText
    .replace(/[^\w+#./\s-]/g, ' ')
    .split(/\s+/)
    .map(t => t.replace(/^[-./]+|[-./]+$/g, ''))
    .filter(t => t.length >= 2 && !/^\d+$/.test(t))

  const freq = new Map()
  rawTokens.forEach(token => {
    const lower = token.toLowerCase()
    if (STOP_WORDS.has(lower) || lower.length < 3) return
    if (!freq.has(lower)) {
      freq.set(lower, { label: token, count: 1 })
    } else {
      freq.get(lower).count += 1
    }
  })

  // Prioritize repeated terms & technical/capitalized keywords, capped at top 24 keywords
  const ranked = Array.from(freq.entries())
    .sort((a, b) => b[1].count - a[1].count || b[0].length - a[0].length)
    .slice(0, 24)

  const matchedKeywords = []
  const missingKeywords = []

  ranked.forEach(([lower, meta]) => {
    if (cvCorpus.includes(lower)) {
      matchedKeywords.push(meta.label)
    } else {
      missingKeywords.push(meta.label)
    }
  })

  const totalKeywords = matchedKeywords.length + missingKeywords.length
  const matchPercent =
    totalKeywords > 0 ? Math.round((matchedKeywords.length / totalKeywords) * 100) : 0

  return {
    matchPercent,
    matchedKeywords,
    missingKeywords,
    totalKeywords,
  }
}

export const calculateATSScore = (cvData = {}) => {
  const {
    personalDetails = {},
    experience = [],
    projects = [],
    academics = {},
    certifications = [],
    customSection = {},
    hiddenSections = [],
    targetJD = '',
  } = cvData

  let score = 0
  const maxScore = 100
  const checklist = []
  const strengths = []
  const improvements = []

  // 1. Contact Information (20 points max)
  let contactScore = 0
  const hasName = Boolean(personalDetails?.name?.trim())
  const hasEmail = Boolean(personalDetails?.email?.includes('@'))
  const hasPhone = Boolean(personalDetails?.phone?.trim() && personalDetails.phone.length > 5)
  const hasAddress = Boolean(personalDetails?.address?.trim())

  if (hasName) contactScore += 5
  if (hasEmail) contactScore += 5
  if (hasPhone) contactScore += 5
  if (hasAddress) contactScore += 5

  if (contactScore === 20) {
    strengths.push('Contact information is 100% complete.')
  } else {
    if (!hasPhone) improvements.push('Add a valid phone number for recruiter outreach.')
    if (!hasAddress) improvements.push('Add your city/country location for regional filtering.')
  }

  checklist.push({
    category: 'Contact Information',
    score: contactScore,
    maxScore: 20,
    status: contactScore === 20 ? 'pass' : contactScore >= 10 ? 'warning' : 'fail',
    items: [
      { label: 'Candidate Full Name', passed: hasName },
      { label: 'Professional Email Address', passed: hasEmail },
      { label: 'Phone Number', passed: hasPhone },
      { label: 'Location / Address', passed: hasAddress },
    ],
  })
  score += contactScore

  // 2. Professional Summary (20 points max)
  let summaryScore = 0
  const overview = personalDetails?.overview?.trim() || ''
  const hasOverview = overview.length > 0
  const isGoodLength = overview.length >= 80 && overview.length <= 600
  const overviewLower = overview.toLowerCase()
  const containsActionVerb = ACTION_VERBS.some(v => overviewLower.includes(v))

  if (hasOverview) summaryScore += 6
  if (isGoodLength) summaryScore += 8
  else if (hasOverview) summaryScore += 3
  if (containsActionVerb) summaryScore += 6

  if (summaryScore >= 16) {
    strengths.push('Professional summary uses strong action verbs.')
  } else {
    if (!hasOverview) {
      improvements.push('Add a 2-3 sentence Professional Summary at the top.')
    } else if (!isGoodLength) {
      improvements.push('Aim for 80–500 characters in your Professional Summary.')
    }
  }

  checklist.push({
    category: 'Professional Summary',
    score: summaryScore,
    maxScore: 20,
    status: summaryScore >= 15 ? 'pass' : summaryScore > 0 ? 'warning' : 'fail',
    items: [
      { label: 'Summary / Overview section present', passed: hasOverview },
      { label: 'Optimal length (80 - 500 characters)', passed: isGoodLength },
      { label: 'Contains industry impact verbs', passed: containsActionVerb },
    ],
  })
  score += summaryScore

  // 3. Core Skills & Keyword Density (20 points max)
  let skillsScore = 0
  const skills = normalizeSkills(personalDetails?.skills)
  const skillCount = skills.length

  if (skillCount >= 3) skillsScore += 8
  if (skillCount >= 6) skillsScore += 7
  if (skillCount >= 8) skillsScore += 5

  if (skillCount >= 6) {
    strengths.push(`Rich skill profile with ${skillCount} targeted industry keywords.`)
  } else {
    improvements.push('Add at least 6–8 core technical or domain skills for ATS keyword match.')
  }

  checklist.push({
    category: 'Skills & Keywords',
    score: skillsScore,
    maxScore: 20,
    status: skillsScore >= 15 ? 'pass' : skillsScore > 0 ? 'warning' : 'fail',
    items: [
      { label: 'At least 3 core skills listed', passed: skillCount >= 3 },
      { label: 'Diverse skill stack (6+ skills)', passed: skillCount >= 6 },
      { label: 'High keyword density (8+ skills)', passed: skillCount >= 8 },
    ],
  })
  score += skillsScore

  // 4. Work Experience & Metric Achievements (20 points max)
  let expScore = 0
  const validExp = filterValidExperience(experience)
  const validProjects = hiddenSections.includes('projects') ? [] : filterValidProjects(projects)
  const expCount = validExp.length
  const hasExp = expCount > 0
  const hasMultipleExp = expCount >= 2

  const expText = validExp.map(e => `${e?.position || ''} ${e?.description || ''}`).join(' ')
  const combinedImpactText = `${expText} ${validProjects.map(p => p?.description || '').join(' ')}`
  const hasMetrics = /\b(\d+[%kKmM+]?|\$\d+)\b/.test(combinedImpactText)
  const expHasActionVerb = ACTION_VERBS.some(v => combinedImpactText.toLowerCase().includes(v))

  if (hasExp) expScore += 6
  if (hasMultipleExp) expScore += 4
  if (hasMetrics) expScore += 6
  if (expHasActionVerb) expScore += 4

  if (hasMetrics) {
    strengths.push('Includes quantifiable numbers and impact metrics (%, $, stats).')
  } else if (hasExp || validProjects.length > 0) {
    improvements.push('Add measurable results (e.g. "boosted efficiency by 25%", "managed $10k budget").')
  }

  checklist.push({
    category: 'Work Experience & Impact',
    score: expScore,
    maxScore: 20,
    status: expScore >= 15 ? 'pass' : expScore > 0 ? 'warning' : 'fail',
    items: [
      { label: 'At least 1 experience entry', passed: hasExp },
      { label: 'Multiple career milestones (2+ roles)', passed: hasMultipleExp },
      { label: 'Measurable metrics (%, $, numbers)', passed: hasMetrics },
      { label: 'Action verbs in achievements', passed: expHasActionVerb },
    ],
  })
  score += expScore

  // 5. Education, Credentials & Portfolio (20 points max — fair for both Tech & Non-Tech)
  let credScore = 0
  const hasEducation = Boolean(formatEducationDisplay(academics).trim())
  const hasProjects = validProjects.length > 0
  const hasCertsOrExtras =
    filterValidCertifications(certifications).length > 0 ||
    filterValidCustomItems(customSection).length > 0 ||
    Boolean(academics?.['extracurricular-activity']?.trim())
  const hasLinks =
    Boolean(personalDetails?.linkedin || personalDetails?.github || personalDetails?.portfolio) ||
    validProjects.some(p => Boolean(p?.live?.trim() || p?.github?.trim()))

  if (hasEducation) credScore += 10
  if (hasProjects || hasCertsOrExtras) credScore += 6
  if (hasLinks) credScore += 4

  if (hasEducation && (hasProjects || hasCertsOrExtras)) {
    strengths.push('Well-rounded credentials with education and highlights.')
  } else {
    if (!hasEducation) improvements.push('Add your degree, university, or academic credentials.')
    if (!hasProjects && !hasCertsOrExtras) {
      improvements.push('Add a featured project, certification, or notable achievement.')
    }
  }

  checklist.push({
    category: 'Education & Credentials',
    score: credScore,
    maxScore: 20,
    status: credScore >= 15 ? 'pass' : credScore > 0 ? 'warning' : 'fail',
    items: [
      { label: 'Formal education credentials listed', passed: hasEducation },
      { label: 'Projects, certifications, or achievements', passed: hasProjects || hasCertsOrExtras },
      { label: 'LinkedIn, portfolio, or project links', passed: hasLinks },
    ],
  })
  score += credScore

  let status = 'Needs Improvement'
  let color = '#ef4444'
  let tag = 'ATS LOW'

  if (score >= 85) {
    status = 'ATS Ready'
    color = '#10b981'
    tag = 'ATS OPTIMIZED'
  } else if (score >= 65) {
    status = 'Competitive'
    color = '#f59e0b'
    tag = 'GOOD MATCH'
  }

  const jdMatch = matchJobDescription(cvData, targetJD)

  return {
    score,
    maxScore,
    status,
    color,
    tag,
    checklist,
    strengths,
    improvements,
    jdMatch,
  }
}
