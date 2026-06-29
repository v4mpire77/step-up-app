import { useCallback, useEffect, useState } from 'react'
import { getTodaySteps, getStepsForRange } from '@/lib/health'
import { supabase } from '@/lib/supabase'

export function useStepSync(userId: string | null) {
  const [todaySteps, setTodaySteps] = useState(0)
  const [syncing, setSyncing] = useState(false)

  const syncSteps = useCallback(async () => {
    if (!userId) return
    setSyncing(true)

    try {
      const steps = await getTodaySteps()
      setTodaySteps(steps)

      const today = new Date().toISOString().split('T')[0]

      await supabase
        .from('step_records')
        .upsert(
          { user_id: userId, date: today, steps },
          { onConflict: 'user_id,date' }
        )
    } catch (e) {
      console.error('Step sync failed', e)
    } finally {
      setSyncing(false)
    }
  }, [userId])

  useEffect(() => {
    syncSteps()
    const interval = setInterval(syncSteps, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [syncSteps])

  return { todaySteps, syncing, syncSteps }
}

export function useWeeklySteps(userId: string | null) {
  const [weeklyData, setWeeklyData] = useState<{ date: string; steps: number }[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!userId) return
    setLoading(true)

    const end = new Date()
    const start = new Date()
    start.setDate(start.getDate() - 6)
    start.setHours(0, 0, 0, 0)

    getStepsForRange(start, end)
      .then(setWeeklyData)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [userId])

  return { weeklyData, loading }
}
