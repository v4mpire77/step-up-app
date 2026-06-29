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

export default function JoinGroupScreen() {
  const { user } = useAuth()
  const router = useRouter()
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)

  const join = async () => {
    if (!user || code.trim().length !== 6) {
      Alert.alert('Invalid code', 'Invite codes are 6 characters.')
      return
    }
    setLoading(true)

    try {
      const { data: group, error: groupError } = await supabase
        .from('groups')
        .select('id, name')
        .eq('invite_code', code.trim().toUpperCase())
        .single()

      if (groupError || !group) {
        Alert.alert('Not found', 'No group found with that code.')
        return
      }

      const { error: joinError } = await supabase
        .from('group_members')
        .insert({ group_id: group.id, user_id: user.id })

      if (joinError) {
        if (joinError.code === '23505') {
          Alert.alert('Already joined', `You're already in ${group.name}.`)
        } else {
          throw joinError
        }
        return
      }

      router.replace(`/group/${group.id}`)
    } catch (e) {
      Alert.alert('Error', 'Could not join group. Try again.')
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
          <Text style={styles.title}>Join Group</Text>
          <View style={{ width: 36 }} />
        </View>

        <View style={styles.body}>
          <Text style={styles.emoji}>🔑</Text>
          <Text style={styles.heading}>Enter Invite Code</Text>
          <Text style={styles.sub}>Ask a friend for their group's 6-character code.</Text>

          <TextInput
            style={styles.codeInput}
            value={code}
            onChangeText={v => setCode(v.toUpperCase())}
            placeholder="ABC123"
            placeholderTextColor={Colors.textMuted}
            autoCapitalize="characters"
            autoFocus
            maxLength={6}
            returnKeyType="done"
            onSubmitEditing={join}
          />
        </View>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.joinBtn, (code.trim().length !== 6 || loading) && styles.joinBtnDisabled]}
            onPress={join}
            disabled={code.trim().length !== 6 || loading}
          >
            <Text style={styles.joinBtnText}>{loading ? 'Joining...' : 'Join Group'}</Text>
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
  body: { flex: 1, padding: Spacing.xl, alignItems: 'center', gap: Spacing.sm, paddingTop: Spacing.xxl },
  emoji: { fontSize: 56, marginBottom: Spacing.sm },
  heading: { ...Typography.title, color: Colors.text, textAlign: 'center' },
  sub: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', maxWidth: 260 },
  codeInput: {
    marginTop: Spacing.lg,
    width: '100%',
    height: 64,
    borderRadius: Radius.md,
    borderWidth: 2,
    borderColor: Colors.primary,
    backgroundColor: Colors.surface,
    textAlign: 'center',
    color: Colors.text,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 8,
  },
  footer: { padding: Spacing.lg, paddingBottom: Spacing.xl },
  joinBtn: {
    height: 52,
    borderRadius: Radius.md,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  joinBtnDisabled: { opacity: 0.5 },
  joinBtnText: { ...Typography.body, color: Colors.text, fontWeight: '700' },
})
