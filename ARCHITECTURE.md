# Architecture

## Overview

Hope In Christ Ministries is a React Native / Expo application built with the Expo managed workflow. It targets iOS, Android, and web from a single TypeScript codebase.

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Framework | React Native 0.81 + Expo SDK 54 |
| Navigation | Expo Router v6 (file-based) |
| Language | TypeScript (strict mode) |
| Data fetching | TanStack Query v5 |
| Offline cache | `@tanstack/react-query-persist-client` + AsyncStorage |
| Backend | Supabase (PostgREST + Realtime) |
| Crash reporting | Sentry React Native (activated via `EXPO_PUBLIC_SENTRY_DSN`) |
| Animations | React Native Reanimated 4 |
| Gestures | React Native Gesture Handler |
| Styling | StyleSheet + Expo Linear Gradient |
| Fonts | Expo Google Fonts — Nunito |
| Icons | Expo Vector Icons (Ionicons, MaterialIcons) |
| Build / deploy | Expo Application Services (EAS) |

## Folder Structure

```
app/                    Expo Router screens (file = route)
  _layout.tsx           Root layout: providers, Sentry, splash
  (tabs)/               Tab navigator group
    _layout.tsx         Tab bar layout (AnimatedTabBar or native tabs)
    index.tsx           Home tab → PremiumHomeScreen
    sermons.tsx         Sermon list
    events.tsx          Event list
    community.tsx       Prayer wall
    give.tsx            Giving options
    settings.tsx        Theme, notifications, links
    about.tsx           About the ministry
  sermon/[id].tsx       Sermon detail
  event/[id].tsx        Event detail
  register/[id].tsx     Event registration form
  chat/[channel].tsx    Real-time community chat
  live-stream.tsx       Live/offline banner + stream guide
  ministry-connect.tsx  Chatbot ministry assistant
  schedule.tsx          Weekly + annual service calendar
  eft-details.tsx       South African bank transfer details
  donation-success.tsx  Post-EFT thank-you screen
  youtube-sermons.tsx   Podcast appearances screen (misnamed — see note below)
  about.tsx             Stack-route about screen (simpler, used as fallback)

components/             Shared UI components
  PremiumHomeScreen.tsx Home screen (hero, live status, featured content)
  AnimatedTabBar.tsx    Custom spring-animated tab bar
  ErrorBoundary.tsx     React class error boundary
  ErrorFallback.tsx     Error UI with restart + dev stack trace
  MiniPlayer.tsx        Floating audio player overlay
  SkeletonLoader.tsx    Shimmer loading placeholders
  SplashScreen.tsx      Animated custom splash screen
  ThemeToggle.tsx       Light/dark toggle button
  GlassCard.tsx         Glassmorphism card primitive
  PremiumButton.tsx     Gradient-styled button (multiple variants)
  PremiumCard.tsx       Premium card with shadow
  PremiumGlassCard.tsx  Glass-effect variant
  PremiumLoading.tsx    Animated loading indicator
  PremiumStats.tsx      Ministry stats display
  MinistryGallery.tsx   Ministry photo gallery
  MissionStatement.tsx  Mission statement block
  EventCountdown.tsx    Live countdown timer

contexts/
  ThemeContext.tsx      Theme state (light/dark) with AsyncStorage persistence
  AudioContext.tsx      Audio playback state (currentTrack, isPlaying)

lib/
  db.ts                 All Supabase data hooks and async mutations
  supabase.ts           Supabase client + shared TypeScript interfaces
  query-client.ts       TanStack QueryClient singleton
  utils.ts              Pure utility functions (isValidEmail, timeAgo, truncate…)
  profanity.ts          Chat profanity filter
  notifications.ts      Expo Notifications scheduling
  useIsLiveNow.ts       Hook — true during live service windows
  useTheme.ts           Re-export of useThemeContext
  fonts.ts              Nunito font map
  layout.ts             useResponsiveLayout — tablet/desktop breakpoints
  ministry-data.ts      Static ministry content (schedule, departments, etc.)

constants/
  colors.ts             Light/dark color palettes and brand tokens
  enhanced-colors.ts    Extended color tokens for advanced UI

__tests__/              Jest unit/integration tests
database/               Supabase SQL migration files
patches/                patch-package patches (expo-asset HTTPS fix)
server/                 Express server (Replit dev environment only)
.github/workflows/      GitHub Actions CI
```

> **Note on `app/youtube-sermons.tsx`:** This screen displays podcast appearances fetched from the `podcast_appearances` Supabase table. The filename is a legacy artefact from an earlier design. Renaming it requires an Expo Router config change; defer until next major version.

## Data Flow

```
Supabase (cloud DB)
  │
  ▼
lib/db.ts                     useQuery / useMutation wrappers
  │
  ▼
TanStack Query (in-memory + AsyncStorage cache)
  │
  ▼
Screen components              e.g. sermons.tsx, events.tsx
  │
  ▼
UI components                  e.g. PremiumCard, SkeletonLoader
```

## Real-time

The Prayer Wall (`community.tsx`) and Chat (`chat/[channel].tsx`) use Supabase Realtime to subscribe to `INSERT` events on `prayer_requests` and `chat_messages` tables respectively. On new inserts, `queryClient.setQueryData()` updates the in-memory cache without a round-trip.

## Offline Strategy

- TanStack Query persists the entire query cache to AsyncStorage on each mutation (throttled to 1s).
- Cache key: `HICFAN_QUERY_CACHE`. TTL: 24 hours.
- On cold start with no network, cached data renders immediately. A background refetch runs when connectivity is restored.

## Theme System

`ThemeContext` manages a `light | dark` string, persisted to AsyncStorage under `@app_theme`. All screens access colors via `useTheme()` which returns the active color palette from `constants/colors.ts`.

## Provider Hierarchy (root layout)

```
ThemeProvider
  ErrorBoundary
    PersistQueryClientProvider      (TanStack Query + offline cache)
      AudioProvider
        GestureHandlerRootView
          KeyboardProvider
            [Navigator]
            FloatingMiniPlayer      (global audio overlay)
```

## Build System

EAS (Expo Application Services) handles native builds and store submission. See `eas.json` for profiles. The app uses `runtimeVersion: "2.0.0"` to control OTA update compatibility windows.

## Environment Variables

All client-side env vars are prefixed `EXPO_PUBLIC_`. They are embedded at build time — never at runtime.

| Variable | Required | Purpose |
|----------|----------|---------|
| `EXPO_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase public anon key |
| `EXPO_PUBLIC_SENTRY_DSN` | No | Enables crash reporting via Sentry |

## Key Design Decisions

- **No Redux / Zustand**: TanStack Query handles all server state. ThemeContext + AudioContext cover the two pieces of global UI state. Adding a general state manager would be over-engineering for this app's scope.
- **Expo managed workflow**: No hand-edited native code. All native customisation is handled by Expo config plugins (`app.json`). This makes upgrades and EAS builds reliable.
- **Supabase Anon key in client**: The anon key is designed to be public. Row-level security (RLS) policies on the database enforce access control. The key alone grants no privileged access.
- **Audio via Linking**: The current AudioContext opens external URLs (Spotify, Apple Podcasts, YouTube) via `Linking.openURL` rather than streaming in-app. This avoids the complexity of audio focus, background tasks, and platform-specific media session APIs, while still giving users a seamless flow.
