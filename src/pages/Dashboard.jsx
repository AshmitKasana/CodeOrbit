import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  Code2,
  Compass,
  Eye,
  Flame,
  Gift,
  GraduationCap,
  History,
  Lock,
  MessageCircleQuestion,
  Route,
  Settings,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  X,
  Zap,
} from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { useAuth } from '../hooks/useAuth'
import { getBookmarks, getHistory, getRoadmapProgress, scopedKey, slugify } from '../utils/helpers'
import {
  claimLevelReward,
  computeStats,
  currentRankForLevel,
  evaluateBadges,
  evaluateLevelRewards,
  getActivity,
  getClaimedRewards,
  getSeenLevel,
  recentDays,
  recordActivity,
  setSeenLevel,
} from '../lib/progress'
import { getReviewed, QUESTIONS, setReviewed as saveQuestionReviewed } from '../lib/questionBank'
import { CERTIFICATION_COURSES, getCertProgress, getEarnedCertificates } from '../data/certifications'
import { ROADMAP, TOPIC_CATALOG } from '../utils/constants'
import SearchBar from '../components/SearchBar'
import Reveal, { revealItem } from '../components/Reveal'
import { openUpdateLogDialog } from '../components/UpdateLogDialog'

const SOLVED_KEY = 'dsa-ai:solved-practice'
const DAILY_GOAL = 3

function loadSolvedCount(userId) {
  try {
    const raw = localStorage.getItem(scopedKey(SOLVED_KEY, userId))
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.length : 0
  } catch {
    return 0
  }
}

const FEATURED_NEW_TOPICS = ['Consistent Hashing', 'Rate Limiting', 'Skip List']

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [savedTab, setSavedTab] = useState('bookmarks')
  const [reviewedIds, setReviewedIds] = useState(() => getReviewed(user?.id))
  const [claimedRewards, setClaimedRewards] = useState(() => getClaimedRewards(user?.id))
  const [activityTick, setActivityTick] = useState(0)
  const [dailyRevealed, setDailyRevealed] = useState(false)
  const [levelUpBanner, setLevelUpBanner] = useState(null)

  const displayName =
    user?.user_metadata?.name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.user_name ||
    user?.user_metadata?.preferred_username ||
    user?.email?.split('@')[0] ||
    'Learner'

  const history = useMemo(() => getHistory(user?.id), [user?.id])
  const bookmarks = useMemo(() => getBookmarks(user?.id), [user?.id])
  const progress = useMemo(() => getRoadmapProgress(user?.id), [user?.id])
  const solvedCount = useMemo(() => loadSolvedCount(user?.id), [user?.id])
  const reviewedCount = reviewedIds.length

  const certProgress = useMemo(() => getCertProgress(user?.id), [user?.id])
  const earnedCerts = useMemo(() => getEarnedCertificates(user?.id), [user?.id])
  const earnedCertCount = Object.keys(earnedCerts).length

  const activity = useMemo(() => getActivity(user?.id), [user?.id, activityTick])
  const stats = useMemo(() => computeStats(activity, progress), [activity, progress])
  const badges = useMemo(() => evaluateBadges(stats, ROADMAP.length), [stats])
  const levelRewards = useMemo(() => evaluateLevelRewards(stats.level, claimedRewards), [stats.level, claimedRewards])
  const activeRank = useMemo(() => currentRankForLevel(stats.level), [stats.level])
  const week = useMemo(() => recentDays(activity, 7), [activity])
  const earnedCount = badges.filter((b) => b.earned).length
  const todayActions = week[week.length - 1]?.total || 0
  const dailyGoalPct = Math.min(100, Math.round((todayActions / DAILY_GOAL) * 100))

  // Detect level-up and show celebratory reward banner
  useEffect(() => {
    const seen = getSeenLevel(user?.id)
    if (stats.level > seen) {
      setLevelUpBanner(currentRankForLevel(stats.level))
      setSeenLevel(user?.id, stats.level)
    }
  }, [stats.level, user?.id])

  const completed = ROADMAP.filter((step) => progress[step.id] === 'Completed')
  const nextRoadmapStep = ROADMAP.find((step) => progress[step.id] !== 'Completed') || ROADMAP[0]
  const progressPct = Math.round((completed.length / ROADMAP.length) * 100)
  const continueLearning = history[0]

  const dailyQuestion = useMemo(() => {
    const dayIndex = Math.floor(Date.now() / 86_400_000) % QUESTIONS.length
    return QUESTIONS[dayIndex] || QUESTIONS[0]
  }, [])
  const dailyDone = reviewedIds.includes(dailyQuestion?.id)

  const recommended = useMemo(() => {
    const seen = new Set([...bookmarks.map((b) => b.slug), ...history.map((h) => h.slug)])
    const catalogTopics = Object.values(TOPIC_CATALOG).flat()
    const prioritized = [...FEATURED_NEW_TOPICS, ...catalogTopics]
    const unique = []
    for (const t of prioritized) {
      const s = slugify(t)
      if (!seen.has(s) && !unique.includes(t)) unique.push(t)
      if (unique.length >= 6) break
    }
    return unique
  }, [bookmarks, history])

  function open(topic, slug) {
    navigate(`/learn/${slug || slugify(topic)}`, { state: { rawQuery: topic } })
  }

  function handleMarkDailyReviewed() {
    if (!dailyQuestion || dailyDone) return
    const next = saveQuestionReviewed(dailyQuestion.id, true, user?.id)
    setReviewedIds(next)
    recordActivity(user?.id, 'question')
    setActivityTick((t) => t + 1)
  }

  function handleClaimReward(level) {
    setClaimedRewards(claimLevelReward(user?.id, level))
  }

  const savedItems = savedTab === 'bookmarks' ? bookmarks : history

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Level-Up Celebration Banner */}
      <AnimatePresence>
        {levelUpBanner && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-6 flex items-center justify-between gap-4 rounded-2xl border border-signal/40 bg-signal/10 px-5 py-4"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-signal/40 bg-signal/15 text-signal">
                <Trophy size={18} />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-signal">
                  Level Up! · Level {levelUpBanner.level} Unlocked
                </p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  You reached {levelUpBanner.rank} and earned the {levelUpBanner.badge}!
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLevelUpBanner(null)}
              aria-label="Dismiss level up notice"
              className="rounded-lg p-1 text-slate-400 hover:text-slate-900 dark:hover:text-white"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header & Quick Search */}
      <Reveal className="mb-8 text-center">
        <div className="mb-2 inline-flex flex-wrap items-center justify-center gap-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">Dashboard</p>
          <span className="text-slate-300 dark:text-slate-700">·</span>
          <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:border-surface-border dark:text-slate-300">
            <Trophy size={11} className="text-signal" /> {activeRank.rank}
          </span>
          <button
            type="button"
            onClick={openUpdateLogDialog}
            className="inline-flex items-center gap-1 rounded-full border border-signal/30 bg-signal/10 px-2.5 py-0.5 text-[11px] font-semibold text-signal transition hover:bg-signal/15"
          >
            <Sparkles size={11} /> What&apos;s New
          </button>
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          Welcome back, {displayName}.
        </h1>
        <p className="mx-auto mt-2.5 max-w-xl text-sm text-slate-500 dark:text-slate-400">
          Level up to unlock rank badges, complete certification tracks, and drill today&apos;s interview question.
        </p>

        <div className="mx-auto mt-6 max-w-xl">
          <SearchBar
            size="sm"
            onSubmit={(q) => open(q)}
            placeholder="Jump straight to any topic (e.g., Consistent Hashing, Dynamic Programming, Tries)..."
          />
        </div>
      </Reveal>

      {/* Quick Action Bar */}
      <Reveal stagger={0.04} className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { to: '/certifications', icon: GraduationCap, label: 'Certifications', sub: `${earnedCertCount}/${CERTIFICATION_COURSES.length} earned` },
          { to: '/practice', icon: Code2, label: 'Practice Bank', sub: `${solvedCount} problems solved` },
          { to: '/interview', icon: MessageCircleQuestion, label: 'Interview Prep', sub: `${reviewedCount}/${QUESTIONS.length} reviewed` },
          { to: '/roadmap', icon: Route, label: 'DSA Roadmap', sub: `${completed.length}/${ROADMAP.length} completed` },
        ].map((item) => (
          <motion.div key={item.to} variants={revealItem}>
            <Link
              to={item.to}
              className="card card-hover group flex h-full items-center gap-3 p-4 transition"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 text-slate-600 transition group-hover:border-signal/40 group-hover:text-signal dark:border-surface-border dark:bg-white/[0.03] dark:text-slate-300">
                <item.icon size={16} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{item.label}</p>
                <p className="truncate text-xs text-slate-400">{item.sub}</p>
              </div>
            </Link>
          </motion.div>
        ))}
      </Reveal>

      {/* Main Bento Grid */}
      <Reveal stagger={0.06} className="grid auto-rows-fr gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Your Orbit Hero Card */}
        <motion.div variants={revealItem} className="card p-6 md:col-span-2 lg:col-span-3">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-slate-400">
              <Flame size={15} className="text-signal" /> Your Orbit
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 size={13} className="text-signal" /> {solvedCount} solved
              </span>
              <span className="inline-flex items-center gap-1">
                <Target size={13} className="text-signal" /> {reviewedCount} Q&amp;As reviewed
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:border-surface-border dark:text-slate-300">
                Daily goal: {Math.min(todayActions, DAILY_GOAL)}/{DAILY_GOAL} ({dailyGoalPct}%)
              </span>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div>
              <p className="font-display text-4xl font-bold text-slate-900 dark:text-white">
                {stats.currentStreak}
                <span className="ml-1.5 text-base font-medium text-slate-400">day streak</span>
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Longest: {stats.longestStreak} {stats.longestStreak === 1 ? 'day' : 'days'} · {stats.activeDays} active{' '}
                {stats.activeDays === 1 ? 'day' : 'days'}
              </p>
              <div className="mt-4 flex gap-1.5" aria-label="Activity in the last 7 days">
                {week.map((d) => (
                  <div
                    key={d.day}
                    className="flex flex-col items-center gap-1"
                    title={`${d.day}: ${d.total} ${d.total === 1 ? 'action' : 'actions'}`}
                  >
                    <span
                      className={`h-7 w-7 rounded-lg border transition ${
                        d.active ? 'border-signal bg-signal/80' : 'border-slate-200 dark:border-surface-border'
                      }`}
                    />
                    <span className="text-[10px] text-slate-400">
                      {['S', 'M', 'T', 'W', 'T', 'F', 'S'][new Date(`${d.day}T12:00:00Z`).getUTCDay()]}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                Level {stats.level} <span className="text-slate-400">· {stats.xp} XP · {activeRank.rank}</span>
              </p>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-white/5">
                <div
                  className="h-full rounded-full bg-signal transition-all"
                  style={{ width: `${(stats.xpIntoLevel / stats.xpForNext) * 100}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs text-slate-400">
                {stats.xpForNext - stats.xpIntoLevel} XP to level {stats.level + 1}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-slate-400">
                Earn XP by opening lessons (+10), reviewing interview questions (+3), and completing roadmap steps or exams (+25).
              </p>
            </div>

            <div>
              <p className="mb-2 flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                <Award size={14} /> Badges <span className="text-slate-400">· {earnedCount}/{badges.length}</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {badges.map((b) => (
                  <span
                    key={b.id}
                    title={b.description}
                    className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium ${
                      b.earned
                        ? 'border-signal/40 bg-signal/10 text-signal'
                        : 'border-slate-200 text-slate-400 dark:border-surface-border'
                    }`}
                  >
                    {!b.earned && <Lock size={10} />}
                    {b.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Level-Up Rewards & Rank Badges Card */}
        <motion.div variants={revealItem} className="card p-6 md:col-span-2 lg:col-span-3">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-slate-400">
              <Gift size={15} className="text-signal" /> Level-Up Badges &amp; Rewards
            </div>
            <span className="text-xs text-slate-400">
              Reach each level to claim your rank emblem &amp; honors
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {levelRewards.map((r) => (
              <div
                key={r.level}
                className={`flex flex-col justify-between rounded-xl border p-3.5 transition ${
                  r.unlocked
                    ? 'border-signal/40 bg-signal/[0.06]'
                    : 'border-slate-200/80 bg-slate-50/40 opacity-75 dark:border-surface-border dark:bg-white/[0.015]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono text-[11px] font-bold text-signal">LVL {r.level}</span>
                    {r.unlocked ? (
                      <Trophy size={13} className="text-signal" />
                    ) : (
                      <Lock size={12} className="text-slate-400" />
                    )}
                  </div>
                  <p className="mt-1.5 font-display text-sm font-bold text-slate-900 dark:text-white">{r.rank}</p>
                  <p className="mt-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">{r.badge}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{r.reward}</p>
                </div>
                <div className="mt-3">
                  {!r.unlocked ? (
                    <span className="inline-block font-mono text-[10px] text-slate-400">
                      Requires {r.xpRequired} XP
                    </span>
                  ) : r.claimed ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-signal/15 px-2 py-0.5 text-[11px] font-semibold text-signal">
                      <Check size={11} /> Claimed
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleClaimReward(r.level)}
                      className="btn-primary w-full py-1 text-[11px]"
                    >
                      Claim Badge
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Certification Courses Showcase Card */}
        <motion.div variants={revealItem} className="card p-6 md:col-span-2 lg:col-span-3">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-slate-400">
              <GraduationCap size={15} className="text-signal" /> Certification Courses ({earnedCertCount}/{CERTIFICATION_COURSES.length} Earned)
            </div>
            <Link
              to="/certifications"
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900 hover:underline dark:text-white"
            >
              View All Courses &amp; Exams <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid auto-rows-fr gap-4 md:grid-cols-3">
            {CERTIFICATION_COURSES.map((course) => {
              const done = (certProgress[course.id] || []).length
              const pct = Math.round((done / course.modules.length) * 100)
              const cert = earnedCerts[course.id]
              return (
                <Link
                  key={course.id}
                  to="/certifications"
                  className="group flex h-full flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 transition hover:border-signal/40 dark:border-surface-border dark:bg-white/[0.02]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-slate-400">{course.code}</span>
                      {cert ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-signal/15 px-2 py-0.5 text-[11px] font-semibold text-signal">
                          <ShieldCheck size={11} /> {cert.score}% Certified
                        </span>
                      ) : (
                        <span className="text-[11px] font-medium text-slate-400">
                          {done}/{course.modules.length} modules
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 font-display text-sm font-bold text-slate-900 group-hover:text-signal dark:text-white">
                      {course.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{course.duration}</p>
                  </div>
                  <div className="mt-4">
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-200/70 dark:bg-white/5">
                      <div className="h-full rounded-full bg-signal transition-all" style={{ width: `${cert ? 100 : pct}%` }} />
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        </motion.div>

        {/* Daily Interview Drill Card */}
        {dailyQuestion && (
          <motion.div variants={revealItem} className="card p-6 md:col-span-2 lg:col-span-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-slate-400">
                <Zap size={15} className="text-signal" /> Daily Interview Drill
                <span className="rounded-full border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:border-surface-border dark:text-slate-400">
                  {dailyQuestion.difficulty}
                </span>
              </div>
              <Link to="/interview" className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white">
                Open Question Bank →
              </Link>
            </div>

            <p className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
              {dailyQuestion.question}
            </p>

            {dailyRevealed ? (
              <div className="mt-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-sm dark:border-surface-border dark:bg-white/[0.025]">
                <p className="font-medium text-slate-900 dark:text-white">{dailyQuestion.shortAnswer}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {dailyQuestion.detailedAnswer}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleMarkDailyReviewed}
                    disabled={dailyDone}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      dailyDone
                        ? 'border border-signal/30 bg-signal/10 text-signal'
                        : 'btn-primary py-1.5 text-xs'
                    }`}
                  >
                    <Check size={13} /> {dailyDone ? 'Reviewed (+3 XP earned)' : 'Mark Reviewed (+3 XP)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDailyRevealed(false)}
                    className="btn-secondary py-1.5 text-xs"
                  >
                    Hide Answer
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => setDailyRevealed(true)} className="btn-secondary py-1.5 text-xs">
                  <Eye size={13} /> Reveal Answer
                </button>
                {dailyDone && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-signal">
                    <CheckCircle2 size={13} /> Completed today
                  </span>
                )}
              </div>
            )}
          </motion.div>
        )}

        {/* Continue & Roadmap Card */}
        <motion.div variants={revealItem} className="card flex h-full flex-col justify-between p-6">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-slate-400">
              <Compass size={15} /> Continue &amp; Roadmap
            </div>
            {continueLearning ? (
              <button
                onClick={() => open(continueLearning.query, continueLearning.slug)}
                className="group mb-4 flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 text-left transition hover:border-slate-400 dark:border-surface-border dark:hover:border-white/30"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Resume Last Lesson</p>
                  <p className="mt-0.5 truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {continueLearning.title || continueLearning.query}
                  </p>
                  {continueLearning.language && <p className="text-xs text-slate-400">{continueLearning.language}</p>}
                </div>
                <ArrowRight
                  size={15}
                  className="shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-slate-900 dark:group-hover:text-white"
                />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => open(nextRoadmapStep.topic)}
                className="group mb-4 flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 text-left transition hover:border-slate-400 dark:border-surface-border dark:hover:border-white/30"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-signal">Next Roadmap Step</p>
                  <p className="mt-0.5 truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {nextRoadmapStep.label}
                  </p>
                  <p className="text-xs text-slate-400">{nextRoadmapStep.phase}</p>
                </div>
                <ArrowRight
                  size={15}
                  className="shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-slate-900 dark:group-hover:text-white"
                />
              </button>
            )}
          </div>
          <div>
            <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/5">
              <div className="h-full bg-accent transition-all" style={{ width: `${progressPct}%` }} />
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>
                {completed.length} / {ROADMAP.length} roadmap steps ({progressPct}%)
              </span>
              <Link to="/roadmap" className="font-medium text-slate-900 hover:underline dark:text-white">
                Roadmap →
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Bookmarks & Recent Tabs Card */}
        <motion.div variants={revealItem} className="card flex h-full flex-col justify-between p-6">
          <div>
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="inline-flex rounded-lg border border-slate-200/80 bg-slate-100/60 p-0.5 text-xs dark:border-surface-border dark:bg-white/[0.03]">
                <button
                  type="button"
                  onClick={() => setSavedTab('bookmarks')}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-semibold transition ${
                    savedTab === 'bookmarks'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-white/10 dark:text-white'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <Bookmark size={12} /> Bookmarks ({bookmarks.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSavedTab('recent')}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-semibold transition ${
                    savedTab === 'recent'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-white/10 dark:text-white'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <History size={12} /> Recent ({history.length})
                </button>
              </div>
              <Link
                to="/bookmarks"
                className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                Manage
              </Link>
            </div>
            {savedItems.length === 0 ? (
              <p className="text-sm leading-relaxed text-slate-400">
                {savedTab === 'bookmarks'
                  ? 'Save topics as you study to build your personal revision list right here.'
                  : 'Topics you open will automatically appear here for quick access.'}
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {savedItems.slice(0, 6).map((item) => (
                  <button
                    key={item.slug + (item.timestamp || '')}
                    onClick={() => open(item.title || item.query, item.slug)}
                    className="chip text-xs"
                  >
                    {item.title || item.query}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs text-slate-400 dark:border-surface-border/70">
            <span>Synced locally to your account</span>
            <Link to="/settings" className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white">
              <Settings size={11} /> Settings
            </Link>
          </div>
        </motion.div>

        {/* Recommended Next Card */}
        <motion.div variants={revealItem} className="card flex h-full flex-col justify-between p-6">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-slate-400">
                <BookOpen size={15} /> Recommended Next
              </span>
              <span className="rounded-full border border-signal/30 bg-signal/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-signal">
                New
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {recommended.map((t) => (
                <button key={t} onClick={() => open(t)} className="chip text-xs">
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4 border-t border-slate-200/70 pt-3 dark:border-surface-border/70">
            <Link
              to="/topics"
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-900 hover:underline dark:text-white"
            >
              Explore full curriculum <ArrowRight size={12} />
            </Link>
          </div>
        </motion.div>
      </Reveal>
    </div>
  )
}
