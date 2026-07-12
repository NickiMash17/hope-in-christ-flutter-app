# Deployment Guide

## Prerequisites

Before deploying, ensure these are completed:

- [ ] Apple Developer Program account ($99/yr) — for iOS
- [ ] Google Play Developer account ($25 one-time) — for Android
- [ ] EAS CLI installed: `npm install -g eas-cli`
- [ ] Logged into EAS: `eas login`
- [ ] Supabase RPC migration run (see STORE_CHECKLIST.md)
- [ ] Sentry DSN added to `.env` and EAS secrets

## Environment Setup

### Local `.env`

```
EXPO_PUBLIC_SUPABASE_URL=https://whexybnpynvcdxjvqlqe.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon key>
EXPO_PUBLIC_SENTRY_DSN=<sentry dsn>     # optional — activates crash reporting
```

### EAS Secrets (for CI builds)

```bash
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_URL --value "https://..."
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "eyJ..."
eas secret:create --scope project --name EXPO_PUBLIC_SENTRY_DSN --value "https://..."
```

GitHub Actions CI also needs these as repository secrets (Settings → Secrets → Actions):
- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

## Build Profiles

Defined in `eas.json`:

| Profile | Platform | Use for |
|---------|----------|---------|
| `development` | both | Dev builds with `expo-dev-client` (supports Sentry native) |
| `preview` | both | Internal testing (APK/IPA without store) |
| `production` | both | Store submission |

## iOS Deployment

### 1. Configure credentials

```bash
eas credentials
# Select: iOS → production profile
# Follow prompts to create/import distribution certificate and provisioning profile
```

### 2. Update `eas.json`

```json
"submit": {
  "production": {
    "ios": {
      "appleId": "your-apple-id@email.com",
      "ascAppId": "1234567890"
    }
  }
}
```

### 3. Build

```bash
eas build --platform ios --profile production
```

### 4. Submit

```bash
eas submit --platform ios --profile production
```

## Android Deployment

### 1. Set up Google Play API access

1. Google Play Console → Setup → API access → Create service account
2. Grant "Release Manager" role
3. Download the JSON key → save as `google-play-service-account.json` (project root, not committed to git)

### 2. Build

```bash
eas build --platform android --profile production
```

### 3. Submit

```bash
eas submit --platform android --profile production
```

## OTA Updates (Post-Launch)

For content and logic changes that don't modify native code:

```bash
eas update --channel production --message "v2.0.1 — sermon data refresh"
```

OTA updates are instant — no store review. They are scoped to the `runtimeVersion` in `app.json`. Bump the runtime version when native changes require a full build.

## Full Release Sequence

```bash
# 1. Ensure CI is green
git status && npm run lint && npm run typecheck && npm test

# 2. Bump version (if needed)
# Edit app.json: version, buildNumber (iOS), versionCode (Android)

# 3. Build both platforms
eas build --platform all --profile production

# 4. Submit both
eas submit --platform all --profile production

# 5. Monitor Sentry for crashes in the first 48 hours
# https://sentry.io/organizations/your-org/projects/hope-in-christ/
```

## CI/CD

GitHub Actions runs on every push to `main`:

1. **Lint** — `npx expo lint`
2. **Type-check** — `tsc --noEmit`
3. **Tests** — `jest --passWithNoTests`
4. **EAS config validation** — validates `app.json`

EAS builds are triggered manually. Automate with `eas build --auto-submit` if desired.

## Rollback

See [ROLLBACK.md](ROLLBACK.md).
