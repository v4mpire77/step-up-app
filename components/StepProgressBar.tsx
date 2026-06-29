import React, { useEffect, useRef } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
} from 'react-native-reanimated'
import { Colors, Radius } from '@/constants/theme'

type Props = {
  steps: number
  goal?: number
  height?: number
  color?: string
}

export function StepProgressBar({ steps, goal = 10000, height = 6, color = Colors.primary }: Props) {
  const progress = Math.min(steps / goal, 1)
  const animated = useSharedValue(0)

  useEffect(() => {
    animated.value = withTiming(progress, {
      duration: 800,
      easing: Easing.out(Easing.cubic),
    })
  }, [progress])

  const barStyle = useAnimatedStyle(() => ({
    width: `${animated.value * 100}%`,
  }))

  return (
    <View style={[styles.track, { height }]}>
      <Animated.View style={[styles.fill, barStyle, { height, backgroundColor: color }]} />
    </View>
  )
}

const styles = StyleSheet.create({
  track: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: Radius.full,
    overflow: 'hidden',
    width: '100%',
  },
  fill: {
    borderRadius: Radius.full,
  },
})
