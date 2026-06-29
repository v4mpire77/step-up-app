import React, { useCallback, useEffect, useState } from 'react'
import {
  Alert,
  FlatList,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { useRouter } from 'expo-router'
import { BlurView } from 'expo-blur'
import { useAuth } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { Colors, Radius, Spacing, Typography } from '@/constants/theme'

type Group = {
  id: string
  name: string
  invite_code: string
  memberCount: number
}

export default function GroupsScreen() {
  const { user } = useAuth()
  const router = useRouter()
  const [groups, setGroups] = useState<Group[]>([])
  const [loading, setLoading] = useState(true)

  const fetchGroups = useCallback(async () => {
    if (!user) return
    setLoading(true)

    try {
      const { data, error } = await supabase
        .from('group_members')
        .select('group_id, groups(id, name, invite_code)')
        .eq('user_id', user.id)

      if (error) throw error

      const groupIds = data?.map(m => {
        const g = Array.isArray(m.groups) ? m.groups[0] : m.groups
        return g?.id
      }).filter(Boolean) as string[]

      const counts: Record<string, number> = {}
      if (groupIds.length > 0) {
        const { data: countData } = await supabase
          .from('group_members')
          .select('group_id')
          .in('group_id', groupIds)

        for (const row of countData ?? []) {
          counts[row.group_id] = (counts[row.group_id] ?? 0) + 1
        }
      }

      const mapped: Group[] = (data ?? []).map(m => {
        const g = Array.isArray(m.groups) ? m.groups[0] : m.groups
        return {
          id: g?.id ?? '',
          name: g?.name ?? '',
          invite_code: g?.invite_code ?? '',
          memberCount: counts[g?.id ?? ''] ?? 1,
        }
      }).filter(g => g.id)

      setGroups(mapped)
    } catch (e) {
      Alert.alert('Error', 'Could not load groups')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => { fetchGroups() }, [fetchGroups])

  const handleLeave = (group: Group) => {
    Alert.alert('Leave Group', `Leave "${group.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Leave',
        style: 'destructive',
        onPress: async () => {
          await supabase
            .from('group_members')
            .delete()
            .eq('group_id', group.id)
            .eq('user_id', user!.id)
          fetchGroups()
        },
      },
    ])
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Groups</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerBtn} onPress={() => router.push('/group/join')}>
            <Text style={styles.headerBtnText}>Join</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.headerBtn, styles.primaryBtn]}
            onPress={() => router.push('/group/create')}
          >
            <Text style={[styles.headerBtnText, styles.primaryBtnText]}>+ New</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={groups}
        keyExtractor={g => g.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={fetchGroups} tintColor={Colors.primary} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>👥</Text>
            <Text style={styles.emptyTitle}>No groups yet</Text>
            <Text style={styles.emptyBody}>Create a group or join one with an invite code.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.groupCard}
            onPress={() => router.push(`/group/${item.id}`)}
            onLongPress={() => handleLeave(item)}
          >
            <BlurView intensity={15} tint="dark" style={StyleSheet.absoluteFill} />
            <View style={styles.groupBorder} />

            <View style={styles.groupContent}>
              <View style={styles.groupLeft}>
                <View style={styles.groupAvatar}>
                  <Text style={styles.groupAvatarText}>{item.name.slice(0, 2).toUpperCase()}</Text>
                </View>
                <View>
                  <Text style={styles.groupName}>{item.name}</Text>
                  <Text style={styles.groupMeta}>{item.memberCount} members · Code: {item.invite_code}</Text>
                </View>
              </View>
              <Text style={styles.chevron}>›</Text>
            </View>
          </TouchableOpacity>
        )}
      />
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
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  title: {
    ...Typography.title,
    color: Colors.text,
  },
  headerActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  headerBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    backgroundColor: Colors.surface,
  },
  primaryBtn: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  headerBtnText: {
    ...Typography.label,
    color: Colors.text,
  },
  primaryBtnText: {
    color: Colors.text,
  },
  list: {
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  empty: {
    alignItems: 'center',
    paddingTop: Spacing.xxl,
    gap: Spacing.sm,
  },
  emptyIcon: { fontSize: 48, marginBottom: Spacing.sm },
  emptyTitle: { ...Typography.heading, color: Colors.text },
  emptyBody: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', maxWidth: 260 },
  groupCard: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
    backgroundColor: Colors.surface,
    marginBottom: Spacing.sm,
  },
  groupBorder: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  groupContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
  },
  groupLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  groupAvatar: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.primaryGlow,
    borderWidth: 1,
    borderColor: `${Colors.primary}50`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupAvatarText: {
    ...Typography.label,
    color: Colors.primaryLight,
    fontSize: 14,
  },
  groupName: {
    ...Typography.body,
    color: Colors.text,
    fontWeight: '600',
  },
  groupMeta: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  chevron: {
    fontSize: 24,
    color: Colors.textMuted,
  },
})
