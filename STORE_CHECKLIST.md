# Store Release Checklist

All items below are blocked only by developer accounts. The app code is production-ready.
Tick each off once the relevant account is created and credential is added.

---

## Before First Build

- [ ] **Run Supabase RPC migration**
  Run `database/increment-prayer-count.sql` in the Supabase SQL Editor.
  The prayer wall will fail silently until this is done.

- [ ] **Activate crash reporting**
  Create a free project at https://sentry.io, copy the DSN, and add to `.env`:
  ```
  EXPO_PUBLIC_SENTRY_DSN=https://your-key@o123456.ingest.sentry.io/your-project-id
  ```

---

## Apple (iOS)

Requirements: Apple Developer Program ($99/yr USD — individual or organisation)

- [ ] Purchase Apple Developer Program membership at https://developer.apple.com/programs/
- [ ] Create an App Store Connect app with bundle ID `com.hopeinchrist.ministries`
- [ ] In `eas.json` → `submit.production.ios`, replace:
  - `appleId: "your-apple-id@email.com"` → your Apple ID email
  - `ascAppId: "your-app-store-connect-id"` → numeric App ID from App Store Connect → App Information
- [ ] Generate App Store screenshots (at least 6.5" iPhone, optionally 12.9" iPad)
  - Tip: use Expo's `expo-screenshots` or take them in Xcode Simulator
- [ ] Write App Store description (max 4000 chars), subtitle (max 30 chars), keywords
- [ ] Set age rating (4+, no objectionable content)
- [ ] Review iOS privacy manifest — run `npx expo prebuild --platform ios` and inspect
  `ios/HopeInChristMinistries/PrivacyInfo.xcprivacy` for `NSPrivacyAccessedAPITypes` entries

---

## Google (Android)

Requirements: Google Play Developer account ($25 USD one-time)

- [ ] Create a Google Play Developer account at https://play.google.com/console
- [ ] Create a new app with package name `com.hopeinchrist.ministries`
- [ ] Set up API access for automated submission:
  1. Google Play Console → Setup → API access → Create service account
  2. Grant "Release Manager" role
  3. Download the JSON key → place at `google-play-service-account.json` (project root)
  4. The `eas.json` `serviceAccountKeyPath` already points there
- [ ] Create a store listing: description, short description, screenshots (phone + 7" tablet)
- [ ] Add a content rating questionnaire

---

## Sentry (Crash Reporting)

- [ ] Create project at https://sentry.io (free tier, no credit card)
- [ ] Copy DSN from Project → Settings → Client Keys
- [ ] Add to `.env`: `EXPO_PUBLIC_SENTRY_DSN=<your-dsn>`
- [ ] Rebuild the app — crashes will now appear in the Sentry dashboard

---

## Final Production Build & Release

Run these in order after all credentials are in place:

```bash
# 1. Production build (both platforms)
eas build --platform all --profile production

# 2. Submit to both stores
eas submit --platform all --profile production

# 3. (After approval) Push an OTA update for content/logic changes without re-submission
eas update --channel production --message "v2.0.0 launch"
```

---

## Post-Launch

- [ ] Monitor Sentry for crash reports in the first 48 hours
- [ ] Verify prayer count increments work (requires Supabase RPC to be deployed)
- [ ] Test push notifications on a real device (not simulator) before public announcement
- [ ] Consider setting up a weekly EAS update cadence for sermon/event data refresh

---

## npm Audit Note

At time of writing, `npm audit` reports 41 vulnerabilities — all in dev toolchain packages
(`@babel/core`, `drizzle-kit`, `esbuild`) that are NOT bundled into the mobile app.
Run `npm audit --omit=dev` to confirm zero production-dependency vulnerabilities.
Fix the dev toolchain advisories when major version upgrades become available.
