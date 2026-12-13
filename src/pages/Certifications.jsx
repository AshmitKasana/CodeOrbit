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
  Clock,
  Download,
  ExternalLink,
  GraduationCap,
  Printer,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  UserCheck,
  X,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import {
  awardCertificate,
  CERTIFICATION_COURSES,
  ensureEnrolled,
  getCertProgress,
  getEarnedCertificates,
  getEnrolledCourses,
  moduleSlug,
  toggleCertModule,
  toggleEnrollCourse,
  updateCertificateRecipientName,
} from '../data/certifications'
import { computeStats, currentRankForLevel, getActivity, recordActivity } from '../lib/progress'
import { getRoadmapProgress } from '../utils/helpers'
import OrbitMark from '../components/OrbitMark'
import Reveal, { revealItem } from '../components/Reveal'

const TIER_FILTERS = ['All', 'Beginner', 'Intermediate', 'Advanced', 'Enrolled']

function downloadCertificatePng(cert) {
  const canvas = document.createElement('canvas')
  canvas.width = 1600
  canvas.height = 1040
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  // 1. Code Orbit obsidian surface (#0a0a0b)
  ctx.fillStyle = '#0a0a0b'
  ctx.fillRect(0, 0, 1600, 1040)

  // 2. Dot-grid texture matching Code Orbit
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)'
  for (let x = 32; x < 1600; x += 28) {
    for (let y = 32; y < 1040; y += 28) {
      ctx.beginPath()
      ctx.arc(x, y, 1, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // 3. Signal-blue (#5b7fff) top ambient aura
  const grad = ctx.createRadialGradient(800, 140, 30, 800, 300, 720)
  grad.addColorStop(0, 'rgba(91, 127, 255, 0.24)')
  grad.addColorStop(0.5, 'rgba(91, 127, 255, 0.07)')
  grad.addColorStop(1, 'rgba(10, 10, 11, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 1600, 1040)

  // 4. Concentric orbital rings behind the top emblem
  ctx.save()
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)'
  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.arc(800, 200, 240, 0, Math.PI * 2)
  ctx.stroke()
  ctx.strokeStyle = 'rgba(91, 127, 255, 0.18)'
  ctx.beginPath()
  ctx.arc(800, 200, 150, 0, Math.PI * 2)
  ctx.stroke()
  // Orbiting satellite dots
  ctx.fillStyle = '#5b7fff'
  ctx.beginPath()
  ctx.arc(800 + 150 * Math.cos(-0.6), 200 + 150 * Math.sin(-0.6), 5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(255,255,255,0.55)'
  ctx.beginPath()
  ctx.arc(800 + 240 * Math.cos(2.5), 200 + 240 * Math.sin(2.5), 4, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // 5. Liquid Glass framed card (#141416 + #26262a + signal inner frame)
  ctx.fillStyle = 'rgba(20, 20, 22, 0.86)'
  ctx.strokeStyle = '#26262a'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.roundRect(56, 56, 1488, 928, 30)
  ctx.fill()
  ctx.stroke()

  ctx.strokeStyle = 'rgba(91, 127, 255, 0.38)'
  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.roundRect(78, 78, 1444, 884, 22)
  ctx.stroke()

  // Precision corner accent brackets
  ctx.strokeStyle = '#5b7fff'
  ctx.lineWidth = 2.5
  const corners = [
    [98, 130, 98, 98, 130, 98],
    [1470, 98, 1502, 98, 1502, 130],
    [98, 910, 98, 942, 130, 942],
    [1470, 942, 1502, 942, 1502, 910],
  ]
  for (const [x1, y1, x2, y2, x3, y3] of corners) {
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.lineTo(x3, y3)
    ctx.stroke()
  }

  // 6. Code Orbit emblem mark at top center
  ctx.save()
  ctx.translate(800, 166)
  ctx.fillStyle = 'rgba(91, 127, 255, 0.14)'
  ctx.strokeStyle = 'rgba(91, 127, 255, 0.5)'
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.arc(0, 0, 36, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.arc(0, 0, 5, 0, Math.PI * 2)
  ctx.fill()
  ctx.rotate((-28 * Math.PI) / 180)
  ctx.strokeStyle = '#5b7fff'
  ctx.lineWidth = 2.4
  ctx.beginPath()
  ctx.ellipse(0, 0, 22, 9, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()

  // 7. Brand & Eyebrow
  ctx.textAlign = 'center'
  ctx.fillStyle = '#5b7fff'
  ctx.font = '600 17px Inter, system-ui, sans-serif'
  ctx.fillText('CODE ORBIT  ·  CERTIFICATE OF COMPLETION', 800, 244)

  ctx.fillStyle = '#94a3b8'
  ctx.font = '400 22px Inter, system-ui, sans-serif'
  ctx.fillText('This certifies that', 800, 312)

  // 8. Recipient name
  ctx.fillStyle = '#f8fafc'
  ctx.font = '700 66px Inter, system-ui, sans-serif'
  ctx.fillText(cert.recipientName || 'Code Orbit Learner', 800, 396)

  // Signal-blue accent divider
  const lineGrad = ctx.createLinearGradient(580, 0, 1020, 0)
  lineGrad.addColorStop(0, 'rgba(91, 127, 255, 0)')
  lineGrad.addColorStop(0.5, 'rgba(91, 127, 255, 0.95)')
  lineGrad.addColorStop(1, 'rgba(91, 127, 255, 0)')
  ctx.fillStyle = lineGrad
  ctx.fillRect(580, 428, 440, 2.5)

  ctx.fillStyle = '#94a3b8'
  ctx.font = '400 21px Inter, system-ui, sans-serif'
  ctx.fillText('has completed the curriculum and passed the graded assessment for', 800, 488)

  // 9. Course Title
  ctx.fillStyle = '#ffffff'
  ctx.font = '700 38px Inter, system-ui, sans-serif'
  ctx.fillText(cert.courseTitle, 800, 550)

  // 10. Score & Rank pill
  const pillText = `SCORE: ${cert.score}%   ·   RANK: ${(cert.rank || 'Orbit Learner').toUpperCase()}   ·   ${cert.estimatedHours || 6} HRS`
  ctx.font = '600 17px "JetBrains Mono", monospace'
  const pillW = Math.max(520, ctx.measureText(pillText).width + 60)
  ctx.fillStyle = 'rgba(91, 127, 255, 0.13)'
  ctx.strokeStyle = 'rgba(91, 127, 255, 0.38)'
  ctx.lineWidth = 1.3
  ctx.beginPath()
  ctx.roundRect(800 - pillW / 2, 586, pillW, 46, 23)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#a5bbff'
  ctx.fillText(pillText, 800, 615)

  // 11. Validated Skills Row
  const skills = (cert.skills || []).slice(0, 6)
  if (skills.length > 0) {
    ctx.font = '500 15px Inter, system-ui, sans-serif'
    const skillStr = `Validated Skills:  ${skills.join('  ·  ')}`
    ctx.fillStyle = '#94a3b8'
    ctx.fillText(skillStr, 800, 684)
  }

  // 12. Footer divider & issuer metadata
  ctx.strokeStyle = '#26262a'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(140, 760)
  ctx.lineTo(1460, 760)
  ctx.stroke()

  const issuedDate = new Date(cert.issuedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  ctx.textAlign = 'left'
  ctx.fillStyle = '#ffffff'
  ctx.font = '600 26px Inter, system-ui, sans-serif'
  ctx.fillText('Code Orbit', 140, 822)
  ctx.fillStyle = '#5b7fff'
  ctx.font = '600 14px Inter, system-ui, sans-serif'
  ctx.fillText('●  VERIFIED CURRICULUM CREDENTIAL', 140, 854)

  ctx.textAlign = 'right'
  ctx.fillStyle = '#f8fafc'
  ctx.font = '600 21px "JetBrains Mono", monospace'
  ctx.fillText(cert.credentialId, 1460, 822)
  ctx.fillStyle = '#94a3b8'
  ctx.font = '400 16px Inter, system-ui, sans-serif'
  ctx.fillText(`Issued ${issuedDate} · codeorbit21.netlify.app`, 1460, 854)

  const link = document.createElement('a')
  link.download = `${cert.credentialId}.png`
  link.href = canvas.toDataURL('image/png')
  link.click()
}

function printCertificatePdf(cert) {
  const issuedDate = new Date(cert.issuedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  const skillsHtml = (cert.skills || [])
    .map((s) => `<span style="border:1px solid rgba(91,127,255,0.35);background:rgba(91,127,255,0.1);color:#a5bbff;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:600;">${s}</span>`)
    .join('')

  const win = window.open('', '_blank', 'width=1100,height=780')
  if (!win) return
  win.document.write(`<!doctype html>
<html>
<head>
  <title>${cert.credentialId} — ${cert.courseTitle}</title>
  <style>
    @page { size: landscape; margin: 0; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body { margin: 0; background: #0a0a0b; color: #f8fafc; font-family: Inter, system-ui, sans-serif; display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 28px; }
    .outer { width: 100%; max-width: 980px; border-radius: 24px; border: 1.5px solid #26262a; background: radial-gradient(ellipse at top, rgba(91,127,255,0.2), transparent 60%), #0a0a0b; padding: 24px; }
    .inner { border-radius: 18px; border: 1px solid rgba(91,127,255,0.4); background: rgba(20,20,22,0.88); padding: 48px 56px; text-align: center; }
    .eyebrow { color: #5b7fff; font-size: 12px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; }
    .name { font-size: 46px; font-weight: 800; margin: 12px 0; color: #fff; }
    .divider { height: 2px; width: 220px; margin: 14px auto; background: linear-gradient(90deg, transparent, #5b7fff, transparent); }
    .course { font-size: 26px; font-weight: 700; margin: 10px 0 18px; color: #fff; }
    .pill { display: inline-block; border: 1px solid rgba(91,127,255,0.38); background: rgba(91,127,255,0.12); color: #a5bbff; font-family: monospace; font-size: 13px; font-weight: 600; padding: 8px 18px; border-radius: 999px; }
    .skills { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 20px; }
    .footer { display: flex; justify-content: space-between; align-items: flex-end; border-top: 1px solid #26262a; margin-top: 40px; padding-top: 22px; text-align: left; }
  </style>
</head>
<body>
  <div class="outer">
    <div class="inner">
      <div class="eyebrow">Code Orbit · Certificate of Completion</div>
      <p style="color:#94a3b8;font-size:14px;margin-top:24px;">This certifies that</p>
      <div class="name">${cert.recipientName || 'Code Orbit Learner'}</div>
      <div class="divider"></div>
      <p style="color:#94a3b8;font-size:14px;">has completed the curriculum and passed the graded assessment for</p>
      <div class="course">${cert.courseTitle}</div>
      <div class="pill">SCORE: ${cert.score}% &nbsp;·&nbsp; RANK: ${(cert.rank || 'Orbit Learner').toUpperCase()} &nbsp;·&nbsp; ${cert.estimatedHours || 6} HRS</div>
      <div class="skills">${skillsHtml}</div>
      <div class="footer">
        <div>
          <div style="font-size:18px;font-weight:700;color:#fff;">Code Orbit</div>
          <div style="font-size:11px;font-weight:600;color:#5b7fff;letter-spacing:0.08em;margin-top:4px;">● VERIFIED CURRICULUM CREDENTIAL</div>
        </div>
        <div style="text-align:right;font-family:monospace;">
          <div style="font-size:14px;font-weight:700;color:#fff;">${cert.credentialId}</div>
          <div style="font-size:12px;color:#94a3b8;margin-top:4px;">Issued ${issuedDate} · codeorbit21.netlify.app</div>
        </div>
      </div>
    </div>
  </div>
  <script>window.onload = () => { setTimeout(() => window.print(), 250); }</script>
</body>
</html>`)
  win.document.close()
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

  const [courseSearch, setCourseSearch] = useState('')
  const [tierFilter, setTierFilter] = useState('All')
  const [selectedId, setSelectedId] = useState(verifiedCourse?.id || CERTIFICATION_COURSES[0].id)
  const [enrolledIds, setEnrolledIds] = useState(() => getEnrolledCourses(user?.id))
  const [certProgress, setCertProgress] = useState(() => getCertProgress(user?.id))
  const [earnedCerts, setEarnedCerts] = useState(() => getEarnedCertificates(user?.id))

  // Exam modal state
  const [examCourse, setExamCourse] = useState(null)
  const [answers, setAnswers] = useState({})
  const [examResult, setExamResult] = useState(null)

  // Preview earned certificate modal + editable recipient name
  const [previewCert, setPreviewCert] = useState(null)
  const [editingCertName, setEditingCertName] = useState('')

  const stats = useMemo(
    () => computeStats(getActivity(user?.id), getRoadmapProgress(user?.id)),
    [user?.id, earnedCerts]
  )
  const rank = currentRankForLevel(stats.level).rank

  const filteredCourses = useMemo(() => {
    const q = courseSearch.trim().toLowerCase()
    return CERTIFICATION_COURSES.filter((course) => {
      if (tierFilter === 'Enrolled' && !enrolledIds.includes(course.id) && !earnedCerts[course.id]) {
        return false
      }
      if (tierFilter !== 'All' && tierFilter !== 'Enrolled' && course.tier !== tierFilter) {
        return false
      }
      if (!q) return true
      const haystack = [
        course.title,
        course.code,
        course.category,
        course.tier,
        course.summary,
        ...course.skills,
        ...course.modules.map((m) => `${m.title} ${m.topic} ${m.focus}`),
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [courseSearch, tierFilter, enrolledIds, earnedCerts])

  const activeCourse =
    filteredCourses.find((c) => c.id === selectedId) ||
    CERTIFICATION_COURSES.find((c) => c.id === selectedId) ||
    CERTIFICATION_COURSES[0]

  const isEnrolled = enrolledIds.includes(activeCourse.id) || Boolean(earnedCerts[activeCourse.id])
  const completedModules = certProgress[activeCourse.id] || []
  const modulePct = Math.round((completedModules.length / activeCourse.modules.length) * 100)
  const earnedCount = Object.keys(earnedCerts).length

  function handleToggleEnroll(courseId) {
    setEnrolledIds(toggleEnrollCourse(user?.id, courseId))
  }

  function handleToggleModule(courseId, moduleId) {
    setEnrolledIds(ensureEnrolled(user?.id, courseId))
    setCertProgress(toggleCertModule(user?.id, courseId, moduleId))
  }

  function handleOpenModuleLesson(courseId, mod) {
    setEnrolledIds(ensureEnrolled(user?.id, courseId))
    if (!(certProgress[courseId] || []).includes(mod.id)) {
      setCertProgress(toggleCertModule(user?.id, courseId, mod.id))
    }
    navigate(`/learn/${moduleSlug(mod)}`, { state: { rawQuery: mod.topic } })
  }

  function startExam(course) {
    setEnrolledIds(ensureEnrolled(user?.id, course.id))
    setExamCourse(course)
    setAnswers({})
    setExamResult(null)
  }

  function openCertificateModal(cert) {
    setPreviewCert(cert)
    setEditingCertName(cert.recipientName || displayName)
  }

  function handleSaveCertName() {
    if (!previewCert || !editingCertName.trim()) return
    const updated = updateCertificateRecipientName(user?.id, previewCert.courseId, editingCertName)
    setEarnedCerts(updated)
    setPreviewCert(updated[previewCert.courseId])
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
      <Reveal className="mb-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-signal">Certification Courses</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          Choose Your Certification Track
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-500 sm:text-base dark:text-slate-400">
          Search across 6 structured CS &amp; System Design courses, enroll in the track you want, pass the graded exam (80%+), and download or publish your verified credential on LinkedIn.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-signal/30 bg-signal/10 px-3 py-1 text-xs font-semibold text-signal">
            <GraduationCap size={14} /> {earnedCount} / {CERTIFICATION_COURSES.length} Certificates Earned
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-500 dark:border-surface-border dark:text-slate-400">
            <UserCheck size={13} /> {enrolledIds.length} Enrolled
          </span>
          {user && (
            <Link to="/dashboard" className="btn-secondary py-1.5 text-xs">
              Back to Dashboard
            </Link>
          )}
        </div>
      </Reveal>

      {/* Search Bar & Tier Filter */}
      <div className="mb-8 space-y-3">
        <div className="mx-auto max-w-xl">
          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white/70 px-3.5 py-2.5 transition focus-within:border-slate-900/50 dark:border-surface-border dark:bg-surface-card/70 dark:focus-within:border-white/50">
            <Search size={15} className="shrink-0 text-slate-400" />
            <input
              value={courseSearch}
              onChange={(e) => setCourseSearch(e.target.value)}
              placeholder="Search courses, skills, or topics (e.g., System Design, Graphs, Tries, Sorting)..."
              className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
            />
            {courseSearch && (
              <button
                type="button"
                onClick={() => setCourseSearch('')}
                aria-label="Clear course search"
                className="shrink-0 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-1.5">
          {TIER_FILTERS.map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setTierFilter(tier)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                tierFilter === tier
                  ? 'border-slate-900 bg-accent text-accent-fg dark:border-white'
                  : 'border-slate-200 bg-white/50 text-slate-600 hover:border-slate-400 hover:text-slate-900 dark:border-surface-border dark:bg-white/[0.02] dark:text-slate-400 dark:hover:border-white/30 dark:hover:text-white'
              }`}
            >
              {tier}
            </button>
          ))}
        </div>
      </div>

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
      {filteredCourses.length === 0 ? (
        <div className="card mb-8 p-10 text-center">
          <p className="text-sm text-slate-400">
            No courses match &ldquo;{courseSearch || tierFilter}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setCourseSearch('')
              setTierFilter('All')
            }}
            className="btn-secondary mt-3 text-xs"
          >
            Show All {CERTIFICATION_COURSES.length} Courses
          </button>
        </div>
      ) : (
        <Reveal stagger={0.04} className="mb-8 grid auto-rows-fr gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => {
            const done = (certProgress[course.id] || []).length
            const pct = Math.round((done / course.modules.length) * 100)
            const cert = earnedCerts[course.id]
            const enrolled = enrolledIds.includes(course.id)
            const isSelected = course.id === activeCourse.id

            return (
              <motion.div
                key={course.id}
                variants={revealItem}
                onClick={() => setSelectedId(course.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setSelectedId(course.id)}
                className={`card flex h-full cursor-pointer flex-col justify-between p-5 text-left transition ${
                  isSelected ? 'border-signal/60 ring-1 ring-signal/30' : 'card-hover'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-slate-400">
                      {course.code} · {course.tier}
                    </span>
                    {cert ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-signal/40 bg-signal/10 px-2.5 py-0.5 text-[11px] font-semibold text-signal">
                        <ShieldCheck size={12} /> Certified
                      </span>
                    ) : enrolled ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-signal/30 bg-signal/10 px-2.5 py-0.5 text-[11px] font-semibold text-signal">
                        Enrolled · {pct}%
                      </span>
                    ) : (
                      <span className="rounded-full border border-slate-200 px-2.5 py-0.5 text-[11px] font-medium text-slate-500 dark:border-surface-border dark:text-slate-400">
                        {course.estimatedHours} hrs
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
                  <div className="mt-2.5 flex items-center justify-between text-[11px]">
                    <span className="font-medium text-slate-400">{course.duration}</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {isSelected ? 'Selected' : 'View Syllabus →'}
                    </span>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </Reveal>
      )}

      {/* Selected Course Syllabus & Exam */}
      <div className="card p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-6 lg:flex-row lg:items-start dark:border-surface-border">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-signal/30 bg-signal/10 px-2.5 py-0.5 text-xs font-semibold text-signal">
                {activeCourse.level}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                <Clock size={12} /> {activeCourse.duration}
              </span>
              <span className="text-xs text-slate-400">· Pass ≥ {activeCourse.passingScore}%</span>
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
              {activeCourse.title}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              <strong className="text-slate-700 dark:text-slate-200">Prerequisites:</strong> {activeCourse.prerequisites}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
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
            {!earnedCerts[activeCourse.id] && (
              <button
                type="button"
                onClick={() => handleToggleEnroll(activeCourse.id)}
                className={isEnrolled ? 'btn-secondary text-xs text-signal' : 'btn-secondary text-xs'}
              >
                {isEnrolled ? <Check size={14} className="text-signal" /> : <UserCheck size={14} />}
                {isEnrolled ? 'Enrolled' : 'Choose This Course'}
              </button>
            )}
            {earnedCerts[activeCourse.id] && (
              <>
                <button
                  type="button"
                  onClick={() => openCertificateModal(earnedCerts[activeCourse.id])}
                  className="btn-secondary text-xs"
                >
                  <Award size={14} className="text-signal" /> View / Download Certificate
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

        {/* Learning Outcomes */}
        {activeCourse.outcomes?.length > 0 && (
          <div className="mt-6 rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 dark:border-surface-border dark:bg-white/[0.02]">
            <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Target size={13} className="text-signal" /> What You&apos;ll Master
            </p>
            <div className="grid gap-2 sm:grid-cols-3">
              {activeCourse.outcomes.map((outcome) => (
                <div key={outcome} className="flex items-start gap-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  <Check size={13} className="mt-0.5 shrink-0 text-signal" />
                  <span>{outcome}</span>
                </div>
              ))}
            </div>
          </div>
        )}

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
                  className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 transition hover:border-slate-300 dark:border-surface-border dark:bg-white/[0.02] dark:hover:border-white/20"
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
                      {mod.focus && (
                        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                          {mod.focus}
                        </p>
                      )}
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
                            onClick={() => printCertificatePdf(examResult.cert)}
                            className="btn-secondary text-xs"
                          >
                            <Printer size={14} /> Save PDF
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const c = examResult.cert
                              setExamCourse(null)
                              openCertificateModal(c)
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

      {/* Earned Certificate Preview & Download Modal */}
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
              className="signal-border-glow relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-surface-border bg-surface p-6 text-center text-white shadow-2xl sm:p-8"
            >
              <div className="dot-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(75%_65%_at_50%_20%,black,transparent)]" />
              <div
                aria-hidden="true"
                className="orbit-ring pointer-events-none absolute left-1/2 top-4 h-[260px] w-[260px] -translate-x-1/2 opacity-50"
              >
                <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-signal shadow-signal" />
              </div>

              <div className="relative rounded-xl border border-signal/30 bg-surface-card/80 px-5 py-6 backdrop-blur-md sm:px-8 sm:py-7">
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
                  Score: {previewCert.score}% · Rank: {previewCert.rank} · {previewCert.estimatedHours || 6} hrs
                </span>

                {previewCert.skills?.length > 0 && (
                  <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                    {previewCert.skills.slice(0, 6).map((s) => (
                      <span
                        key={s}
                        className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-medium text-slate-300"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}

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

                {/* Recipient Name Editor for CV / LinkedIn */}
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
                  <input
                    value={editingCertName}
                    onChange={(e) => setEditingCertName(e.target.value)}
                    placeholder="Full name on certificate"
                    className="w-48 bg-transparent text-xs text-white outline-none placeholder:text-slate-500 sm:w-56"
                  />
                  <button
                    type="button"
                    onClick={handleSaveCertName}
                    className="rounded-lg border border-signal/40 bg-signal/15 px-2.5 py-1 text-[11px] font-semibold text-signal transition hover:bg-signal/25"
                  >
                    Update Name
                  </button>
                </div>

                <div className="mt-5 flex flex-wrap justify-center gap-2.5">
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
                    <Download size={14} /> Download PNG (1600×1040)
                  </button>
                  <button
                    type="button"
                    onClick={() => printCertificatePdf(previewCert)}
                    className="btn-secondary text-xs"
                  >
                    <Printer size={14} /> Save / Print PDF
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
