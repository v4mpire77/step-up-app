import { Platform } from 'react-native'

type StepResult = {
  date: string
  steps: number
}

async function getAndroidSteps(startDate: Date, endDate: Date): Promise<StepResult[]> {
  try {
    // expo-health-connect — dynamic import with type assertion for native-only API
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const healthConnect = require('expo-health-connect') as any
    if (!healthConnect || !healthConnect.initialize) {
      console.warn('Health Connect not available. Build with expo-dev-client.')
      return []
    }

    const initialized = await healthConnect.initialize()
    if (!initialized) return []

    const granted = await healthConnect.requestPermission([{ accessType: 'read', recordType: 'Steps' }])
    if (!granted) return []

    const { records } = await healthConnect.readRecords('Steps', {
      timeRangeFilter: {
        operator: 'between',
        startTime: startDate.toISOString(),
        endTime: endDate.toISOString(),
      },
    })

    const byDate: Record<string, number> = {}
    for (const r of records) {
      const date = r.startTime.split('T')[0]
      byDate[date] = (byDate[date] ?? 0) + r.count
    }

    return Object.entries(byDate).map(([date, steps]) => ({ date, steps }))
  } catch {
    console.warn('Health Connect not linked. Build with expo-dev-client.')
    return []
  }
}

async function getIOSSteps(startDate: Date, endDate: Date): Promise<StepResult[]> {
  try {
    const AppleHealthKit = require('react-native-health')
    const HKPermissions = AppleHealthKit.Constants.Permissions

    const permissions = {
      permissions: {
        read: [HKPermissions.StepCount],
        write: [],
      },
    }

    return new Promise((resolve, reject) => {
      AppleHealthKit.initHealthKit(permissions, (error: any) => {
        if (error) return reject(error)

        const options = {
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          includeManuallyAdded: true,
        }

        AppleHealthKit.getDailyStepCountSamples(options, (err: any, results: any[]) => {
          if (err) return reject(err)
          const mapped: StepResult[] = results.map((r: any) => ({
            date: r.startDate.split('T')[0],
            steps: r.value,
          }))
          resolve(mapped)
        })
      })
    })
  } catch {
    console.warn('HealthKit not linked. Build with expo-dev-client and react-native-health.')
    return []
  }
}

export async function getStepsForRange(startDate: Date, endDate: Date): Promise<StepResult[]> {
  if (Platform.OS === 'android') return getAndroidSteps(startDate, endDate)
  if (Platform.OS === 'ios') return getIOSSteps(startDate, endDate)
  return []
}

export async function getTodaySteps(): Promise<number> {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const results = await getStepsForRange(today, tomorrow)
  const todayStr = today.toISOString().split('T')[0]
  return results.find(r => r.date === todayStr)?.steps ?? 0
}

export function dateRange(period: 'daily' | 'weekly' | 'monthly'): { start: Date; end: Date } {
  const end = new Date()
  const start = new Date()

  if (period === 'daily') {
    start.setHours(0, 0, 0, 0)
    end.setHours(23, 59, 59, 999)
  } else if (period === 'weekly') {
    const day = start.getDay()
    start.setDate(start.getDate() - day)
    start.setHours(0, 0, 0, 0)
  } else {
    start.setDate(1)
    start.setHours(0, 0, 0, 0)
  }

  return { start, end }
}

export function periodLabel(period: 'daily' | 'weekly' | 'monthly'): string {
  if (period === 'daily') return 'Today'
  if (period === 'weekly') return 'This Week'
  return 'This Month'
}
