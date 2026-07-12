# Rollback Procedures

## Scenario 1 — OTA Update Causes Issues

OTA updates (via `eas update`) are the easiest to roll back.

### Identify the bad update

```bash
eas update:list --channel production
```

Note the `updateId` of the bad update and the `updateId` of the last good update.

### Roll back

```bash
# Re-publish the previous good update to production
eas update --channel production --updateId <previous-good-update-id>
```

Users receive the rollback silently on the next app launch.

---

## Scenario 2 — Native Build Has a Critical Bug

Native builds (submitted to Apple / Google) cannot be unpublished once live, but you can:

### Stop new downloads immediately (Apple)

1. App Store Connect → your app → Pricing & Availability
2. Toggle "Remove from Sale" — existing users keep the app but no new downloads occur.

### Publish a fix build (fastest path)

```bash
# Fix the bug locally
git add . && git commit -m "fix: critical crash in sermon detail"
git push origin main

# Build and submit
eas build --platform all --profile production
eas submit --platform all --profile production
```

Apple review: 1–3 days. Google Play review: hours to 1 day.

### Expedited Apple Review

If the crash is severe, request expedited review:
1. App Store Connect → Activity → Versions → Request Expedited Review
2. Explain the user impact.

---

## Scenario 3 — Supabase Data Issue

### Incorrect data displayed in app

The app fetches live from Supabase. Fix the data directly:

```bash
# Supabase dashboard → Table Editor → sermons (or events, etc.)
# Edit or delete the bad row
```

TanStack Query's 5-minute staleTime means the fix propagates within 5 minutes for all users. Force immediate propagation by bumping the query key (requires a code deploy) or using Supabase's Realtime broadcast.

### RPC function broken

If `increment_prayer_count` fails, users see a silent error (the count doesn't increment). No rollback needed — fix the SQL:

```bash
# Supabase SQL Editor:
# Re-run database/increment-prayer-count.sql with the corrected function body
```

---

## Scenario 4 — Sentry Shows Widespread Crash

### Identify the crashing commit

```bash
git log --oneline -20
```

### Revert to last stable commit

```bash
git revert HEAD          # Creates a new revert commit (safe)
git push origin main

# Then deploy via OTA if the revert is JS-only:
eas update --channel production --message "revert: crash fix"
```

If the crash requires a native build:

```bash
eas build --platform all --profile production
eas submit --platform all --profile production
```

---

## Scenario 5 — Environment Variable Exposed

If a secret is accidentally committed:

1. **Rotate the secret immediately** (Supabase: Settings → API → Regenerate anon key)
2. Remove from git history:
   ```bash
   git filter-branch --force --index-filter \
     "git rm --cached --ignore-unmatch .env" \
     --prune-empty --tag-name-filter cat -- --all
   git push origin --force --all
   ```
3. Update EAS secrets with the new value:
   ```bash
   eas secret:delete --name EXPO_PUBLIC_SUPABASE_ANON_KEY
   eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "new-key"
   ```
4. Rebuild and redeploy.

> The Supabase anon key is designed to be public (protected by RLS), but rotate it anyway as a precaution.

---

## Version History

| Version | Build | Notes |
|---------|-------|-------|
| 2.0.0 | iOS 2 / Android 2 | Release candidate |

Update this table after each production release.
