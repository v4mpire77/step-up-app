import * as Notifications from 'expo-notifications'
import { Platform } from 'react-native'
import { supabase } from './supabase'

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
})

export async function registerForPushNotifications(): Promise<string | null> {
  if (Platform.OS === 'web') return null

  const permission = await Notifications.getPermissionsAsync() as any
  let finalStatus = permission.status

  if (finalStatus !== 'granted') {
    const requested = await Notifications.requestPermissionsAsync() as any
    finalStatus = requested.status
  }

  if (finalStatus !== 'granted') return null

  const { data: token } = await Notifications.getExpoPushTokenAsync()

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('nudges', {
      name: 'Nudges',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
    })
  }

  return token
}

export async function savePushToken(userId: string, token: string) {
  await supabase
    .from('profiles')
    .update({ push_token: token })
    .eq('id', userId)
}

export const NUDGE_EMOJIS = {
  cheer: ['🔥', '👏', '💪', '🚀'],
  taunt: ['🐌', '💤', '😴', '🦥'],
}

export function nudgeMessage(type: 'cheer' | 'taunt', senderName: string): string {
  const emojis = NUDGE_EMOJIS[type]
  const emoji = emojis[Math.floor(Math.random() * emojis.length)]

  if (type === 'cheer') {
    return `${emoji} ${senderName} is cheering you on! Keep stepping!`
  }
  return `${emoji} ${senderName} thinks you've gone to sleep... prove them wrong!`
}
