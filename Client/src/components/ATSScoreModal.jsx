import React from 'react'
import { Input, Modal, Progress } from 'antd'
import {
  CheckCircleFilled,
  CloseCircleFilled,
  SafetyCertificateFilled,
  ThunderboltFilled,
  BulbFilled,
  AimOutlined,
} from '@ant-design/icons'
import { useCVStore } from '../store/useCVStore'

const ATSScoreModal = ({ open, onClose, atsData }) => {
  const { targetJD, setTargetJD } = useCVStore()
  if (!atsData) return null

  const {
    score,
    status,
    color,
    tag,
    checklist = [],
    strengths = [],
    improvements = [],
    jdMatch,
  } = atsData

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={
        <div className='flex justify-between items-center w-full pt-2'>
          <span className='text-[11px] text-slate-400'>
            Scored based on Workday, Taleo, Greenhouse & Lever ATS standards
          </span>
          <button
            type='button'
            onClick={onClose}
            className='px-5 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer shadow-sm transition-all'
          >
            Got It, Improve My CV
          </button>
        </div>
      }
      width={760}
      centered
      title={
        <div className='flex items-center gap-2 text-white'>
          <SafetyCertificateFilled className='text-emerald-500 text-lg' />
          <span className='font-bold text-base'>ATS Resume Audit & Job Match Report</span>
        </div>
      }
      styles={{ body: { maxHeight: '80vh', overflowY: 'auto', padding: '16px' } }}
    >
      <div className='space-y-6 pt-2'>
        {/* 1. Score Hero Banner */}
        <div className='p-6 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700/60 text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md'>
          <div className='space-y-2 text-center sm:text-left'>
            <div className='inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-white border border-white/20 backdrop-blur-md'>
              <ThunderboltFilled className='text-amber-400' />
              <span>{tag}</span>
            </div>
            <h2 className='text-2xl font-black text-white'>
              Overall ATS Score: <span style={{ color }}>{score}</span> / 100
            </h2>
            <p className='text-xs text-slate-300 max-w-sm leading-relaxed'>
              {score >= 85
                ? 'Excellent! Your resume has strong keyword density, metrics, and clean structure that automated bots parse reliably.'
                : score >= 65
                ? 'Good foundation! Adding measurable metrics, certifications, or targeted keywords will lift you into the top tier.'
                : 'Attention needed. Recruiters using ATS filters may overlook this resume due to missing key sections.'}
            </p>
          </div>

          <div className='shrink-0 flex flex-col items-center'>
            <Progress
              type='circle'
              percent={score}
              strokeColor={{ '0%': '#3b82f6', '100%': color }}
              size={110}
              strokeWidth={10}
              format={pct => (
                <div className='text-center'>
                  <span className='text-2xl font-extrabold text-white block'>{pct}%</span>
                  <span className='text-[10px] font-semibold text-slate-400 uppercase tracking-wider'>
                    {status}
                  </span>
                </div>
              )}
            />
          </div>
        </div>

        {/* 2. Target Job Description Keyword Matcher */}
        <div className='p-4 rounded-2xl bg-slate-900/90 border border-slate-700/80 space-y-3'>
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <div className='flex items-center gap-2'>
              <AimOutlined className='text-blue-400' />
              <h3 className='text-xs font-bold uppercase tracking-wider text-white'>
                Target Job Description Matcher (Optional)
              </h3>
            </div>
            {jdMatch && (
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                  jdMatch.matchPercent >= 70
                    ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800'
                    : jdMatch.matchPercent >= 40
                    ? 'bg-amber-950/60 text-amber-400 border-amber-800'
                    : 'bg-rose-950/60 text-rose-400 border-rose-800'
                }`}
              >
                {jdMatch.matchPercent}% Keyword Match ({jdMatch.matchedKeywords.length}/{jdMatch.totalKeywords})
              </span>
            )}
          </div>

          <Input.TextArea
            rows={3}
            value={targetJD}
            onChange={e => setTargetJD(e.target.value)}
            placeholder='Paste a target job description here to compare its top keywords against your CV...'
            allowClear
          />

          {jdMatch && jdMatch.totalKeywords > 0 && (
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1'>
              <div className='space-y-1.5'>
                <p className='text-[11px] font-semibold text-emerald-400'>
                  Matched Keywords ({jdMatch.matchedKeywords.length})
                </p>
                <div className='flex flex-wrap gap-1.5'>
                  {jdMatch.matchedKeywords.length > 0 ? (
                    jdMatch.matchedKeywords.map((kw, i) => (
                      <span
                        key={i}
                        className='px-2 py-0.5 rounded-md text-[10px] font-medium bg-emerald-950/60 text-emerald-300 border border-emerald-800/70'
                      >
                        ✓ {kw}
                      </span>
                    ))
                  ) : (
                    <span className='text-[11px] text-slate-400'>No matching keywords yet.</span>
                  )}
                </div>
              </div>

              <div className='space-y-1.5'>
                <p className='text-[11px] font-semibold text-amber-400'>
                  Missing Keywords to Consider ({jdMatch.missingKeywords.length})
                </p>
                <div className='flex flex-wrap gap-1.5'>
                  {jdMatch.missingKeywords.length > 0 ? (
                    jdMatch.missingKeywords.map((kw, i) => (
                      <span
                        key={i}
                        className='px-2 py-0.5 rounded-md text-[10px] font-medium bg-amber-950/50 text-amber-300 border border-amber-800/60'
                      >
                        + {kw}
                      </span>
                    ))
                  ) : (
                    <span className='text-[11px] text-emerald-400'>All top JD keywords covered!</span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 3. Category Breakdown */}
        <div className='space-y-3'>
          <h3 className='text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5'>
            <span>Category Breakdown</span>
          </h3>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
            {checklist.map((cat, idx) => (
              <div
                key={idx}
                className='p-4 rounded-xl bg-slate-800/60 border border-slate-700/70 space-y-2.5'
              >
                <div className='flex justify-between items-center'>
                  <span className='font-bold text-xs text-slate-200'>
                    {cat.category}
                  </span>
                  <span
                    className='text-xs font-mono font-bold'
                    style={{
                      color:
                        cat.status === 'pass'
                          ? '#10b981'
                          : cat.status === 'warning'
                          ? '#f59e0b'
                          : '#ef4444',
                    }}
                  >
                    {cat.score} / {cat.maxScore}
                  </span>
                </div>

                <Progress
                  percent={(cat.score / cat.maxScore) * 100}
                  showInfo={false}
                  strokeColor={
                    cat.status === 'pass'
                      ? '#10b981'
                      : cat.status === 'warning'
                      ? '#f59e0b'
                      : '#ef4444'
                  }
                  size='small'
                />

                <div className='space-y-1.5 pt-1'>
                  {cat.items.map((item, i) => (
                    <div key={i} className='flex items-center gap-2 text-[11px] text-slate-400'>
                      {item.passed ? (
                        <CheckCircleFilled className='text-emerald-500 text-xs shrink-0' />
                      ) : (
                        <CloseCircleFilled className='text-slate-600 text-xs shrink-0' />
                      )}
                      <span className={item.passed ? 'font-medium text-slate-300' : 'text-slate-400'}>
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Strengths & Recommendations */}
        <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
          <div className='p-4 rounded-xl bg-emerald-950/30 border border-emerald-800/60 space-y-2'>
            <div className='flex items-center gap-1.5 text-emerald-400 font-bold text-xs'>
              <CheckCircleFilled />
              <span>Passed Checks ({strengths.length})</span>
            </div>
            <ul className='space-y-1.5 text-xs text-emerald-200'>
              {strengths.length > 0 ? (
                strengths.map((str, i) => (
                  <li key={i} className='flex items-start gap-1.5'>
                    <span className='text-emerald-500 font-bold'>•</span>
                    <span>{str}</span>
                  </li>
                ))
              ) : (
                <li className='text-slate-400'>Complete more fields to unlock positive signals.</li>
              )}
            </ul>
          </div>

          <div className='p-4 rounded-xl bg-amber-950/30 border border-amber-800/60 space-y-2'>
            <div className='flex items-center gap-1.5 text-amber-400 font-bold text-xs'>
              <BulbFilled />
              <span>Recommended Improvements ({improvements.length})</span>
            </div>
            <ul className='space-y-1.5 text-xs text-amber-200'>
              {improvements.length > 0 ? (
                improvements.map((imp, i) => (
                  <li key={i} className='flex items-start gap-1.5'>
                    <span className='text-amber-500 font-bold'>→</span>
                    <span>{imp}</span>
                  </li>
                ))
              ) : (
                <li className='text-emerald-400 font-semibold'>
                  All core ATS compliance checks passed!
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </Modal>
  )
}

export default ATSScoreModal
