import { useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { dateRange } from '@/lib/health'

export type LeaderboardEntry = {
  userId: string
  displayName: string
  avatarUrl: string | null
  steps: number
  rank: number
  isMe: boolean
  hidden: boolean
}

type Period = 'daily' | 'weekly' | 'monthly'

export function useLeaderboard(groupId: string | null, period: Period, currentUserId: string | null) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchLeaderboard = useCallback(async () => {
    if (!groupId || !currentUserId) return

    setLoading(true)
    setError(null)

    try {
      const { start, end } = dateRange(period)
      const startStr = start.toISOString().split('T')[0]
      const endStr = end.toISOString().split('T')[0]

      const { data: members, error: membersError } = await supabase
        .from('group_members')
        .select('user_id, hidden, profiles(id, display_name, avatar_url)')
        .eq('group_id', groupId)

      if (membersError) throw membersError

      const visibleMembers = members?.filter(m => !m.hidden || m.user_id === currentUserId) ?? []
      const userIds = visibleMembers.map(m => m.user_id)

      const { data: stepData, error: stepsError } = await supabase
        .from('step_records')
        .select('user_id, steps')
        .in('user_id', userIds)
        .gte('date', startStr)
        .lte('date', endStr)

      if (stepsError) throw stepsError

      const stepsByUser: Record<string, number> = {}
      for (const s of stepData ?? []) {
        stepsByUser[s.user_id] = (stepsByUser[s.user_id] ?? 0) + s.steps
      }

      const ranked = visibleMembers
        .map(m => {
          const profile = Array.isArray(m.profiles) ? m.profiles[0] : m.profiles
          return {
            userId: m.user_id,
            displayName: profile?.display_name ?? 'Unknown',
            avatarUrl: profile?.avatar_url ?? null,
            steps: stepsByUser[m.user_id] ?? 0,
            rank: 0,
            isMe: m.user_id === currentUserId,
            hidden: m.hidden,
          }
        })
        .sort((a, b) => b.steps - a.steps)
        .map((entry, i) => ({ ...entry, rank: i + 1 }))

      setEntries(ranked)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load leaderboard')
    } finally {
      setLoading(false)
    }
  }, [groupId, period, currentUserId])

  useEffect(() => {
    fetchLeaderboard()
  }, [fetchLeaderboard])

  useEffect(() => {
    if (!groupId) return

    const channel = supabase
      .channel(`leaderboard:${groupId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'step_records' }, () => {
        fetchLeaderboard()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'group_members', filter: `group_id=eq.${groupId}` }, () => {
        fetchLeaderboard()
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [groupId, fetchLeaderboard])

  return { entries, loading, error, refresh: fetchLeaderboard }
}
