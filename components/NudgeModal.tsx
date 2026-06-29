import React, { useState } from 'react'
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native'
import { BlurView } from 'expo-blur'
import { supabase } from '@/lib/supabase'
import { Colors, Radius, Spacing, Typography } from '@/constants/theme'
import type { LeaderboardEntry } from '@/hooks/useLeaderboard'

type Props = {
  visible: boolean
  target: LeaderboardEntry | null
  groupId: string
  fromUserId: string
  onClose: () => void
}

const NUDGES: { type: 'cheer' | 'taunt'; label: string; emojis: string; desc: string }[] = [
  { type: 'cheer', label: 'Cheer', emojis: '🔥👏', desc: "Fire them up!" },
  { type: 'taunt', label: 'Taunt', emojis: '🐌💤', desc: "Wake them up!" },
]

export function NudgeModal({ visible, target, groupId, fromUserId, onClose }: Props) {
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState<string | null>(null)

  const sendNudge = async (type: 'cheer' | 'taunt') => {
    if (!target) return
    setSending(true)

    try {
      await supabase.from('nudges').insert({
        from_user_id: fromUserId,
        to_user_id: target.userId,
        group_id: groupId,
        type,
      })
      setSent(type)
      setTimeout(() => {
        setSent(null)
        onClose()
      }, 1200)
    } catch (e) {
      console.error('Nudge failed', e)
    } finally {
      setSending(false)
    }
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop}>
          <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
        </View>
      </TouchableWithoutFeedback>

      <View style={styles.sheetWrapper} pointerEvents="box-none">
        <View style={styles.sheet}>
          <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
          <View style={styles.sheetBorder} />

          <View style={styles.content}>
            <View style={styles.handle} />
            <Text style={styles.title}>Nudge {target?.displayName}</Text>
            <Text style={styles.subtitle}>Send a push notification their way</Text>

            {sent ? (
              <View style={styles.sentContainer}>
                <Text style={styles.sentEmoji}>{sent === 'cheer' ? '🔥' : '🐌'}</Text>
                <Text style={styles.sentText}>Nudge sent!</Text>
              </View>
            ) : (
              <View style={styles.nudgeRow}>
                {NUDGES.map(n => (
                  <TouchableOpacity
                    key={n.type}
                    style={[styles.nudgeButton, { borderColor: n.type === 'cheer' ? Colors.success : Colors.error }]}
                    onPress={() => sendNudge(n.type)}
                    disabled={sending}
                  >
                    {sending ? (
                      <ActivityIndicator color={Colors.text} />
                    ) : (
                      <>
                        <Text style={styles.nudgeEmoji}>{n.emojis}</Text>
                        <Text style={styles.nudgeLabel}>{n.label}</Text>
                        <Text style={styles.nudgeDesc}>{n.desc}</Text>
                      </>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <TouchableOpacity style={styles.cancel} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheetWrapper: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    overflow: 'hidden',
    backgroundColor: 'rgba(20,12,40,0.95)',
  },
  sheetBorder: {
    ...StyleSheet.absoluteFillObject,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  content: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
    alignItems: 'center',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceBorder,
    marginBottom: Spacing.lg,
  },
  title: {
    ...Typography.title,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
  },
  nudgeRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  nudgeButton: {
    flex: 1,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    backgroundColor: Colors.surface,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  nudgeEmoji: {
    fontSize: 28,
  },
  nudgeLabel: {
    ...Typography.heading,
    color: Colors.text,
  },
  nudgeDesc: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  sentContainer: {
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  sentEmoji: {
    fontSize: 48,
  },
  sentText: {
    ...Typography.heading,
    color: Colors.text,
  },
  cancel: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xl,
  },
  cancelText: {
    ...Typography.body,
    color: Colors.textSecondary,
  },
})
