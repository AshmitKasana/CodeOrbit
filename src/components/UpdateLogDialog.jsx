import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, BookOpen, Layers, MessageCircleQuestion, ServerCog, Sparkles, X } from 'lucide-react'
import OrbitMark from './OrbitMark'
import { slugify } from '../utils/helpers'

export const LATEST_UPDATE_ID = 'v2.5-dec-2026'
const STORAGE_KEY = 'code-orbit:seen-update'

const UPDATES = [
  {
    icon: BookOpen,
    tag: 'New Guides',
    title: 'Consistent Hashing, Rate Limiting & Skip Lists',
    description:
      '3 full interactive lessons with analogies, runnable Python & JavaScript templates, common pitfalls, and Easy/Medium/Hard practice problems.',
    links: [
      { label: 'Consistent Hashing', to: `/learn/${slugify('Consistent Hashing')}`, query: 'Consistent Hashing' },
      { label: 'Rate Limiting', to: `/learn/${slugify('Rate Limiting')}`, query: 'Rate Limiting' },
      { label: 'Skip List', to: `/learn/${slugify('Skip List')}`, query: 'Skip List' },
    ],
  },
  {
    icon: MessageCircleQuestion,
    tag: 'Interview Bank',
    title: 'New System Design & Concurrency Category',
    description:
      '6 new company-tagged questions covering Consistent Hashing, Token Bucket vs. Sliding Window, LRU/LFU, B+ Trees vs. LSM-Trees, Idempotency Keys, and Deadlock Prevention.',
    links: [{ label: 'Open Interview Bank', to: '/interview' }],
  },
  {
    icon: Layers,
    tag: 'Certifications & Rewards',
    title: 'Certification Courses, Exams & Level-Up Badges',
    description:
      'Complete 3 structured certification tracks (DSA Foundations, Trees/Graphs/DP, and System Design), pass 80%+ graded exams to download PNG certificates, and claim Level 1–5 rank rewards on your Dashboard.',
    links: [{ label: 'Explore Certifications', to: '/certifications' }],
  },
]

function hasSeenLatest() {
  if (typeof window === 'undefined') return true
  try {
    return localStorage.getItem(STORAGE_KEY) === LATEST_UPDATE_ID
  } catch {
    return true
  }
}

function markSeenLatest() {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, LATEST_UPDATE_ID)
  } catch {
    // ignore storage errors
  }
}

export function openUpdateLogDialog() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('code-orbit:open-updates'))
  }
}

export default function UpdateLogDialog() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!hasSeenLatest()) {
      const timer = setTimeout(() => setOpen(true), 450)
      return () => clearTimeout(timer)
    }
  }, [])

  useEffect(() => {
    function onOpenEvent() {
      setOpen(true)
    }
    window.addEventListener('code-orbit:open-updates', onOpenEvent)
    return () => window.removeEventListener('code-orbit:open-updates', onOpenEvent)
  }, [])

  useEffect(() => {
    if (!open) return
    function onKeyDown(e) {
      if (e.key === 'Escape') handleClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  function handleClose() {
    markSeenLatest()
    setOpen(false)
  }

  function handleNavigate(link) {
    markSeenLatest()
    setOpen(false)
    navigate(link.to, link.query ? { state: { rawQuery: link.query } } : undefined)
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="update-log-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={handleClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-surface glass-highlight relative w-full max-w-lg overflow-hidden rounded-2xl bg-white/95 shadow-2xl dark:bg-[#111113]/95"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 px-6 py-5 dark:border-surface-border">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-signal/30 bg-signal/10 text-signal">
                  <OrbitMark size={19} spin />
                </span>
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-signal/30 bg-signal/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-signal">
                    <Sparkles size={10} /> Release v2.5
                  </span>
                  <h2 id="update-log-title" className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
                    What&apos;s New in Code Orbit
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close update log"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            {/* Changelog entries */}
            <div className="max-h-[60vh] space-y-3.5 overflow-y-auto px-6 py-5">
              {/* Backend In-Progress Banner */}
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 dark:border-amber-400/25 dark:bg-amber-400/[0.07]">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/15 text-amber-600 dark:text-amber-300">
                    <ServerCog size={15} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                      Work In Progress · Backend
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      Backend work is currently in progress (cloud sync, server-side persistence, and API upgrades). Every guide, practice problem, roadmap tracker, and interview question works smoothly on this browser in the meantime.
                    </p>
                  </div>
                </div>
              </div>

              {UPDATES.map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-surface-border dark:bg-white/[0.025]"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 dark:border-surface-border dark:bg-white/[0.04] dark:text-slate-300">
                      <item.icon size={15} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-signal">{item.tag}</p>
                      <h3 className="mt-0.5 font-display text-sm font-semibold text-slate-900 dark:text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        {item.description}
                      </p>
                      {item.links?.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {item.links.map((link) => (
                            <button
                              key={link.label}
                              type="button"
                              onClick={() => handleNavigate(link)}
                              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-slate-900 hover:text-slate-950 dark:border-surface-border dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-white/40 dark:hover:text-white"
                            >
                              {link.label} <ArrowRight size={11} />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between gap-3 border-t border-slate-200/80 px-6 py-4 dark:border-surface-border">
              <p className="text-xs text-slate-400">You can reopen this log anytime from your Dashboard.</p>
              <button type="button" onClick={handleClose} className="btn-primary shrink-0 px-4 py-2 text-xs">
                Got it
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
