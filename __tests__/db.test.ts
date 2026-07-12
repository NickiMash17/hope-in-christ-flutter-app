// Integration tests for the Supabase data layer (lib/db.ts).
// Supabase is mocked so these tests run offline without a real database.

// Mock the supabase module before any imports that pull it in.
jest.mock('@/lib/supabase', () => {
  const mockSelect = jest.fn();
  const mockInsert = jest.fn();
  const mockRpc = jest.fn();
  const mockEq = jest.fn();
  const mockSingle = jest.fn();
  const mockOrder = jest.fn();
  const mockLimit = jest.fn();

  const chainBase = {
    order: mockOrder,
    limit: mockLimit,
    eq: mockEq,
    single: mockSingle,
  };

  mockOrder.mockReturnValue(chainBase);
  mockLimit.mockReturnValue(chainBase);
  mockEq.mockReturnValue(chainBase);

  const mockFrom = jest.fn(() => ({
    select: mockSelect,
    insert: mockInsert,
  }));

  mockSelect.mockReturnValue(chainBase);

  const mockChannel = jest.fn(() => ({
    on: jest.fn().mockReturnThis(),
    subscribe: jest.fn(),
  }));

  return {
    supabase: {
      from: mockFrom,
      rpc: mockRpc,
      channel: mockChannel,
      removeChannel: jest.fn(),
    },
    // Re-export types (values are irrelevant for tests)
  };
});

import { supabase } from '@/lib/supabase';

const mockFrom = supabase.from as jest.Mock;
const mockRpc = supabase.rpc as jest.Mock;

// Helper: make supabase.from().select().order() resolve with data
function mockSelectResult(data: unknown, error: unknown = null) {
  const chain = {
    select: jest.fn().mockReturnThis(),
    order: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    single: jest.fn().mockResolvedValue({ data, error }),
  };
  chain.select.mockReturnValue(chain);
  chain.order.mockResolvedValue({ data, error });
  chain.order.mockReturnValue({ ...chain, then: (r: (v: { data: unknown; error: unknown }) => unknown) => Promise.resolve(r({ data, error })) });

  mockFrom.mockReturnValue(chain);
  return chain;
}

import { submitPrayerRequest, incrementPrayerCount, submitEventRegistration, sendChatMessage } from '@/lib/db';

// ── submitPrayerRequest ───────────────────────────────────────────────────────

describe('submitPrayerRequest', () => {
  beforeEach(() => jest.clearAllMocks());

  it('inserts a prayer request with correct fields', async () => {
    const mockInsert = jest.fn().mockResolvedValue({ error: null });
    mockFrom.mockReturnValue({ insert: mockInsert });

    await submitPrayerRequest('Alice', 'Please pray for healing.', false);

    expect(mockFrom).toHaveBeenCalledWith('prayer_requests');
    expect(mockInsert).toHaveBeenCalledWith({
      name: 'Alice',
      request: 'Please pray for healing.',
      is_anonymous: false,
    });
  });

  it('throws when Supabase returns an error', async () => {
    const mockInsert = jest.fn().mockResolvedValue({ error: { message: 'DB error' } });
    mockFrom.mockReturnValue({ insert: mockInsert });

    await expect(submitPrayerRequest('Bob', 'Help me.', true)).rejects.toThrow('DB error');
  });
});

// ── incrementPrayerCount ──────────────────────────────────────────────────────

describe('incrementPrayerCount', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls rpc with the correct prayer_id', async () => {
    mockRpc.mockResolvedValue({ error: null });

    await incrementPrayerCount('prayer-123');

    expect(mockRpc).toHaveBeenCalledWith('increment_prayer_count', { prayer_id: 'prayer-123' });
  });

  it('throws when rpc returns an error', async () => {
    mockRpc.mockResolvedValue({ error: { message: 'RPC failed' } });

    await expect(incrementPrayerCount('prayer-456')).rejects.toMatchObject({ message: 'RPC failed' });
  });
});

// ── submitEventRegistration ───────────────────────────────────────────────────

describe('submitEventRegistration', () => {
  beforeEach(() => jest.clearAllMocks());

  const validPayload = {
    event_id: 'evt-1',
    name: 'Jane',
    surname: 'Doe',
    phone: '0821234567',
    email: 'jane@example.com',
    ticket_type: 'General',
    attendance_type: 'In-Person',
  };

  it('inserts a registration with correct fields', async () => {
    const mockInsert = jest.fn().mockResolvedValue({ error: null });
    mockFrom.mockReturnValue({ insert: mockInsert });

    await submitEventRegistration(validPayload);

    expect(mockFrom).toHaveBeenCalledWith('event_registrations');
    expect(mockInsert).toHaveBeenCalledWith(validPayload);
  });

  it('throws on Supabase error', async () => {
    const mockInsert = jest.fn().mockResolvedValue({ error: { message: 'Duplicate entry' } });
    mockFrom.mockReturnValue({ insert: mockInsert });

    await expect(submitEventRegistration(validPayload)).rejects.toThrow('Duplicate entry');
  });
});

// ── sendChatMessage ───────────────────────────────────────────────────────────

describe('sendChatMessage', () => {
  beforeEach(() => jest.clearAllMocks());

  it('inserts a chat message with channel, nickname, and text', async () => {
    const mockInsert = jest.fn().mockResolvedValue({ error: null });
    mockFrom.mockReturnValue({ insert: mockInsert });

    await sendChatMessage('general', 'Alice', 'Hello everyone!');

    expect(mockFrom).toHaveBeenCalledWith('chat_messages');
    expect(mockInsert).toHaveBeenCalledWith({
      channel: 'general',
      nickname: 'Alice',
      text: 'Hello everyone!',
    });
  });

  it('throws when insert fails', async () => {
    const mockInsert = jest.fn().mockResolvedValue({ error: { message: 'Network error' } });
    mockFrom.mockReturnValue({ insert: mockInsert });

    await expect(sendChatMessage('general', 'Bob', 'Hi')).rejects.toEqual({ message: 'Network error' });
  });
});
