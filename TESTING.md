# Testing Guide

## Stack

| Tool | Role |
|------|------|
| Jest 29 | Test runner |
| jest-expo | Expo-aware preset (transforms, mocks) |
| @testing-library/react-native | Component render helpers (installed, available) |
| @types/jest | TypeScript types for Jest APIs |

## Running Tests

```bash
# Run all tests
npm test

# Watch mode (re-runs on save)
npm test -- --watch

# With coverage report
npm run test:coverage

# Single file
npm test -- __tests__/db.test.ts
```

## Test Files

| File | What it covers |
|------|---------------|
| `__tests__/profanity.test.ts` | `lib/profanity.ts` — filterProfanity, containsBlocked |
| `__tests__/validation.test.ts` | `lib/utils.ts` — isValidEmail, isValidPhone |
| `__tests__/timeAgo.test.ts` | `lib/utils.ts` — timeAgo relative formatter |
| `__tests__/utils.test.ts` | `lib/utils.ts` — truncate, capitalize |
| `__tests__/useIsLiveNow.test.ts` | Service time logic (Sun/Wed/Fri windows) |
| `__tests__/db.test.ts` | `lib/db.ts` — Supabase mutations with mocked client |

## Writing New Tests

### Mocking Supabase

```typescript
jest.mock('@/lib/supabase', () => ({
  supabase: {
    from: jest.fn(() => ({
      select: jest.fn().mockReturnThis(),
      insert: jest.fn().mockResolvedValue({ error: null }),
      order: jest.fn().mockReturnThis(),
    })),
    rpc: jest.fn().mockResolvedValue({ error: null }),
  },
}));
```

### Mocking AsyncStorage

jest-expo automatically mocks `@react-native-async-storage/async-storage`. Values persist between calls within the same test file but reset between test files.

### Mocking `Date`

The `useIsLiveNow.test.ts` file shows a pattern for controlling the current time without `jest.useFakeTimers` (which can interfere with Reanimated):

```typescript
const realDate = global.Date;
function mockDate(iso: string) {
  const fixed = new realDate(iso);
  global.Date = class extends realDate {
    constructor(...args) {
      if (args.length === 0) super(iso); else super(...args);
    }
    static now() { return fixed.getTime(); }
  } as typeof Date;
}
afterEach(() => { global.Date = realDate; });
```

### Component Tests

RNTL is installed. Example pattern:

```tsx
import { render, screen } from '@testing-library/react-native';
import { ThemeProvider } from '@/contexts/ThemeContext';

test('renders loading skeleton', () => {
  render(<ThemeProvider><MyScreen /></ThemeProvider>);
  expect(screen.getByText('Loading...')).toBeTruthy();
});
```

Wrap components that call `useTheme()` in `<ThemeProvider>`.

## Coverage

Run `npm run test:coverage` to generate an LCOV report in `coverage/`. Coverage is collected from `lib/` and `components/`.

Current coverage focuses on pure logic (utils, profanity, validation, data layer mutations). Screen component render tests are the primary gap — adding them requires RNTL + full provider wrappers.

## CI

Tests run automatically on every push and PR via `.github/workflows/ci.yml`. The CI step is:

```yaml
- name: Unit tests
  run: npm test -- --passWithNoTests
```

`--passWithNoTests` ensures the CI doesn't fail if test files are temporarily removed during refactoring.
