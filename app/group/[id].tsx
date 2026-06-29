import React, { useState } from 'react'
import {
  Alert,
  FlatList,
  RefreshControl,
  SafeAreaView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useAuth } from '@/lib/auth'
import { useLeaderboard, LeaderboardEntry } from '@/hooks/useLeaderboard'
import { LeaderboardCard } from '@/components/LeaderboardCard'
import { NudgeModal } from '@/components/NudgeModal'
import { Colors, Radius, Spacing, Typography } from '@/constants/theme'
import { periodLabel } from '@/lib/health'
import { supabase } from '@/lib/supabase'
import { useEffect } from 'react'

type Period = 'daily' | 'weekly' | 'monthly'
const PERIODS: Period[] = ['daily', 'weekly', 'monthly']

export default function GroupLeaderboardScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { user } = useAuth()
  const router = useRouter()
  const [period, setPeriod] = useState<Period>('daily')
  const [nudgeTarget, setNudgeTarget] = useState<LeaderboardEntry | null>(null)
  const [groupName, setGroupName] = useState('')
  const [inviteCode, setInviteCode] = useState('')

  const { entries, loading, refresh } = useLeaderboard(id ?? null, period, user?.id ?? null)

  useEffect(() => {
    if (!id) return
    supabase
      .from('groups')
      .select('name, invite_code')
      .eq('id', id)
      .single()
      .then(({ data }) => {
        if (data) {
          setGroupName(data.name)
          setInviteCode(data.invite_code)
        }
      })
  }, [id])

  const handleShare = () => {
    Share.share({
      message: `Join my Step Up group "${groupName}"! Use invite code: ${inviteCode}`,
    })
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle} numberOfLines={1}>{groupName}</Text>
          {inviteCode && (
            <Text style={styles.inviteCode}>Code: {inviteCode}</Text>
          )}
        </View>
        <TouchableOpacity style={styles.shareBtn} onPress={handleShare}>
          <Text style={styles.shareIcon}>↗</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.periodToggle}>
        {PERIODS.map(p => (
          <TouchableOpacity
            key={p}
            style={[styles.periodBtn, period === p && styles.periodBtnActive]}
            onPress={() => setPeriod(p)}
          >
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
          <RefreshControl refreshing={loading} onRefresh={refresh} tintColor={Colors.primary} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🏃</Text>
            <Text style={styles.emptyTitle}>No steps recorded yet</Text>
            <Text style={styles.emptyBody}>Sync your steps to appear on this leaderboard.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <LeaderboardCard
            entry={item}
            period={period}
            onNudge={() => setNudgeTarget(item)}
          />
        )}
      />

      {nudgeTarget && id && user && (
        <NudgeModal
          visible={!!nudgeTarget}
          target={nudgeTarget}
          groupId={id}
          fromUserId={user.id}
          onClose={() => setNudgeTarget(null)}
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: { color: Colors.text, fontSize: 22 },
  headerCenter: { flex: 1 },
  headerTitle: { ...Typography.heading, color: Colors.text },
  inviteCode: { ...Typography.caption, color: Colors.textSecondary },
  shareBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareIcon: { color: Colors.text, fontSize: 18 },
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
  },
  periodBtnActive: {
    backgroundColor: Colors.primaryGlow,
    borderWidth: 1,
    borderColor: `${Colors.primary}50`,
  },
  periodLabel: { ...Typography.label, color: Colors.textSecondary },
  periodLabelActive: { color: Colors.primaryLight },
  list: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  empty: {
    alignItems: 'center',
    paddingTop: Spacing.xxl,
    gap: Spacing.sm,
  },
  emptyIcon: { fontSize: 48, marginBottom: Spacing.sm },
  emptyTitle: { ...Typography.heading, color: Colors.text },
  emptyBody: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', maxWidth: 260 },
})
