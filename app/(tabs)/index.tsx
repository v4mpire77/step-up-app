import React, { useEffect, useState } from 'react'
import {
  FlatList,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { BlurView } from 'expo-blur'
import { useRouter } from 'expo-router'
import { useAuth } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { useLeaderboard, LeaderboardEntry } from '@/hooks/useLeaderboard'
import { useStepSync } from '@/hooks/useSteps'
import { LeaderboardCard } from '@/components/LeaderboardCard'
import { NudgeModal } from '@/components/NudgeModal'
import { GlassCard } from '@/components/GlassCard'
import { StepProgressBar } from '@/components/StepProgressBar'
import { Colors, Spacing, Typography, Radius } from '@/constants/theme'
import { periodLabel } from '@/lib/health'

type Period = 'daily' | 'weekly' | 'monthly'

const PERIODS: Period[] = ['daily', 'weekly', 'monthly']

export default function LeaderboardScreen() {
  const { user } = useAuth()
  const router = useRouter()
  const [period, setPeriod] = useState<Period>('daily')
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null)
  const [activeGroupName, setActiveGroupName] = useState<string>('')
  const [nudgeTarget, setNudgeTarget] = useState<LeaderboardEntry | null>(null)

  const { todaySteps, syncSteps } = useStepSync(user?.id ?? null)
  const { entries, loading, refresh } = useLeaderboard(activeGroupId, period, user?.id ?? null)

  useEffect(() => {
    if (!user) return
    supabase
      .from('group_members')
      .select('group_id, groups(id, name)')
      .eq('user_id', user.id)
      .limit(1)
      .single()
      .then(({ data }) => {
        if (data) {
          const g = Array.isArray(data.groups) ? data.groups[0] : data.groups
          setActiveGroupId(g?.id ?? null)
          setActiveGroupName(g?.name ?? '')
        }
      })
  }, [user])

  const handleNudge = (entry: LeaderboardEntry) => setNudgeTarget(entry)

  const myEntry = entries.find(e => e.isMe)

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Step Up</Text>
          {activeGroupName ? (
            <Text style={styles.headerSub}>{activeGroupName}</Text>
          ) : (
            <TouchableOpacity onPress={() => router.push('/group/join')}>
              <Text style={styles.joinPrompt}>Join a group to see your leaderboard →</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {myEntry && (
        <View style={styles.myStatsContainer}>
          <GlassCard style={styles.myStats}>
            <View style={styles.myStatsRow}>
              <View>
                <Text style={styles.myStepsNumber}>{todaySteps.toLocaleString()}</Text>
                <Text style={styles.myStepsLabel}>your steps today</Text>
              </View>
              <View style={styles.myRankBadge}>
                <Text style={styles.myRankText}>#{myEntry.rank}</Text>
              </View>
            </View>
            <StepProgressBar steps={todaySteps} goal={10000} height={8} />
            <Text style={styles.goalLabel}>{Math.round((todaySteps / 10000) * 100)}% of daily goal</Text>
          </GlassCard>
        </View>
      )}

      <View style={styles.periodToggle}>
        {PERIODS.map(p => (
          <TouchableOpacity
            key={p}
            style={[styles.periodBtn, period === p && styles.periodBtnActive]}
            onPress={() => setPeriod(p)}
          >
            {period === p && (
              <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
            )}
            <Text style={[styles.periodLabel, period === p && styles.periodLabelActive]}>
              {periodLabel(p)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={entries}
        keyExtractor={e => e.userId}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={() => { refresh(); syncSteps() }}
            tintColor={Colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🏆</Text>
            <Text style={styles.emptyTitle}>No data yet</Text>
            <Text style={styles.emptyBody}>
              {activeGroupId
                ? 'Walk around and sync your steps to appear here!'
                : 'Join a group to start competing.'}
            </Text>
            {!activeGroupId && (
              <TouchableOpacity style={styles.ctaButton} onPress={() => router.push('/group/join')}>
                <Text style={styles.ctaText}>Join a Group</Text>
              </TouchableOpacity>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <LeaderboardCard
            entry={item}
            period={period}
            onNudge={() => handleNudge(item)}
          />
        )}
      />

      {nudgeTarget && activeGroupId && user && (
        <NudgeModal
          visible={!!nudgeTarget}
          target={nudgeTarget}
          groupId={activeGroupId}
          fromUserId={user.id}
          onClose={() => setNudgeTarget(null)}
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  headerTitle: {
    ...Typography.title,
    color: Colors.text,
  },
  headerSub: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  joinPrompt: {
    ...Typography.caption,
    color: Colors.primaryLight,
    marginTop: 4,
  },
  myStatsContainer: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  myStats: {
    gap: Spacing.sm,
  },
  myStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  myStepsNumber: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.text,
    letterSpacing: -0.5,
  },
  myStepsLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  myRankBadge: {
    backgroundColor: Colors.primaryGlow,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: `${Colors.primary}50`,
  },
  myRankText: {
    ...Typography.heading,
    color: Colors.primaryLight,
  },
  goalLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  periodToggle: {
    flexDirection: 'row',
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: 4,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  periodBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: Radius.sm,
    alignItems: 'center',
    overflow: 'hidden',
  },
  periodBtnActive: {
    backgroundColor: Colors.primaryGlow,
    borderWidth: 1,
    borderColor: `${Colors.primary}50`,
  },
  periodLabel: {
    ...Typography.label,
    color: Colors.textSecondary,
  },
  periodLabelActive: {
    color: Colors.primaryLight,
  },
  list: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  empty: {
    alignItems: 'center',
    paddingTop: Spacing.xxl,
    gap: Spacing.sm,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: Spacing.sm,
  },
  emptyTitle: {
    ...Typography.heading,
    color: Colors.text,
  },
  emptyBody: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    maxWidth: 260,
  },
  ctaButton: {
    marginTop: Spacing.md,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm + 4,
    borderRadius: Radius.md,
  },
  ctaText: {
    ...Typography.body,
    color: Colors.text,
    fontWeight: '700',
  },
})
