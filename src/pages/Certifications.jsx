import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  Download,
  ExternalLink,
  GraduationCap,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import {
  awardCertificate,
  CERTIFICATION_COURSES,
  getCertProgress,
  getEarnedCertificates,
  moduleSlug,
  toggleCertModule,
} from '../data/certifications'
import { computeStats, currentRankForLevel, getActivity, recordActivity } from '../lib/progress'
import { getRoadmapProgress } from '../utils/helpers'
import OrbitMark from '../components/OrbitMark'
import Reveal, { revealItem } from '../components/Reveal'

function downloadCertificatePng(cert) {
  const canvas = document.createElement('canvas')
  canvas.width = 1400
  canvas.height = 900
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  // 1. Code Orbit obsidian surface (#0a0a0b)
  ctx.fillStyle = '#0a0a0b'
  ctx.fillRect(0, 0, 1400, 900)

  // 2. Subtle dot-grid texture matching the website hero
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)'
  for (let x = 32; x < 1400; x += 28) {
    for (let y = 32; y < 900; y += 28) {
      ctx.beginPath()
      ctx.arc(x, y, 1, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // 3. Signal-blue (#5b7fff) top ambient glow
  const grad = ctx.createRadialGradient(700, 120, 30, 700, 260, 620)
  grad.addColorStop(0, 'rgba(91, 127, 255, 0.22)')
  grad.addColorStop(0.5, 'rgba(91, 127, 255, 0.06)')
  grad.addColorStop(1, 'rgba(10, 10, 11, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 1400, 900)

  // 4. Concentric orbital rings behind the top emblem (signature Home hero motif)
  ctx.save()
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)'
  ctx.lineWidth = 1.25
  ctx.beginPath()
  ctx.arc(700, 185, 210, 0, Math.PI * 2)
  ctx.stroke()
  ctx.strokeStyle = 'rgba(91, 127, 255, 0.16)'
  ctx.beginPath()
  ctx.arc(700, 185, 130, 0, Math.PI * 2)
  ctx.stroke()
  // Orbiting satellite dots
  ctx.fillStyle = '#5b7fff'
  ctx.beginPath()
  ctx.arc(700 + 130 * Math.cos(-0.6), 185 + 130 * Math.sin(-0.6), 4.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(255,255,255,0.55)'
  ctx.beginPath()
  ctx.arc(700 + 210 * Math.cos(2.5), 185 + 210 * Math.sin(2.5), 3.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // 5. Liquid Glass framed card (#141416 + #26262a + signal border)
  ctx.fillStyle = 'rgba(20, 20, 22, 0.82)'
  ctx.strokeStyle = '#26262a'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.roundRect(56, 56, 1288, 788, 28)
  ctx.fill()
  ctx.stroke()

  ctx.strokeStyle = 'rgba(91, 127, 255, 0.38)'
  ctx.lineWidth = 1.25
  ctx.beginPath()
  ctx.roundRect(74, 74, 1252, 752, 20)
  ctx.stroke()

  // 6. Code Orbit emblem mark at top center
  ctx.save()
  ctx.translate(700, 152)
  ctx.fillStyle = 'rgba(91, 127, 255, 0.14)'
  ctx.strokeStyle = 'rgba(91, 127, 255, 0.45)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.arc(0, 0, 32, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.arc(0, 0, 4.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.rotate((-28 * Math.PI) / 180)
  ctx.strokeStyle = '#5b7fff'
  ctx.lineWidth = 2.2
  ctx.beginPath()
  ctx.ellipse(0, 0, 19, 8, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()

  // 7. Brand & Eyebrow
  ctx.textAlign = 'center'
  ctx.fillStyle = '#5b7fff'
  ctx.font = '600 16px Inter, system-ui, sans-serif'
  ctx.fillText('CODE ORBIT  ·  CERTIFICATE OF COMPLETION', 700, 224)

  ctx.fillStyle = '#94a3b8'
  ctx.font = '400 20px Inter, system-ui, sans-serif'
  ctx.fillText('This certifies that', 700, 286)

  // 8. Recipient name
  ctx.fillStyle = '#f8fafc'
  ctx.font = '700 58px Inter, system-ui, sans-serif'
  ctx.fillText(cert.recipientName || 'Code Orbit Learner', 700, 362)

  // Signal-blue accent divider
  const lineGrad = ctx.createLinearGradient(520, 0, 880, 0)
  lineGrad.addColorStop(0, 'rgba(91, 127, 255, 0)')
  lineGrad.addColorStop(0.5, 'rgba(91, 127, 255, 0.9)')
  lineGrad.addColorStop(1, 'rgba(91, 127, 255, 0)')
  ctx.fillStyle = lineGrad
  ctx.fillRect(520, 392, 360, 2.5)

  ctx.fillStyle = '#94a3b8'
  ctx.font = '400 20px Inter, system-ui, sans-serif'
  ctx.fillText('has completed the curriculum and passed the graded assessment for', 700, 448)

  // 9. Course Title
  ctx.fillStyle = '#ffffff'
  ctx.font = '700 34px Inter, system-ui, sans-serif'
  ctx.fillText(cert.courseTitle, 700, 506)

  // 10. Score & Rank glass pill
  const pillText = `SCORE: ${cert.score}%   ·   RANK: ${(cert.rank || 'Orbit Learner').toUpperCase()}`
  ctx.font = '600 17px "JetBrains Mono", monospace'
  const pillW = Math.max(430, ctx.measureText(pillText).width + 56)
  ctx.fillStyle = 'rgba(91, 127, 255, 0.12)'
  ctx.strokeStyle = 'rgba(91, 127, 255, 0.35)'
  ctx.lineWidth = 1.25
  ctx.beginPath()
  ctx.roundRect(700 - pillW / 2, 542, pillW, 44, 22)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#9bb3ff'
  ctx.fillText(pillText, 700, 570)

  // 11. Footer divider & signature
  ctx.strokeStyle = '#26262a'
  ctx.lineWidth = 1.25
  ctx.beginPath()
  ctx.moveTo(130, 680)
  ctx.lineTo(1270, 680)
  ctx.stroke()

  const issuedDate = new Date(cert.issuedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  ctx.textAlign = 'left'
  ctx.fillStyle = '#ffffff'
  ctx.font = '600 24px Inter, system-ui, sans-serif'
  ctx.fillText('Code Orbit', 130, 735)
  ctx.fillStyle = '#5b7fff'
  ctx.font = '600 13px Inter, system-ui, sans-serif'
  ctx.fillText('●  VERIFIED CURRICULUM CREDENTIAL', 130, 764)

  ctx.textAlign = 'right'
  ctx.fillStyle = '#f8fafc'
  ctx.font = '600 19px "JetBrains Mono", monospace'
  ctx.fillText(cert.credentialId, 1270, 735)
  ctx.fillStyle = '#94a3b8'
  ctx.font = '400 15px Inter, system-ui, sans-serif'
  ctx.fillText(`Issued ${issuedDate} · codeorbit21.netlify.app`, 1270, 764)

  const link = document.createElement('a')
  link.download = `${cert.credentialId}.png`
  link.href = canvas.toDataURL('image/png')
  link.click()
}

function LinkedInMark({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="shrink-0">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  )
}

function buildLinkedInCertUrl(cert) {
  const issued = new Date(cert.issuedAt || Date.now())
  const siteOrigin =
    typeof window !== 'undefined' && window.location.origin.startsWith('http')
      ? window.location.origin
      : 'https://codeorbit21.netlify.app'
  const certUrl = `${siteOrigin}/certifications?verify=${encodeURIComponent(cert.credentialId)}&course=${encodeURIComponent(cert.courseId)}`
  const params = new URLSearchParams({
    startTask: 'CERTIFICATION_NAME',
    name: cert.courseTitle,
    organizationName: 'Code Orbit',
    issueYear: String(issued.getFullYear()),
    issueMonth: String(issued.getMonth() + 1),
    certUrl,
    certId: cert.credentialId,
  })
  return `https://www.linkedin.com/profile/add?${params.toString()}`
}

export default function Certifications() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const verifyId = searchParams.get('verify')
  const verifyCourseId = searchParams.get('course')
  const verifiedCourse = CERTIFICATION_COURSES.find((c) => c.id === verifyCourseId)

  const displayName =
    user?.user_metadata?.name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.user_name ||
    user?.email?.split('@')[0] ||
    'Code Orbit Learner'

  const [selectedId, setSelectedId] = useState(verifiedCourse?.id || CERTIFICATION_COURSES[0].id)
  const [certProgress, setCertProgress] = useState(() => getCertProgress(user?.id))
  const [earnedCerts, setEarnedCerts] = useState(() => getEarnedCertificates(user?.id))

  // Exam modal state
  const [examCourse, setExamCourse] = useState(null)
  const [answers, setAnswers] = useState({})
  const [examResult, setExamResult] = useState(null)

  // Preview earned certificate modal
  const [previewCert, setPreviewCert] = useState(null)

  const stats = useMemo(
    () => computeStats(getActivity(user?.id), getRoadmapProgress(user?.id)),
    [user?.id, earnedCerts]
  )
  const rank = currentRankForLevel(stats.level).rank

  const activeCourse = CERTIFICATION_COURSES.find((c) => c.id === selectedId) || CERTIFICATION_COURSES[0]
  const completedModules = certProgress[activeCourse.id] || []
  const modulePct = Math.round((completedModules.length / activeCourse.modules.length) * 100)
  const earnedCount = Object.keys(earnedCerts).length

  function handleToggleModule(courseId, moduleId) {
    const next = toggleCertModule(user?.id, courseId, moduleId)
    setCertProgress(next)
  }

  function handleOpenModuleLesson(courseId, mod) {
    if (!(certProgress[courseId] || []).includes(mod.id)) {
      const next = toggleCertModule(user?.id, courseId, mod.id)
      setCertProgress(next)
    }
    navigate(`/learn/${moduleSlug(mod)}`, { state: { rawQuery: mod.topic } })
  }

  function startExam(course) {
    setExamCourse(course)
    setAnswers({})
    setExamResult(null)
  }

  function submitExam() {
    if (!examCourse) return
    let correct = 0
    examCourse.exam.forEach((item, idx) => {
      if (answers[idx] === item.answer) correct += 1
    })
    const score = Math.round((correct / examCourse.exam.length) * 100)
    const passed = score >= examCourse.passingScore

    if (passed) {
      const updated = awardCertificate(user?.id, examCourse, {
        score,
        recipientName: displayName,
        rank,
      })
      setEarnedCerts(updated)
      recordActivity(user?.id, 'roadmap')
      setExamResult({ score, correct, total: examCourse.exam.length, passed: true, cert: updated[examCourse.id] })
    } else {
      setExamResult({ score, correct, total: examCourse.exam.length, passed: false })
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <Reveal className="mb-10 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-signal">Certification Tracks</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          Code Orbit Certifications
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-500 sm:text-base dark:text-slate-400">
          Complete structured DSA &amp; System Design courses, pass the graded assessment (80%+), and download your verified Certificate of Completion.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-signal/30 bg-signal/10 px-3 py-1 text-xs font-semibold text-signal">
            <GraduationCap size={14} /> {earnedCount} / {CERTIFICATION_COURSES.length} Certificates Earned
          </span>
          {user && (
            <Link to="/dashboard" className="btn-secondary py-1.5 text-xs">
              Back to Dashboard
            </Link>
          )}
        </div>
      </Reveal>

      {verifyId && (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-signal/40 bg-signal/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-signal/40 bg-signal/15 text-signal">
              <ShieldCheck size={18} />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-signal">
                Verified Code Orbit Credential
              </p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {verifiedCourse ? verifiedCourse.title : 'Code Orbit Certification'} ·{' '}
                <span className="font-mono">{verifyId}</span>
              </p>
            </div>
          </div>
          <span className="rounded-full border border-signal/30 bg-signal/15 px-3 py-1 font-mono text-xs font-semibold text-signal">
            Authentic
          </span>
        </div>
      )}

      {/* Course Selector Cards */}
      <Reveal stagger={0.05} className="mb-8 grid auto-rows-fr gap-4 md:grid-cols-3">
        {CERTIFICATION_COURSES.map((course) => {
          const done = (certProgress[course.id] || []).length
          const pct = Math.round((done / course.modules.length) * 100)
          const cert = earnedCerts[course.id]
          const isSelected = course.id === activeCourse.id

          return (
            <motion.button
              key={course.id}
              type="button"
              variants={revealItem}
              onClick={() => setSelectedId(course.id)}
              className={`card flex h-full flex-col justify-between p-5 text-left transition ${
                isSelected
                  ? 'border-signal/60 ring-1 ring-signal/30'
                  : 'card-hover'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-slate-400">{course.code}</span>
                  {cert ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-signal/40 bg-signal/10 px-2.5 py-0.5 text-[11px] font-semibold text-signal">
                      <ShieldCheck size={12} /> Certified
                    </span>
                  ) : (
                    <span className="rounded-full border border-slate-200 px-2.5 py-0.5 text-[11px] font-medium text-slate-500 dark:border-surface-border dark:text-slate-400">
                      {pct}% modules
                    </span>
                  )}
                </div>
                <h2 className="mt-3 font-display text-base font-bold text-slate-900 dark:text-white">
                  {course.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {course.summary}
                </p>
              </div>
              <div className="mt-4">
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/5">
                  <div className="h-full rounded-full bg-signal transition-all" style={{ width: `${cert ? 100 : pct}%` }} />
                </div>
                <p className="mt-2 text-[11px] font-medium text-slate-400">{course.duration}</p>
              </div>
            </motion.button>
          )
        })}
      </Reveal>

      {/* Selected Course Syllabus & Exam */}
      <div className="card p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-6 sm:flex-row sm:items-center dark:border-surface-border">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-signal/30 bg-signal/10 px-2.5 py-0.5 text-xs font-semibold text-signal">
                {activeCourse.level}
              </span>
              <span className="text-xs text-slate-400">{activeCourse.duration}</span>
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
              {activeCourse.title}
            </h2>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {activeCourse.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-surface-border dark:bg-white/[0.04] dark:text-slate-300"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            {earnedCerts[activeCourse.id] && (
              <>
                <button
                  type="button"
                  onClick={() => setPreviewCert(earnedCerts[activeCourse.id])}
                  className="btn-secondary text-xs"
                >
                  <Award size={14} className="text-signal" /> View Certificate
                </button>
                <a
                  href={buildLinkedInCertUrl(earnedCerts[activeCourse.id])}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#0a66c2]/40 bg-[#0a66c2] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#004182]"
                >
                  <LinkedInMark size={14} /> Add to LinkedIn <ExternalLink size={11} />
                </a>
              </>
            )}
            <button type="button" onClick={() => startExam(activeCourse)} className="btn-primary text-xs">
              <Sparkles size={14} /> {earnedCerts[activeCourse.id] ? 'Retake Exam' : 'Take Certification Exam'}
            </button>
          </div>
        </div>

        {/* Course Modules List */}
        <div className="mt-6">
          <div className="mb-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold uppercase tracking-wider">Course Curriculum</span>
            <span>
              {completedModules.length} / {activeCourse.modules.length} modules completed ({modulePct}%)
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {activeCourse.modules.map((mod, idx) => {
              const done = completedModules.includes(mod.id)
              return (
                <div
                  key={mod.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 transition hover:border-slate-300 dark:border-surface-border dark:bg-white/[0.02] dark:hover:border-white/20"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <button
                      type="button"
                      onClick={() => handleToggleModule(activeCourse.id, mod.id)}
                      aria-label={done ? 'Mark module incomplete' : 'Mark module complete'}
                      className={`mt-0.5 shrink-0 transition ${done ? 'text-signal' : 'text-slate-300 hover:text-slate-500 dark:text-slate-600'}`}
                    >
                      {done ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                    </button>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Module {idx + 1} · {mod.minutes} min
                      </p>
                      <p className="mt-0.5 truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {mod.title}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleOpenModuleLesson(activeCourse.id, mod)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-900 hover:text-slate-950 dark:border-surface-border dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-white/40"
                  >
                    <BookOpen size={12} /> Study <ArrowRight size={11} />
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Graded Certification Exam Modal */}
      <AnimatePresence>
        {examCourse && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setExamCourse(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-surface glass-highlight flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white/95 shadow-2xl dark:bg-[#111113]/95"
            >
              <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4 dark:border-surface-border">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-signal">
                    Graded Assessment · Pass ≥ {examCourse.passingScore}%
                  </p>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {examCourse.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setExamCourse(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
                {examResult ? (
                  <div className="py-6 text-center">
                    <div
                      className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border ${
                        examResult.passed
                          ? 'border-signal/40 bg-signal/10 text-signal'
                          : 'border-amber-500/40 bg-amber-500/10 text-amber-500'
                      }`}
                    >
                      {examResult.passed ? <Award size={28} /> : <RotateCcw size={24} />}
                    </div>
                    <h4 className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-white">
                      {examResult.passed ? 'Certificate Earned!' : 'Almost There — Try Again'}
                    </h4>
                    <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                      You scored <strong>{examResult.score}%</strong> ({examResult.correct} / {examResult.total} correct).
                      {examResult.passed
                        ? ' Your official credential has been added to your Dashboard.'
                        : ` You need at least ${examCourse.passingScore}% to earn this certificate.`}
                    </p>
                    <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                      {examResult.passed ? (
                        <>
                          <a
                            href={buildLinkedInCertUrl(examResult.cert)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#0a66c2]/40 bg-[#0a66c2] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#004182]"
                          >
                            <LinkedInMark size={14} /> Publish on LinkedIn <ExternalLink size={11} />
                          </a>
                          <button
                            type="button"
                            onClick={() => downloadCertificatePng(examResult.cert)}
                            className="btn-primary text-xs"
                          >
                            <Download size={14} /> Download PNG
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const c = examResult.cert
                              setExamCourse(null)
                              setPreviewCert(c)
                            }}
                            className="btn-secondary text-xs"
                          >
                            View Certificate
                          </button>
                        </>
                      ) : (
                        <button type="button" onClick={() => startExam(examCourse)} className="btn-primary text-xs">
                          <RotateCcw size={14} /> Retry Exam
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  examCourse.exam.map((item, idx) => (
                    <div key={idx} className="rounded-xl border border-slate-200/80 p-4 dark:border-surface-border">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {idx + 1}. {item.q}
                      </p>
                      <div className="mt-3 space-y-2">
                        {item.options.map((opt, optIdx) => {
                          const picked = answers[idx] === optIdx
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() => setAnswers((prev) => ({ ...prev, [idx]: optIdx }))}
                              className={`flex w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-xs font-medium transition ${
                                picked
                                  ? 'border-signal bg-signal/10 text-slate-900 dark:text-white'
                                  : 'border-slate-200 text-slate-600 hover:border-slate-400 dark:border-surface-border dark:text-slate-300 dark:hover:border-white/30'
                              }`}
                            >
                              <span
                                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                  picked ? 'border-signal bg-signal text-white' : 'border-slate-300 dark:border-slate-600'
                                }`}
                              >
                                {picked && <Check size={10} />}
                              </span>
                              <span>{opt}</span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {!examResult && (
                <div className="flex items-center justify-between border-t border-slate-200/80 px-6 py-4 dark:border-surface-border">
                  <span className="text-xs text-slate-400">
                    {Object.keys(answers).length} / {examCourse.exam.length} answered
                  </span>
                  <button
                    type="button"
                    disabled={Object.keys(answers).length < examCourse.exam.length}
                    onClick={submitExam}
                    className="btn-primary text-xs disabled:opacity-40"
                  >
                    Submit Assessment
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Earned Certificate Preview Modal */}
      <AnimatePresence>
        {previewCert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewCert(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="signal-border-glow relative w-full max-w-2xl overflow-hidden rounded-2xl border border-surface-border bg-surface p-6 text-center text-white shadow-2xl sm:p-8"
            >
              <div className="dot-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(75%_65%_at_50%_20%,black,transparent)]" />
              <div
                aria-hidden="true"
                className="orbit-ring pointer-events-none absolute left-1/2 top-4 h-[260px] w-[260px] -translate-x-1/2 opacity-50"
              >
                <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-signal shadow-signal" />
              </div>

              <div className="relative rounded-xl border border-signal/30 bg-surface-card/75 px-5 py-6 backdrop-blur-md sm:px-8 sm:py-7">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setPreviewCert(null)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                  >
                    <X size={18} />
                  </button>
                </div>
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-signal/40 bg-signal/10 text-signal shadow-signal">
                  <OrbitMark size={22} spin />
                </div>
                <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-signal">
                  Code Orbit · Certificate of Completion
                </p>
                <p className="mt-4 text-xs text-slate-400">This certifies that</p>
                <h3 className="mt-1 font-display text-3xl font-bold tracking-tight text-white">{previewCert.recipientName}</h3>
                <div className="mx-auto my-3 h-0.5 w-36 bg-gradient-to-r from-transparent via-signal to-transparent" />
                <p className="text-xs text-slate-400">has completed the curriculum and passed the graded assessment for</p>
                <p className="mt-1.5 font-display text-xl font-bold text-slate-100">{previewCert.courseTitle}</p>
                <span className="mt-3 inline-flex items-center gap-2 rounded-full border border-signal/35 bg-signal/10 px-4 py-1 font-mono text-xs font-semibold text-signal">
                  Score: {previewCert.score}% · Rank: {previewCert.rank}
                </span>

                <div className="mt-7 flex flex-wrap items-end justify-between gap-4 border-t border-surface-border pt-5 text-left text-xs">
                  <div>
                    <p className="font-display font-semibold text-white">Code Orbit</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-signal">
                      <span className="h-1.5 w-1.5 rounded-full bg-signal" /> Verified Curriculum Credential
                    </p>
                  </div>
                  <div className="text-right font-mono">
                    <p className="font-semibold text-white">{previewCert.credentialId}</p>
                    <p className="text-slate-400">
                      Issued {new Date(previewCert.issuedAt).toLocaleDateString()} · codeorbit21.netlify.app
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                  <a
                    href={buildLinkedInCertUrl(previewCert)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#0a66c2]/40 bg-[#0a66c2] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#004182]"
                  >
                    <LinkedInMark size={14} /> Add to LinkedIn Profile <ExternalLink size={11} />
                  </a>
                  <button
                    type="button"
                    onClick={() => downloadCertificatePng(previewCert)}
                    className="btn-primary text-xs"
                  >
                    <Download size={14} /> Download PNG Certificate
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
