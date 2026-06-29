import { Redirect } from 'expo-router'
import { useAuth } from '@/lib/auth'
import { View, ActivityIndicator, StyleSheet } from 'react-native'
import { Colors } from '@/constants/theme'

export default function Index() {
  const { session, loading } = useAuth()

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={Colors.primary} size="large" />
      </View>
    )
  }

  if (!session) {
    return <Redirect href="/(auth)/sign-in" />
  }

  return <Redirect href="/(tabs)" />
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
