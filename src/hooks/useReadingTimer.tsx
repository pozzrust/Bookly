import { createContext, useContext, useEffect, useRef, useState, ReactNode } from 'react'

interface TimerState {
  bookId: string | null
  startedAt: number | null   // epoch ms when timer last started/resumed
  accumulatedMs: number      // ms elapsed before current run (accumulated pauses)
  isPaused: boolean
}

const DEFAULT: TimerState = { bookId: null, startedAt: null, accumulatedMs: 0, isPaused: false }
const STORAGE_KEY = 'bookly_timer_v2'

function load(): TimerState {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') ?? DEFAULT }
  catch { return DEFAULT }
}

function save(s: TimerState) { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)) }
function clear() { localStorage.removeItem(STORAGE_KEY) }

function elapsed(s: TimerState): number {
  if (!s.bookId) return 0
  if (s.isPaused || !s.startedAt) return Math.round(s.accumulatedMs / 1000)
  return Math.round((s.accumulatedMs + Date.now() - s.startedAt) / 1000)
}

interface TimerCtx {
  activeBookId: string | null
  isPaused: boolean
  elapsedSeconds: number
  start: (bookId: string) => void
  pause: () => void
  resume: () => void
  stop: () => number   // returns total elapsed seconds
}

const Ctx = createContext<TimerCtx | null>(null)

export function TimerProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<TimerState>(load)
  const [elapsedSeconds, setElapsedSeconds] = useState(() => elapsed(load()))
  const stateRef = useRef(state)
  stateRef.current = state

  // Tick interval — only when actively running
  useEffect(() => {
    if (!state.bookId || state.isPaused) {
      setElapsedSeconds(elapsed(state))
      return
    }
    const id = setInterval(() => setElapsedSeconds(elapsed(stateRef.current)), 1000)
    return () => clearInterval(id)
  }, [state.bookId, state.isPaused])

  const start = (bookId: string) => {
    const s: TimerState = { bookId, startedAt: Date.now(), accumulatedMs: 0, isPaused: false }
    setState(s); setElapsedSeconds(0); save(s)
  }

  const pause = () => {
    if (!state.startedAt || state.isPaused) return
    const s: TimerState = {
      ...state,
      accumulatedMs: state.accumulatedMs + Date.now() - state.startedAt,
      startedAt: null,
      isPaused: true,
    }
    setState(s); setElapsedSeconds(elapsed(s)); save(s)
  }

  const resume = () => {
    if (!state.isPaused) return
    const s: TimerState = { ...state, startedAt: Date.now(), isPaused: false }
    setState(s); save(s)
  }

  const stop = (): number => {
    const secs = elapsed(state)
    setState(DEFAULT); setElapsedSeconds(0); clear()
    return secs
  }

  return (
    <Ctx.Provider value={{ activeBookId: state.bookId, isPaused: state.isPaused, elapsedSeconds, start, pause, resume, stop }}>
      {children}
    </Ctx.Provider>
  )
}

export function useReadingTimer(): TimerCtx {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useReadingTimer must be used inside TimerProvider')
  return ctx
}
