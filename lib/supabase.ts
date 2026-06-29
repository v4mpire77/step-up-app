import 'react-native-url-polyfill/auto'
import { createClient } from '@supabase/supabase-js'
import * as SecureStore from 'expo-secure-store'

const ExpoSecureStoreAdapter = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key),
}

export const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
  {
    auth: {
      storage: ExpoSecureStoreAdapter,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
      flowType: 'pkce',
    },
  }
)

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          display_name: string
          avatar_url: string | null
          push_token: string | null
          created_at: string
        }
        Insert: {
          id: string
          display_name: string
          avatar_url?: string | null
          push_token?: string | null
        }
        Update: {
          display_name?: string
          avatar_url?: string | null
          push_token?: string | null
        }
      }
      groups: {
        Row: {
          id: string
          name: string
          invite_code: string
          created_by: string | null
          created_at: string
        }
        Insert: {
          name: string
          created_by?: string | null
        }
        Update: {
          name?: string
        }
      }
      group_members: {
        Row: {
          id: string
          group_id: string
          user_id: string
          hidden: boolean
          joined_at: string
        }
        Insert: {
          group_id: string
          user_id: string
          hidden?: boolean
        }
        Update: {
          hidden?: boolean
        }
      }
      step_records: {
        Row: {
          id: string
          user_id: string
          date: string
          steps: number
          created_at: string
        }
        Insert: {
          user_id: string
          date: string
          steps: number
        }
        Update: {
          steps?: number
        }
      }
      nudges: {
        Row: {
          id: string
          from_user_id: string
          to_user_id: string
          group_id: string | null
          type: 'cheer' | 'taunt'
          created_at: string
        }
        Insert: {
          from_user_id: string
          to_user_id: string
          group_id?: string | null
          type: 'cheer' | 'taunt'
        }
        Update: never
      }
    }
  }
}
