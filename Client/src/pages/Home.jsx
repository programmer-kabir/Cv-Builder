import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import Container from '../components/ui/Container'
import CVThumbnailPreview from '../components/CVThumbnailPreview'
import { defaultStarterTemplates } from '../data/starterTemplates'
import { useCVStore } from '../store/useCVStore'
import { useAuthStore } from '../store/useAuthStore'
import {
  FileTextOutlined,
  CheckCircleFilled,
  SafetyCertificateOutlined,
  ThunderboltOutlined,
  CloudSyncOutlined,
  ShareAltOutlined,
  ArrowRightOutlined,
  DownloadOutlined,
  EyeOutlined,
  RocketOutlined,
  MenuOutlined,
  CloseOutlined,
  DownOutlined,
  LoginOutlined,
  AimOutlined,
} from '@ant-design/icons'

const features = [
  {
    icon: <SafetyCertificateOutlined className='text-2xl text-emerald-400' />,
    title: 'ATS Scanner Approved',
    desc: 'Semantic structure and selectable vector PDF output built so applicant tracking systems parse every keyword.',
  },
  {
    icon: <ThunderboltOutlined className='text-2xl text-amber-400' />,
    title: 'Real-time A4 Canvas',
    desc: 'See every keystroke render immediately on an authentic 210×297mm A4 digital page with page-break alerts.',
  },
  {
    icon: <AimOutlined className='text-2xl text-sky-400' />,
    title: 'Job Description Matcher',
    desc: 'Paste any target job posting to see your exact keyword match percentage and missing skills instantly.',
  },
  {
    icon: <DownloadOutlined className='text-2xl text-indigo-400' />,
    title: 'Vector PDF & Styled Word',
    desc: 'Export crisp vector PDFs with clickable links or styled Microsoft Word (.docx) files ready for recruiters.',
  },
  {
    icon: <ShareAltOutlined className='text-2xl text-purple-400' />,
    title: 'Public Link & QR Code',
    desc: 'Share a clean web link or embed a scannable QR code on your CV so recruiters always see your latest version.',
  },
  {
    icon: <CloudSyncOutlined className='text-2xl text-blue-400' />,
    title: 'Cloud Autosave & Profiles',
    desc: 'Create, duplicate, and manage tailored CV versions synced securely to MongoDB Cloud.',
  },
]

const howItWorks = [
  {
    step: '01',
    title: 'Pick a Handcrafted Template',
    desc: 'Choose from 8 A4 templates tailored for Software, Corporate, Executive, Creative, and Minimalist roles—no account required to start.',
  },
  {
    step: '02',
    title: 'Customize & Optimize ATS Score',
    desc: 'Fill in structured experience, projects, certifications, and paste a job description to reach an 85+ ATS readiness score.',
  },
  {
    step: '03',
    title: 'Export Vector PDF or Share Live',
    desc: 'Download a selectable vector PDF / styled Word document, or generate a public share link with an embedded QR code.',
  },
]

const faqs = [
  {
    q: 'Is this CV builder completely free to use?',
    a: 'Yes. You can build a resume right away without signing up, customize themes and fonts, run the ATS audit, and export PDF or Word (.docx) files free of charge.',
  },
  {
    q: 'What makes a resume ATS-friendly?',
    a: 'Applicant Tracking Systems (ATS) parse standard headings, clean bullet lists, and selectable text. Templates like ATS Corporate Standard alongside our Vector PDF export ensure automated parsers read every line accurately.',
  },
  {
    q: 'Can non-tech professionals or fresh graduates use this?',
    a: 'Yes! Experience and Projects are completely optional, you can hide sections you do not need, add Certifications, Languages, or a Custom section, and put Education first with one click.',
  },
  {
    q: 'Can I share my CV with recruiters without sending attachments?',
    a: 'Yes. Save your CV to the cloud to unlock a public share URL (/share/:id) and optional QR code. You can toggle public visibility on or off anytime.',
  },
]

const Home = () => {
  const { loadCV, reset } = useCVStore()
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [openFaqIdx, setOpenFaqIdx] = useState(0)

  const handleStartWithStarter = starter => {
    loadCV(starter.data)
    navigate('/dashboard/personal-details')
  }

  const handleStartBlank = () => {
    reset()
    navigate('/dashboard/personal-details')
  }

  return (
    <div className='min-h-screen bg-[#0b1120] text-slate-100'>
      {/* 1. TOP NAVBAR */}
      <header className='sticky top-0 z-50 backdrop-blur-md bg-[#0b1120]/85 border-b border-slate-800/80'>
        <Container>
          <div className='flex justify-between items-center h-16'>
            <Link to='/' className='flex items-center gap-2.5 group'>
              <div className='w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform'>
                <FileTextOutlined className='text-lg' />
              </div>
              <span className='font-extrabold text-xl tracking-tight text-white'>
                CV<span className='text-blue-500'>Builder</span>
              </span>
            </Link>

            <nav className='hidden md:flex items-center gap-8 text-sm font-medium text-slate-300'>
              <a href='#how-it-works' className='hover:text-blue-400 transition-colors'>
                How It Works
              </a>
              <a href='#templates' className='hover:text-blue-400 transition-colors'>
                Templates
              </a>
              <a href='#ats-checker' className='hover:text-blue-400 transition-colors'>
                ATS Audit
              </a>
              <a href='#features' className='hover:text-blue-400 transition-colors'>
                Features
              </a>
              <a href='#faq' className='hover:text-blue-400 transition-colors'>
                FAQ
              </a>
            </nav>

            <div className='flex items-center gap-2.5'>
              {!user && (
                <Link
                  to='/authentication'
                  className='hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-200 bg-slate-800/90 hover:bg-slate-700 border border-slate-700 transition-colors'
                >
                  <LoginOutlined />
                  <span>Sign In</span>
                </Link>
              )}

              <Link
                to='/dashboard'
                className='inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-600/20 transition-all cursor-pointer'
              >
                <span>{user ? 'Dashboard' : 'Saved CVs'}</span>
                <ArrowRightOutlined className='text-xs' />
              </Link>

              <button
                type='button'
                onClick={() => setMobileMenuOpen(prev => !prev)}
                aria-label='Toggle navigation menu'
                className='md:hidden p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 cursor-pointer'
              >
                {mobileMenuOpen ? <CloseOutlined /> : <MenuOutlined />}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <nav className='md:hidden py-3 px-2 border-t border-slate-800/90 backdrop-blur-md bg-[#0b1120]/95 flex flex-col gap-1 text-sm font-medium text-slate-300'>
              {[
                { href: '#how-it-works', label: 'How It Works' },
                { href: '#templates', label: 'Templates' },
                { href: '#ats-checker', label: 'ATS Audit' },
                { href: '#features', label: 'Features' },
                { href: '#faq', label: 'FAQ' },
              ].map(item => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className='px-3 py-2 rounded-xl hover:bg-slate-800/70 hover:text-blue-400 transition-colors'
                >
                  {item.label}
                </a>
              ))}
              {!user && (
                <Link
                  to='/authentication'
                  onClick={() => setMobileMenuOpen(false)}
                  className='px-3 py-2 rounded-xl text-blue-400 font-semibold hover:bg-slate-800/70'
                >
                  Sign In / Register
                </Link>
              )}
            </nav>
          )}
        </Container>
      </header>

      {/* 2. HERO SECTION */}
      <section className='relative pt-12 pb-20 md:pt-20 md:pb-28 overflow-hidden'>
        <div className='absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[360px] bg-gradient-to-tr from-blue-500/15 to-indigo-500/15 blur-3xl pointer-events-none rounded-full' />

        <Container>
          <div className='flex flex-col lg:flex-row items-center gap-12 lg:gap-16'>
            {/* Left Content */}
            <div className='flex-1 text-center lg:text-left space-y-6'>
              <div className='inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-blue-950/70 text-blue-400 border border-blue-800/80 shadow-xs'>
                <span className='w-2 h-2 rounded-full bg-blue-500 animate-pulse' />
                <span>Next-Gen ATS-Ready A4 Resume Studio</span>
              </div>

              <h1 className='text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.15] text-white'>
                Craft a Job-Winning <br className='hidden sm:inline' />
                <span className='bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent'>
                  Resume in Minutes
                </span>
              </h1>

              <p className='text-base sm:text-lg text-slate-300 max-w-xl mx-auto lg:mx-0 leading-relaxed'>
                Build, match to target job descriptions, and export crisp selectable A4 PDF & Word resumes—start editing immediately with zero sign-up friction.
              </p>

              <div className='flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2'>
                <button
                  type='button'
                  onClick={handleStartBlank}
                  className='w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-xl text-base font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/25 hover:shadow-xl transition-all cursor-pointer'
                >
                  <span>Build My Resume Now</span>
                  <ArrowRightOutlined />
                </button>

                <a
                  href='#templates'
                  className='w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl text-base font-semibold text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 shadow-xs transition-all cursor-pointer'
                >
                  <EyeOutlined />
                  <span>Explore 8 Templates</span>
                </a>
              </div>

              <div className='flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 pt-3 text-xs text-slate-400'>
                <div className='flex items-center gap-1.5'>
                  <CheckCircleFilled className='text-emerald-500' />
                  <span>No Sign-Up Required to Try</span>
                </div>
                <div className='flex items-center gap-1.5'>
                  <CheckCircleFilled className='text-emerald-500' />
                  <span>Selectable Vector PDF</span>
                </div>
                <div className='flex items-center gap-1.5'>
                  <CheckCircleFilled className='text-emerald-500' />
                  <span>ATS Job Keyword Match</span>
                </div>
              </div>
            </div>

            {/* Right Hero Visual */}
            <div className='flex-1 w-full max-w-lg lg:max-w-none flex justify-center'>
              <div className='relative w-full max-w-md group px-2 sm:px-0'>
                <div className='hidden sm:flex absolute -top-4 -left-4 z-20 bg-slate-800 border border-slate-700 px-3.5 py-2 rounded-xl shadow-lg items-center gap-2 text-xs font-semibold text-slate-200'>
                  <div className='w-2 h-2 rounded-full bg-emerald-500' />
                  <span>98% ATS Pass Rate</span>
                </div>

                <div className='hidden sm:flex absolute -bottom-4 -right-4 z-20 bg-slate-800 border border-slate-700 px-3.5 py-2 rounded-xl shadow-lg items-center gap-2 text-xs font-semibold text-blue-400'>
                  <CheckCircleFilled />
                  <span>Realtime A4 Preview</span>
                </div>

                <div className='bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200/80 p-6 sm:p-8 space-y-4 transition-transform duration-300 group-hover:scale-[1.01]'>
                  <div className='border-b border-slate-200 pb-4'>
                    <div className='flex justify-between items-start'>
                      <div>
                        <h3 className='text-2xl font-bold text-slate-900'>Alex Morgan</h3>
                        <p className='text-sm font-semibold text-blue-600'>Senior Full Stack Engineer</p>
                      </div>
                      <div className='w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center font-bold text-blue-600 text-lg'>
                        AM
                      </div>
                    </div>
                    <p className='text-xs text-slate-500 pt-2'>
                      alex.morgan@example.com • +1 (555) 019-2834 • San Francisco, CA
                    </p>
                  </div>

                  <div className='space-y-1.5'>
                    <h4 className='text-xs font-bold uppercase tracking-wider text-slate-400'>Profile</h4>
                    <p className='text-xs text-slate-600 leading-relaxed'>
                      High-impact engineer with 6+ years building scalable distributed architectures and intuitive frontend experiences.
                    </p>
                  </div>

                  <div className='space-y-2'>
                    <h4 className='text-xs font-bold uppercase tracking-wider text-slate-400'>Experience</h4>
                    <div className='text-xs space-y-1'>
                      <div className='flex justify-between font-semibold text-slate-800'>
                        <span>Lead Software Engineer — TechCorp</span>
                        <span className='text-slate-400 font-normal'>2022 - Present</span>
                      </div>
                      <p className='text-[11px] text-slate-600'>
                        Scaled React & Node microservices serving 2.5M daily active users with 99.98% uptime.
                      </p>
                    </div>
                  </div>

                  <div className='space-y-1.5 pt-1'>
                    <h4 className='text-xs font-bold uppercase tracking-wider text-slate-400'>Key Skills</h4>
                    <div className='flex flex-wrap gap-1.5'>
                      {['React', 'TypeScript', 'Node.js', 'MongoDB', 'Docker', 'GraphQL'].map(skill => (
                        <span
                          key={skill}
                          className='px-2 py-0.5 rounded-md text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200'
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 3. HOW IT WORKS (3-STEP FLOW) */}
      <section id='how-it-works' className='py-16 border-t border-slate-800/80 bg-slate-900/40'>
        <Container>
          <div className='text-center max-w-2xl mx-auto space-y-3 mb-12'>
            <span className='text-xs font-bold uppercase tracking-widest text-blue-400'>
              Simple Workflow
            </span>
            <h2 className='text-3xl font-extrabold text-white tracking-tight'>
              From Blank Page to Job-Ready in 3 Steps
            </h2>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
            {howItWorks.map(item => (
              <div
                key={item.step}
                className='bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3'
              >
                <span className='inline-block text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-blue-950/70 text-blue-400 border border-blue-800/70'>
                  STEP {item.step}
                </span>
                <h3 className='text-lg font-bold text-white'>{item.title}</h3>
                <p className='text-xs sm:text-sm text-slate-400 leading-relaxed'>{item.desc}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 4. REAL VISUAL TEMPLATES SHOWCASE */}
      <section id='templates' className='py-20 bg-slate-900/70 border-y border-slate-800/80'>
        <Container>
          <div className='text-center max-w-2xl mx-auto space-y-4 mb-14'>
            <span className='text-xs font-bold uppercase tracking-widest text-blue-400'>
              Handcrafted A4 Templates
            </span>
            <h2 className='text-3xl sm:text-4xl font-extrabold text-white tracking-tight'>
              Engineered for Every Career Path
            </h2>
            <p className='text-slate-400 text-sm sm:text-base'>
              Preview all 8 real A4 templates below. Click any template to start customizing immediately—even before creating an account.
            </p>
          </div>

          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'>
            {defaultStarterTemplates.map(starter => (
              <div
                key={starter.id}
                className='bg-slate-900 border border-slate-800 hover:border-blue-500 rounded-2xl p-4 flex flex-col justify-between hover:shadow-2xl transition-all duration-300 group'
              >
                <div className='mb-3.5'>
                  <CVThumbnailPreview
                    template={starter.template}
                    data={starter.data}
                    onSelect={() => handleStartWithStarter(starter)}
                    actionLabel='Use This Template'
                  />
                </div>

                <div className='space-y-2.5'>
                  <span className='inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-950/60 text-blue-400 border border-blue-800/60'>
                    {starter.badge}
                  </span>
                  <div>
                    <h3 className='text-base font-bold text-white group-hover:text-blue-400 transition-colors'>
                      {starter.title}
                    </h3>
                    <p className='text-xs text-slate-400 line-clamp-1 pt-0.5'>
                      {starter.role}
                    </p>
                  </div>
                  <button
                    type='button'
                    onClick={() => handleStartWithStarter(starter)}
                    className='w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors cursor-pointer shadow-sm'
                  >
                    <span>Use This Template</span>
                    <ArrowRightOutlined className='text-xs' />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 5. ATS CHECKER SHOWCASE */}
      <section id='ats-checker' className='py-20'>
        <Container>
          <div className='bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/30 border border-slate-800 rounded-3xl p-8 sm:p-12 flex flex-col lg:flex-row items-center gap-10'>
            <div className='flex-1 space-y-4'>
              <span className='inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-400'>
                <RocketOutlined />
                <span>Built-In ATS Audit & JD Matcher</span>
              </span>
              <h2 className='text-3xl font-extrabold text-white tracking-tight'>
                Know Your ATS Score Before You Apply
              </h2>
              <p className='text-sm text-slate-300 leading-relaxed max-w-xl'>
                Every CV is audited across 5 recruiter criteria—contact completeness, action verbs, quantifiable metrics, keyword density, and credentials—plus you can paste any Job Description to spot missing keywords.
              </p>
              <div className='pt-2'>
                <button
                  type='button'
                  onClick={handleStartBlank}
                  className='inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 cursor-pointer transition-colors'
                >
                  <span>Test Your Resume Score Free</span>
                  <ArrowRightOutlined />
                </button>
              </div>
            </div>

            <div className='w-full lg:w-[380px] bg-slate-950/80 border border-slate-800 rounded-2xl p-5 space-y-3 shrink-0'>
              <div className='flex items-center justify-between'>
                <span className='text-xs font-bold text-emerald-400'>ATS OPTIMIZED</span>
                <span className='text-2xl font-black text-emerald-400'>92 / 100</span>
              </div>
              <div className='h-2 rounded-full bg-slate-800 overflow-hidden'>
                <div className='h-full w-[92%] bg-gradient-to-r from-blue-500 to-emerald-400 rounded-full' />
              </div>
              <div className='space-y-2 pt-2 text-xs text-slate-300'>
                <div className='flex items-center gap-2'>
                  <CheckCircleFilled className='text-emerald-400' />
                  <span>Selectable vector PDF text & clickable links</span>
                </div>
                <div className='flex items-center gap-2'>
                  <CheckCircleFilled className='text-emerald-400' />
                  <span>Quantified impact metrics detected (%, $)</span>
                </div>
                <div className='flex items-center gap-2'>
                  <CheckCircleFilled className='text-emerald-400' />
                  <span>88% Job Description keyword match</span>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 6. FEATURES GRID (Balanced 3x2) */}
      <section id='features' className='py-20 bg-slate-900/40 border-y border-slate-800/80'>
        <Container>
          <div className='text-center max-w-2xl mx-auto space-y-4 mb-14'>
            <span className='text-xs font-bold uppercase tracking-widest text-blue-400'>
              Powerful Capabilities
            </span>
            <h2 className='text-3xl sm:text-4xl font-extrabold text-white tracking-tight'>
              Everything You Need to Get Hired
            </h2>
            <p className='text-slate-400 text-sm sm:text-base'>
              Modern tools built to eliminate formatting frustration and get your credentials past automated filters.
            </p>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
            {features.map((f, i) => (
              <div
                key={i}
                className='bg-slate-900 border border-slate-800 rounded-2xl p-7 shadow-xs hover:border-slate-700 transition-all space-y-3'
              >
                <div className='w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center'>
                  {f.icon}
                </div>
                <h3 className='text-lg font-bold text-white'>{f.title}</h3>
                <p className='text-sm text-slate-400 leading-relaxed'>{f.desc}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 7. INTERACTIVE FAQ ACCORDION */}
      <section id='faq' className='py-20'>
        <Container>
          <div className='text-center max-w-2xl mx-auto space-y-4 mb-12'>
            <span className='text-xs font-bold uppercase tracking-widest text-blue-400'>
              Got Questions?
            </span>
            <h2 className='text-3xl sm:text-4xl font-extrabold text-white tracking-tight'>
              Frequently Asked Questions
            </h2>
          </div>

          <div className='max-w-3xl mx-auto space-y-3'>
            {faqs.map((faq, i) => {
              const isOpen = openFaqIdx === i
              return (
                <div
                  key={i}
                  className='bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden transition-colors'
                >
                  <button
                    type='button'
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : i)}
                    className='w-full px-6 py-4 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-slate-800/40 transition-colors'
                  >
                    <span className='text-sm sm:text-base font-bold text-white'>{faq.q}</span>
                    <DownOutlined
                      className={`text-xs text-slate-400 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-blue-400' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className='px-6 pb-5 text-sm text-slate-300 leading-relaxed border-t border-slate-800/60 pt-3'>
                      {faq.a}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </Container>
      </section>

      {/* 8. CALL TO ACTION BANNER */}
      <section className='py-16'>
        <Container>
          <div className='bg-gradient-to-br from-slate-900 via-blue-950/70 to-indigo-950/70 border border-blue-800/40 rounded-3xl p-8 sm:p-14 text-white text-center space-y-6 shadow-2xl'>
            <h2 className='text-3xl sm:text-4xl font-extrabold tracking-tight'>
              Ready to Upgrade Your Career?
            </h2>
            <p className='text-slate-300 max-w-xl mx-auto text-sm sm:text-base'>
              Pick a template, tailor your resume in minutes, and export an ATS-ready A4 PDF right away.
            </p>
            <div>
              <button
                type='button'
                onClick={handleStartBlank}
                className='inline-flex items-center gap-3 px-8 py-4 rounded-xl text-base font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/25 transition-all cursor-pointer'
              >
                <span>Start Building — It's Free</span>
                <ArrowRightOutlined />
              </button>
            </div>
          </div>
        </Container>
      </section>

      {/* 9. STRUCTURED FOOTER */}
      <footer className='py-12 border-t border-slate-800 bg-slate-950 text-slate-400 text-xs'>
        <Container>
          <div className='grid grid-cols-1 sm:grid-cols-3 gap-8 pb-8 border-b border-slate-800/80'>
            <div className='space-y-2'>
              <span className='font-bold text-sm text-white block'>CVBuilder</span>
              <p className='text-slate-400 leading-relaxed max-w-xs'>
                ATS-ready A4 resume studio with live editing, JD keyword matching, and cloud sync.
              </p>
            </div>
            <div className='space-y-2'>
              <span className='font-bold text-white block'>Product</span>
              <div className='flex flex-col gap-1.5'>
                <a href='#templates' className='hover:text-blue-400'>Templates</a>
                <a href='#ats-checker' className='hover:text-blue-400'>ATS Checker</a>
                <a href='#features' className='hover:text-blue-400'>Features</a>
                <a href='#faq' className='hover:text-blue-400'>FAQ</a>
              </div>
            </div>
            <div className='space-y-2'>
              <span className='font-bold text-white block'>Account</span>
              <div className='flex flex-col gap-1.5'>
                <Link to='/dashboard' className='hover:text-blue-400'>My Saved Resumes</Link>
                <Link to='/authentication' className='hover:text-blue-400'>Sign In / Register</Link>
                <button type='button' onClick={handleStartBlank} className='text-left hover:text-blue-400 cursor-pointer'>
                  Open Guest Editor
                </button>
              </div>
            </div>
          </div>
          <div className='pt-6 flex flex-col sm:flex-row justify-between items-center gap-3'>
            <span>Designed for ambitious professionals worldwide</span>
            <p>© {new Date().getFullYear()} CVBuilder. All rights reserved.</p>
          </div>
        </Container>
      </footer>
    </div>
  )
}

export default Home
