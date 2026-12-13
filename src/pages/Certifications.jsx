import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  Download,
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

  // Background
  ctx.fillStyle = '#0a0a0b'
  ctx.fillRect(0, 0, 1400, 900)

  // Subtle radial glow
  const grad = ctx.createRadialGradient(700, 220, 40, 700, 380, 640)
  grad.addColorStop(0, 'rgba(16, 185, 129, 0.14)')
  grad.addColorStop(1, 'rgba(10, 10, 11, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 1400, 900)

  // Outer & inner borders
  ctx.strokeStyle = 'rgba(255,255,255,0.14)'
  ctx.lineWidth = 2
  ctx.strokeRect(48, 48, 1304, 804)
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)'
  ctx.lineWidth = 1.5
  ctx.strokeRect(64, 64, 1272, 772)

  // Top brand header
  ctx.fillStyle = '#10b981'
  ctx.font = '600 18px Inter, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('CODE ORBIT · CERTIFICATE OF COMPLETION', 700, 148)

  ctx.fillStyle = '#94a3b8'
  ctx.font = '400 22px Inter, system-ui, sans-serif'
  ctx.fillText('This certifies that', 700, 235)

  // Recipient name
  ctx.fillStyle = '#ffffff'
  ctx.font = '700 58px Inter, system-ui, sans-serif'
  ctx.fillText(cert.recipientName || 'Code Orbit Learner', 700, 320)

  // Accent divider
  ctx.fillStyle = '#10b981'
  ctx.fillRect(540, 355, 320, 3)

  ctx.fillStyle = '#94a3b8'
  ctx.font = '400 22px Inter, system-ui, sans-serif'
  ctx.fillText('has successfully completed the curriculum and graded assessment for', 700, 420)

  // Course Title
  ctx.fillStyle = '#f8fafc'
  ctx.font = '700 36px Inter, system-ui, sans-serif'
  ctx.fillText(cert.courseTitle, 700, 490)

  // Score & Honors Pill
  ctx.fillStyle = '#10b981'
  ctx.font = '600 20px monospace'
  ctx.fillText(`Exam Score: ${cert.score}%   ·   Rank: ${cert.rank || 'Orbit Learner'}`, 700, 555)

  // Footer metadata
  const issuedDate = new Date(cert.issuedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  ctx.textAlign = 'left'
  ctx.fillStyle = '#ffffff'
  ctx.font = '600 24px Inter, system-ui, sans-serif'
  ctx.fillText('Ashmit Kasana', 140, 725)
  ctx.fillStyle = '#64748b'
  ctx.font = '400 16px Inter, system-ui, sans-serif'
  ctx.fillText('Founder & Creator, Code Orbit', 140, 755)

  ctx.textAlign = 'right'
  ctx.fillStyle = '#ffffff'
  ctx.font = '600 20px monospace'
  ctx.fillText(cert.credentialId, 1260, 725)
  ctx.fillStyle = '#64748b'
  ctx.font = '400 16px Inter, system-ui, sans-serif'
  ctx.fillText(`Issued ${issuedDate} · codeorbit21.netlify.app`, 1260, 755)

  const link = document.createElement('a')
  link.download = `${cert.credentialId}.png`
  link.href = canvas.toDataURL('image/png')
  link.click()
}

export default function Certifications() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const displayName =
    user?.user_metadata?.name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.user_name ||
    user?.email?.split('@')[0] ||
    'Code Orbit Learner'

  const [selectedId, setSelectedId] = useState(CERTIFICATION_COURSES[0].id)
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
              <button
                type="button"
                onClick={() => setPreviewCert(earnedCerts[activeCourse.id])}
                className="btn-secondary text-xs"
              >
                <Award size={14} className="text-signal" /> View Certificate
              </button>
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
                          <button
                            type="button"
                            onClick={() => downloadCertificatePng(examResult.cert)}
                            className="btn-primary text-xs"
                          >
                            <Download size={14} /> Download Certificate (PNG)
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
              className="w-full max-w-2xl overflow-hidden rounded-2xl border border-signal/40 bg-[#0a0a0b] p-8 text-center text-white shadow-2xl"
            >
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setPreviewCert(null)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-signal/40 bg-signal/10 text-signal">
                <OrbitMark size={22} spin />
              </div>
              <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-signal">
                Code Orbit · Certificate of Completion
              </p>
              <p className="mt-4 text-xs text-slate-400">This certifies that</p>
              <h3 className="mt-1 font-display text-3xl font-bold text-white">{previewCert.recipientName}</h3>
              <div className="mx-auto my-3 h-0.5 w-32 bg-signal/70" />
              <p className="text-xs text-slate-400">has completed the curriculum and assessment for</p>
              <p className="mt-1.5 font-display text-xl font-bold text-slate-100">{previewCert.courseTitle}</p>
              <p className="mt-2 font-mono text-xs text-signal">
                Score: {previewCert.score}% · Rank: {previewCert.rank}
              </p>

              <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-5 text-left text-xs">
                <div>
                  <p className="font-semibold text-white">Ashmit Kasana</p>
                  <p className="text-slate-400">Owner &amp; Creator, Code Orbit</p>
                </div>
                <div className="text-right font-mono">
                  <p className="text-white">{previewCert.credentialId}</p>
                  <p className="text-slate-400">
                    Issued {new Date(previewCert.issuedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => downloadCertificatePng(previewCert)}
                  className="btn-primary text-xs"
                >
                  <Download size={14} /> Download PNG Certificate
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
