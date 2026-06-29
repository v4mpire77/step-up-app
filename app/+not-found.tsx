import { Link, Stack } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'
import { Colors, Typography } from '@/constants/theme'

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not Found' }} />
      <View style={styles.container}>
        <Text style={styles.title}>Screen not found</Text>
        <Link href="/" style={styles.link}>
          <Text style={styles.linkText}>Go home</Text>
        </Link>
      </View>
    </>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  title: { ...Typography.title, color: Colors.text },
  link: { padding: 12 },
  linkText: { color: Colors.primaryLight },
})
