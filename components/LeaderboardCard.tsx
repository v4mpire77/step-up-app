import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { Image } from 'expo-image'
import { BlurView } from 'expo-blur'
import { StepProgressBar } from './StepProgressBar'
import { Colors, Spacing, Radius, Typography } from '@/constants/theme'
import { LeaderboardEntry } from '@/hooks/useLeaderboard'

const RANK_COLORS = [Colors.gold, Colors.silver, Colors.bronze]
const DAILY_GOAL = 10000

type Props = {
  entry: LeaderboardEntry
  onNudge?: () => void
  period: 'daily' | 'weekly' | 'monthly'
}

function getRankColor(rank: number) {
  return RANK_COLORS[rank - 1] ?? Colors.textSecondary
}

function goalForPeriod(period: 'daily' | 'weekly' | 'monthly') {
  if (period === 'daily') return DAILY_GOAL
  if (period === 'weekly') return DAILY_GOAL * 7
  return DAILY_GOAL * 30
}

export function LeaderboardCard({ entry, onNudge, period }: Props) {
  const goal = goalForPeriod(period)
  const percent = Math.min((entry.steps / goal) * 100, 100)
  const rankColor = getRankColor(entry.rank)

  return (
    <View style={[styles.wrapper, entry.isMe && styles.myCard]}>
      <BlurView intensity={18} tint="dark" style={StyleSheet.absoluteFill} />
      <View style={[styles.border, entry.isMe && styles.myBorder]} />

      <View style={styles.row}>
        <View style={[styles.rankBadge, { backgroundColor: `${rankColor}22` }]}>
          <Text style={[styles.rankText, { color: rankColor }]}>#{entry.rank}</Text>
        </View>

        <Image
          source={entry.avatarUrl ? { uri: entry.avatarUrl } : require('@/assets/images/default-avatar.png')}
          style={styles.avatar}
          contentFit="cover"
          transition={200}
        />

        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {entry.displayName}
            {entry.isMe && <Text style={styles.youBadge}> · you</Text>}
          </Text>
          <StepProgressBar steps={entry.steps} goal={goal} height={5} />
        </View>

        <View style={styles.stepsContainer}>
          <Text style={styles.steps}>{entry.steps.toLocaleString()}</Text>
          <Text style={styles.stepsLabel}>{Math.round(percent)}%</Text>
        </View>

        {!entry.isMe && onNudge && (
          <TouchableOpacity style={styles.nudgeBtn} onPress={onNudge} hitSlop={8}>
            <Text style={styles.nudgeIcon}>👊</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
    backgroundColor: Colors.surface,
    marginBottom: Spacing.sm,
  },
  myCard: {
    backgroundColor: 'rgba(124, 58, 237, 0.12)',
  },
  border: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  myBorder: {
    borderColor: `${Colors.primary}60`,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  rankBadge: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: {
    ...Typography.label,
    fontSize: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
  },
  info: {
    flex: 1,
    gap: 6,
  },
  name: {
    ...Typography.body,
    color: Colors.text,
    fontWeight: '600',
  },
  youBadge: {
    color: Colors.primaryLight,
    fontWeight: '400',
    fontSize: 13,
  },
  stepsContainer: {
    alignItems: 'flex-end',
    minWidth: 56,
  },
  steps: {
    ...Typography.body,
    color: Colors.text,
    fontWeight: '700',
  },
  stepsLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  nudgeBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nudgeIcon: {
    fontSize: 18,
  },
})
