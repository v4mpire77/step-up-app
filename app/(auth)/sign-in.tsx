import React, { useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { BlurView } from 'expo-blur'
import { useAuth, isAppleSignInAvailable } from '@/lib/auth'
import { Colors, Radius, Spacing, Typography } from '@/constants/theme'

export default function SignInScreen() {
  const { signInWithGoogle, signInWithApple } = useAuth()
  const [loadingGoogle, setLoadingGoogle] = useState(false)
  const [loadingApple, setLoadingApple] = useState(false)

  const handleGoogle = async () => {
    setLoadingGoogle(true)
    try {
      await signInWithGoogle()
    } catch (e) {
      Alert.alert('Sign in failed', e instanceof Error ? e.message : 'Please try again.')
    } finally {
      setLoadingGoogle(false)
    }
  }

  const handleApple = async () => {
    setLoadingApple(true)
    try {
      await signInWithApple()
    } catch (e) {
      Alert.alert('Sign in failed', e instanceof Error ? e.message : 'Please try again.')
    } finally {
      setLoadingApple(false)
    }
  }

  return (
    <View style={styles.container}>
      {/* Background gradient orbs */}
      <View style={[styles.orb, styles.orb1]} />
      <View style={[styles.orb, styles.orb2]} />

      <View style={styles.content}>
        <View style={styles.hero}>
          <Text style={styles.appIcon}>👟</Text>
          <Text style={styles.appName}>Step Up</Text>
          <Text style={styles.tagline}>Compete with friends, one step at a time.</Text>
        </View>

        <View style={styles.card}>
          <BlurView intensity={25} tint="dark" style={StyleSheet.absoluteFill} />
          <View style={styles.cardBorder} />

          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>Get started</Text>

            <TouchableOpacity
              style={styles.oauthButton}
              onPress={handleGoogle}
              disabled={loadingGoogle}
            >
              {loadingGoogle ? (
                <ActivityIndicator color={Colors.text} />
              ) : (
                <>
                  <Text style={styles.oauthIcon}>G</Text>
                  <Text style={styles.oauthLabel}>Continue with Google</Text>
                </>
              )}
            </TouchableOpacity>

            {isAppleSignInAvailable && (
              <TouchableOpacity
                style={[styles.oauthButton, styles.appleButton]}
                onPress={handleApple}
                disabled={loadingApple}
              >
                {loadingApple ? (
                  <ActivityIndicator color="#000" />
                ) : (
                  <>
                    <Text style={[styles.oauthIcon, styles.appleIcon]}></Text>
                    <Text style={[styles.oauthLabel, styles.appleLabel]}>Continue with Apple</Text>
                  </>
                )}
              </TouchableOpacity>
            )}

            <Text style={styles.legal}>
              By continuing, you agree to allow Step Up to read your health data.
            </Text>
          </View>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  orb: {
    position: 'absolute',
    borderRadius: Radius.full,
    opacity: 0.35,
  },
  orb1: {
    width: 320,
    height: 320,
    backgroundColor: Colors.primary,
    top: -80,
    right: -80,
  },
  orb2: {
    width: 240,
    height: 240,
    backgroundColor: '#1D4ED8',
    bottom: 80,
    left: -60,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.lg,
    gap: Spacing.xxl,
  },
  hero: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  appIcon: {
    fontSize: 64,
  },
  appName: {
    ...Typography.hero,
    color: Colors.text,
  },
  tagline: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  card: {
    borderRadius: Radius.xl,
    overflow: 'hidden',
    backgroundColor: Colors.surface,
  },
  cardBorder: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  cardContent: {
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  cardTitle: {
    ...Typography.heading,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  oauthButton: {
    height: 52,
    borderRadius: Radius.md,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  appleButton: {
    backgroundColor: '#FFFFFF',
  },
  oauthIcon: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    width: 24,
    textAlign: 'center',
  },
  appleIcon: {
    color: '#000',
  },
  oauthLabel: {
    ...Typography.body,
    color: Colors.text,
    fontWeight: '600',
  },
  appleLabel: {
    color: '#000',
  },
  legal: {
    ...Typography.caption,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.xs,
    lineHeight: 18,
  },
})
