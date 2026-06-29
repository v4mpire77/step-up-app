import React, { useState } from 'react'
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { useRouter } from 'expo-router'
import { useAuth } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { Colors, Radius, Spacing, Typography } from '@/constants/theme'

export default function CreateGroupScreen() {
  const { user } = useAuth()
  const router = useRouter()
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)

  const create = async () => {
    if (!user || !name.trim()) return
    setLoading(true)

    try {
      const { data: group, error } = await supabase
        .from('groups')
        .insert({ name: name.trim(), created_by: user.id })
        .select()
        .single()

      if (error) throw error

      await supabase
        .from('group_members')
        .insert({ group_id: group.id, user_id: user.id })

      router.replace(`/group/${group.id}`)
    } catch (e) {
      Alert.alert('Error', 'Could not create group. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.kav}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Create Group</Text>
          <View style={{ width: 36 }} />
        </View>

        <View style={styles.body}>
          <Text style={styles.label}>Group Name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="e.g. Office Champions"
            placeholderTextColor={Colors.textMuted}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={create}
          />
          <Text style={styles.hint}>
            An invite code will be generated automatically. Share it so friends can join.
          </Text>
        </View>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.createBtn, (!name.trim() || loading) && styles.createBtnDisabled]}
            onPress={create}
            disabled={!name.trim() || loading}
          >
            <Text style={styles.createBtnText}>{loading ? 'Creating...' : 'Create Group'}</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  kav: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceBorder,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: { color: Colors.textSecondary, fontSize: 16 },
  title: { ...Typography.heading, color: Colors.text },
  body: { flex: 1, padding: Spacing.lg, gap: Spacing.sm },
  label: { ...Typography.label, color: Colors.textSecondary },
  input: {
    height: 52,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.md,
    color: Colors.text,
    ...Typography.body,
  },
  hint: { ...Typography.caption, color: Colors.textMuted, lineHeight: 18 },
  footer: { padding: Spacing.lg, paddingBottom: Spacing.xl },
  createBtn: {
    height: 52,
    borderRadius: Radius.md,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createBtnDisabled: { opacity: 0.5 },
  createBtnText: { ...Typography.body, color: Colors.text, fontWeight: '700' },
})
