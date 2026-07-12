# Troubleshooting

## App Won't Start / Crashes on Launch

### "Missing Supabase config" error

```
Error: Missing Supabase config: ensure EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY are set in your .env file.
```

**Fix:** Create a `.env` file in the project root:

```
EXPO_PUBLIC_SUPABASE_URL=https://whexybnpynvcdxjvqlqe.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<your anon key>
```

After creating `.env`, restart Metro: `npm start`.

---

### Sentry crashes on launch (Expo Go)

**Symptom:** App crashes on startup after installing `@sentry/react-native`.

**Cause:** Sentry's native module is not bundled in Expo Go. It's only available in EAS builds.

**Fix:** The `_layout.tsx` already guards Sentry with `IS_EXPO_GO`. If you see this crash, ensure you're on the latest commit:

```bash
git pull origin main
```

---

### `NativeModule.ExpoFont` not found

**Cause:** Metro cache is stale.

**Fix:**
```bash
npx expo start --clear
```

---

## Sermons / Events Not Loading

### "Could not load sermons" error screen

**Causes (in order of likelihood):**

1. **No internet** — check your connection.
2. **Supabase credentials wrong** — verify `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` in `.env`.
3. **Supabase tables don't exist** — run the migrations:
   - Open the Supabase SQL Editor for project `whexybnpynvcdxjvqlqe`
   - Run `database/schema.sql`
   - Run `database/seed.sql` (optional, for test data)
4. **Row Level Security blocking reads** — check that the anon role has `SELECT` permission on `sermons` and `events`.

---

## Prayer Wall "I Prayed" Button Silently Fails

**Cause:** The `increment_prayer_count` PostgreSQL function doesn't exist yet.

**Fix:** Run `database/increment-prayer-count.sql` in the Supabase SQL Editor.

---

## Tests Failing

### `TypeError: this._moduleMocker.clearMocksOnScope is not a function`

**Cause:** Jest 30 installed instead of Jest 29. jest-expo 57 requires Jest 29.

**Fix:**
```bash
npm install --save-dev jest@^29.7.0 --legacy-peer-deps
```

---

### `Cannot find module '@/lib/utils'`

**Cause:** Module path alias not configured.

**Fix:** Ensure `jest.config.js` has:
```javascript
moduleNameMapper: { '^@/(.*)$': '<rootDir>/$1' }
```

---

## Build Issues

### `npm install` peer dependency conflicts

```bash
npm install --legacy-peer-deps
```

This is required because `@sentry/react-native` has peer deps that conflict with newer React 19.

---

### `patch-package` fails on postinstall

**Cause:** The `expo-asset` patch file version doesn't match the installed version.

**Fix:** Check the installed expo-asset version and update the patch filename:
```bash
ls patches/
npm list expo-asset
```

If the version changed, re-apply:
```bash
npx patch-package expo-asset
```

The patch will be obsolete once the project upgrades to Expo SDK 55.

---

## TypeScript Errors

### `Property 'X' does not exist on type 'typeof Colors.light'`

**Fix:** Add the missing property to both `Colors.light` and `Colors.dark` in `constants/colors.ts`, or use the `colors` object from `useTheme()` which is typed as `typeof Colors.light`.

---

## Notifications Not Working

### Notifications don't schedule

**Cause:** Notification permissions not granted.

**Fix:** Go to Settings → tap "Enable Service Reminders". On iOS, the app requests permission at that point. On Android 13+, the permission dialog appears automatically on first launch.

If permissions were previously denied:
- iOS: Settings app → Hope in Christ → Notifications → Allow.
- Android: Settings → Apps → Hope in Christ → Notifications → Allow.

---

## Chat Messages Not Appearing in Real-time

**Cause:** Supabase Realtime is not enabled for the `chat_messages` table.

**Fix:**
1. Supabase dashboard → Database → Replication
2. Enable replication for `chat_messages`
3. Set `INSERT` filter

---

## Metro Bundler Issues

### Bundler port already in use

```bash
# Kill whatever is on port 8081
npx kill-port 8081
npm start
```

### Stale cache causing import errors

```bash
npx expo start --clear
```
