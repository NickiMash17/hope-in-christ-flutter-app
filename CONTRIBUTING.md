# Contributing

## Prerequisites

- Node.js 20+
- npm 10+
- Expo Go app on your phone (iOS or Android) — for quick dev iteration
- Git

## Setup

```bash
git clone https://github.com/NickiMash17/hope-in-christ-flutter-app.git
cd hope-in-christ-flutter-app
npm install --legacy-peer-deps
```

Copy the environment file and fill in your values:

```bash
cp .env.example .env
```

Required values:

```
EXPO_PUBLIC_SUPABASE_URL=https://whexybnpynvcdxjvqlqe.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon key from Supabase dashboard>
```

## Running the App

```bash
npm start          # Opens Metro bundler
# Then press:
# i  → iOS simulator
# a  → Android emulator
# w  → Web browser
# Scan QR → Expo Go on your phone
```

## Development Workflow

### Branch naming

```
feature/short-description
fix/short-description
chore/short-description
```

### Before committing

```bash
npm run lint          # Must pass with 0 warnings
npm run typecheck     # Must pass with 0 errors
npm test              # All tests must pass
```

### Commit messages

Use imperative present tense, one line:

```
feat: add sermon search functionality
fix: correct prayer count display on community screen
chore: remove unused data.ts file
```

**Do not add `Co-Authored-By` lines.**

## Code Style

- **TypeScript strict mode** — no `any` unless unavoidable and justified.
- **No `console.log`** in committed code. Use `console.error` only in catch blocks.
- **No comments that explain *what*** the code does — good names do that. Only add comments for non-obvious *why*.
- **No dead code** — remove unused variables, imports, and functions before committing.
- **Accessibility** — every interactive element must have `accessibilityLabel` and `accessibilityRole`. Every Pressable must have a minimum touch target of 44×44 pts.

## Adding a New Screen

1. Create the file under `app/` — Expo Router auto-registers it as a route.
2. Register the route in `app/_layout.tsx` inside `<Stack>` with `headerShown: false`.
3. Use `useTheme()` for colors — never hardcode hex values directly.
4. Add skeleton loading states using `<SkeletonLoader>`.
5. Add error + retry states for any data-fetching screen.
6. Add accessibility props to all interactive elements.

## Adding a New Supabase Query

1. Add the fetch function and hook to `lib/db.ts`.
2. Use the pattern:
   ```typescript
   export function useMyData() {
     return useQuery({
       queryKey: ['my_data'],
       queryFn: fetchMyData,
       staleTime: 5 * 60 * 1000,
     });
   }
   ```
3. Add a test in `__tests__/db.test.ts` mocking the Supabase client.

## Testing

See [TESTING.md](TESTING.md) for the full guide.

## CI

All pushes to `main` trigger the GitHub Actions CI pipeline (`.github/workflows/ci.yml`):
1. Lint
2. Type-check
3. Unit tests
4. EAS config validation

A failing CI check blocks merge.
