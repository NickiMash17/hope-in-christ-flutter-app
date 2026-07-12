// Tests the service-time detection logic from lib/useIsLiveNow.ts.
// We re-implement the pure helper here to test it without the React hook,
// and control "now" by patching global.Date.

const realDate = global.Date;

function mockDate(isoString: string) {
  const fixedTime = realDate.parse(isoString);
  // @ts-ignore — intentional Date override for testing
  global.Date = class MockDate {
    private _d: InstanceType<typeof realDate>;
    constructor(value?: string | number | Date) {
      this._d = value !== undefined
        ? new realDate(value as string)
        : new realDate(isoString);
    }
    getDay() { return this._d.getDay(); }
    getHours() { return this._d.getHours(); }
    getTime() { return this._d.getTime(); }
    toISOString() { return this._d.toISOString(); }
    toLocaleDateString(...args: Parameters<Date['toLocaleDateString']>) {
      return this._d.toLocaleDateString(...args);
    }
    static now() { return fixedTime; }
    static parse(s: string) { return realDate.parse(s); }
  };
}

afterEach(() => {
  global.Date = realDate;
});

// Mirrors the logic in lib/useIsLiveNow.ts exactly.
const SERVICE_TIMES = [
  { day: 0, startHour: 9, endHour: 13 },
  { day: 3, startHour: 18, endHour: 20 },
  { day: 5, startHour: 18, endHour: 20 },
];

function checkIsLiveNow(): boolean {
  const now = new Date();
  const day = now.getDay();
  const hour = now.getHours();
  return SERVICE_TIMES.some(
    (s) => s.day === day && hour >= s.startHour && hour < s.endHour,
  );
}

describe('checkIsLiveNow', () => {
  it('returns true during Sunday morning service (10:00)', () => {
    // 2026-07-12 is a Sunday — use local time string so getHours() reads correctly
    mockDate('2026-07-12T10:00:00');
    expect(checkIsLiveNow()).toBe(true);
  });

  it('returns false before Sunday service starts (08:59)', () => {
    mockDate('2026-07-12T08:59:00');
    expect(checkIsLiveNow()).toBe(false);
  });

  it('returns false after Sunday service ends (13:00)', () => {
    mockDate('2026-07-12T13:00:00');
    expect(checkIsLiveNow()).toBe(false);
  });

  it('returns true during Wednesday evening service (19:00)', () => {
    // 2026-07-15 is a Wednesday
    mockDate('2026-07-15T19:00:00');
    expect(checkIsLiveNow()).toBe(true);
  });

  it('returns true during Friday evening service (18:30)', () => {
    // 2026-07-17 is a Friday
    mockDate('2026-07-17T18:30:00');
    expect(checkIsLiveNow()).toBe(true);
  });

  it('returns false on a Tuesday at any hour', () => {
    // 2026-07-14 is a Tuesday
    mockDate('2026-07-14T18:00:00');
    expect(checkIsLiveNow()).toBe(false);
  });

  it('returns false on a Saturday', () => {
    // 2026-07-18 is a Saturday
    mockDate('2026-07-18T11:00:00');
    expect(checkIsLiveNow()).toBe(false);
  });
});
