import React, { useEffect, useState } from 'react'
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { Image } from 'expo-image'
import { useAuth } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { GlassCard } from '@/components/GlassCard'
import { Colors, Radius, Spacing, Typography } from '@/constants/theme'

type Profile = {
  id: string
  display_name: string
  avatar_url: string | null
}

type Membership = {
  group_id: string
  hidden: boolean
}

export default function ProfileScreen() {
  const { user, signOut } = useAuth()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [memberships, setMemberships] = useState<Membership[]>([])
  const [editName, setEditName] = useState('')
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!user) return

    supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        if (data) {
          setProfile(data)
          setEditName(data.display_name)
        }
      })

    supabase
      .from('group_members')
      .select('group_id, hidden')
      .eq('user_id', user.id)
      .then(({ data }) => setMemberships(data ?? []))
  }, [user])

  const saveProfile = async () => {
    if (!user || !editName.trim()) return
    setSaving(true)

    const { error } = await supabase
      .from('profiles')
      .update({ display_name: editName.trim() })
      .eq('id', user.id)

    if (!error) {
      setProfile(p => p ? { ...p, display_name: editName.trim() } : p)
      setEditing(false)
    } else {
      Alert.alert('Error', 'Could not save name')
    }
    setSaving(false)
  }

  const toggleHidden = async (groupId: string, currentValue: boolean) => {
    const newValue = !currentValue
    await supabase
      .from('group_members')
      .update({ hidden: newValue })
      .eq('group_id', groupId)
      .eq('user_id', user!.id)

    setMemberships(prev =>
      prev.map(m => m.group_id === groupId ? { ...m, hidden: newValue } : m)
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
        </View>

        <GlassCard style={styles.profileCard}>
          <View style={styles.avatarRow}>
            <Image
              source={profile?.avatar_url ? { uri: profile.avatar_url } : require('@/assets/images/default-avatar.png')}
              style={styles.avatar}
              contentFit="cover"
            />
            <View style={styles.profileInfo}>
              {editing ? (
                <TextInput
                  style={styles.nameInput}
                  value={editName}
                  onChangeText={setEditName}
                  autoFocus
                  returnKeyType="done"
                  onSubmitEditing={saveProfile}
                />
              ) : (
                <Text style={styles.name}>{profile?.display_name ?? '...'}</Text>
              )}
              <Text style={styles.email}>{user?.email}</Text>
            </View>
          </View>

          <View style={styles.actionRow}>
            {editing ? (
              <>
                <TouchableOpacity
                  style={[styles.btn, styles.saveBtn]}
                  onPress={saveProfile}
                  disabled={saving}
                >
                  <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save'}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.btn} onPress={() => setEditing(false)}>
                  <Text style={styles.btnText}>Cancel</Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity style={styles.btn} onPress={() => setEditing(true)}>
                <Text style={styles.btnText}>Edit Name</Text>
              </TouchableOpacity>
            )}
          </View>
        </GlassCard>

        {memberships.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Privacy</Text>
            <Text style={styles.sectionSub}>Hide yourself from a group's leaderboard temporarily.</Text>

            {memberships.map(m => (
              <GlassCard key={m.group_id} style={styles.privacyCard}>
                <View style={styles.privacyRow}>
                  <Text style={styles.privacyLabel}>Hide from leaderboard</Text>
                  <Switch
                    value={m.hidden}
                    onValueChange={() => toggleHidden(m.group_id, m.hidden)}
                    trackColor={{ false: Colors.surfaceBorder, true: Colors.primary }}
                    thumbColor={Colors.text}
                  />
                </View>
              </GlassCard>
            ))}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <TouchableOpacity
            style={styles.dangerBtn}
            onPress={() => Alert.alert('Sign Out', 'Are you sure?', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Sign Out', style: 'destructive', onPress: signOut },
            ])}
          >
            <Text style={styles.dangerText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, gap: Spacing.lg, paddingBottom: Spacing.xxl },
  header: { marginBottom: Spacing.xs },
  title: { ...Typography.title, color: Colors.text },
  profileCard: { gap: Spacing.lg },
  avatarRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
  },
  profileInfo: { flex: 1, gap: 4 },
  name: { ...Typography.heading, color: Colors.text },
  email: { ...Typography.caption, color: Colors.textSecondary },
  nameInput: {
    ...Typography.heading,
    color: Colors.text,
    borderBottomWidth: 1,
    borderBottomColor: Colors.primary,
    paddingBottom: 4,
  },
  actionRow: { flexDirection: 'row', gap: Spacing.sm },
  btn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    backgroundColor: Colors.surface,
  },
  saveBtn: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  btnText: { ...Typography.label, color: Colors.textSecondary },
  saveBtnText: { ...Typography.label, color: Colors.text },
  section: { gap: Spacing.sm },
  sectionTitle: { ...Typography.heading, color: Colors.text },
  sectionSub: { ...Typography.caption, color: Colors.textSecondary },
  privacyCard: {},
  privacyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  privacyLabel: { ...Typography.body, color: Colors.text },
  dangerBtn: {
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerText: { ...Typography.body, color: Colors.error, fontWeight: '600' },
})
