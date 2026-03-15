import React, { createContext, useCallback, useContext, useState, useEffect, ReactNode } from 'react'
import { Status } from '../types'

interface StatusContextValue {
  statuses: Status[]
  setStatuses: (statuses: Status[]) => void
  saveStatuses: (next: Status[]) => Promise<void>
  getStatusById: (id: string) => Status | undefined
}

const StatusContext = createContext<StatusContextValue | null>(null)

const STORAGE_KEY = 'statuses'

export function StatusProvider({ children }: { children: ReactNode }) {
  const [statuses, setStatusesState] = useState<Status[]>([])

  const loadStatuses = useCallback(async () => {
    try {
      const res = await fetch('/api/statuses')
      const data = await res.json()
      if (Array.isArray(data)) {
        setStatusesState(data)
        return
      }
    } catch (e) {
      console.error('Failed to load statuses', e)
    }
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) setStatusesState(parsed)
      } catch (_) {}
    } else {
      setStatusesState([
        { id: 'status-1', name: '未着手', color: '#94a3b8', order: 0 },
        { id: 'status-2', name: '進行中', color: '#3b82f6', order: 1 },
        { id: 'status-3', name: '完了', color: '#22c55e', order: 2 },
      ])
    }
  }, [])

  useEffect(() => {
    loadStatuses()
  }, [loadStatuses])

  const saveStatuses = useCallback(async (next: Status[]) => {
    setStatusesState(next)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    try {
      await fetch('/api/statuses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ statuses: next }),
      })
    } catch (e) {
      console.error('Failed to save statuses', e)
    }
  }, [])

  const setStatuses = useCallback((next: Status[]) => {
    setStatusesState(next)
  }, [])

  const getStatusById = useCallback(
    (id: string) => statuses.find((s) => s.id === id),
    [statuses]
  )

  return (
    <StatusContext.Provider
      value={{ statuses, setStatuses, saveStatuses, getStatusById }}
    >
      {children}
    </StatusContext.Provider>
  )
}

export function useStatuses() {
  const ctx = useContext(StatusContext)
  if (!ctx) throw new Error('useStatuses must be used within StatusProvider')
  return ctx
}
