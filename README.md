# Step Up 🏆

A step-count leaderboard app where friends compete on daily, weekly, and monthly step totals. No ads, no bloat — just clean glassmorphic design.

## Features

- **Leaderboard** — Real-time step rankings with daily/weekly/monthly toggles
- **Groups** — Create groups with 6-digit invite codes, join friends
- **Nudges** — Cheer (🔥👏) or taunt (🐌💤) your friends
- **Health Sync** — Automatic step reading from HealthKit (iOS) / Health Connect (Android)
- **Privacy** — Toggle to hide from leaderboard anytime
- **Dark Mode** — Premium glassmorphic design with purple accents

## Tech Stack

- **Framework:** React Native (Expo SDK 56) with Expo Router
- **Backend:** Supabase (Postgres + Realtime WebSockets + Auth)
- **Auth:** Google / Apple sign-in via Supabase Auth
- **Health:** expo-health-connect (Android) / react-native-health (iOS)
- **Real-time:** Supabase Realtime subscriptions for live leaderboard updates

## Setup

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run `supabase/migrations/00001_schema.sql`
3. Enable Google Auth in Authentication → Providers
4. Enable Apple Auth (if publishing to iOS)
5. Copy your project URL and anon key

### 2. Environment

```bash
cp .env.example .env
```

Fill in your Supabase credentials:
```
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Install & Run

```bash
npm install
npx expo start
```

For iOS HealthKit (requires physical device):
```bash
npx expo prebuild --clean
npx expo run:ios --device
```

## Architecture

```
step-up-app/
├── app/                    # Expo Router pages
│   ├── (auth)/            # Sign in flow
│   ├── (tabs)/            # Main app tabs
│   │   ├── index.tsx      # Leaderboard (hero screen)
│   │   ├── groups.tsx     # Group management
│   │   └── profile.tsx    # Profile/settings
│   ├── group/             # Group detail, create, join
│   └── _layout.tsx        # Root layout
├── components/            # Reusable UI components
├── constants/             # Theme (colors, spacing, typography)
├── hooks/                 # Custom hooks (leaderboard, steps)
├── lib/                   # Utilities (supabase, auth, health)
└── supabase/migrations/   # Database schema
```

## Screens

- **Leaderboard** — Cards ranked by steps with glassmorphic design, period toggle (Daily/Weekly/Monthly), progress bars toward 10K goal
- **Groups** — List of groups, create with invite code, join via code
- **Profile** — Settings, privacy toggle, sign out
- **Sign In** — Google or Apple OAuth via Supabase

## Data Model

- **profiles** — User profiles (auto-created on sign-up)
- **groups** — Groups with unique 6-digit invite codes
- **group_members** — Membership with privacy toggle (hidden)
- **step_records** — Daily step counts per user (unique per user+date)
- **nudges** — Cheer/taunt interactions
