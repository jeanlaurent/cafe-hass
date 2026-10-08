import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  HASS_CONFIG_STORAGE_KEY,
  bootstrapRuntimeConfig,
  loadConfig,
  saveConfig,
} from '../hass-config';

// ---------------------------------------------------------------------------
// Minimal localStorage stub for Node environment (no jsdom available)
// ---------------------------------------------------------------------------
function makeLocalStorageStub() {
  const store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      for (const key of Object.keys(store)) {
        delete store[key];
      }
    },
  };
}

let localStorageStub: ReturnType<typeof makeLocalStorageStub>;

beforeEach(() => {
  localStorageStub = makeLocalStorageStub();
  vi.stubGlobal('localStorage', localStorageStub);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

// ---------------------------------------------------------------------------
// loadConfig / saveConfig
// ---------------------------------------------------------------------------
describe('loadConfig / saveConfig', () => {
  it('returns empty strings when nothing is stored', () => {
    const cfg = loadConfig();
    expect(cfg).toEqual({ url: '', token: '' });
  });

  it('round-trips a config through localStorage', () => {
    saveConfig({ url: 'http://homeassistant.local:8123', token: 'tok123' });
    const cfg = loadConfig();
    expect(cfg).toEqual({ url: 'http://homeassistant.local:8123', token: 'tok123' });
  });

  it('uses the correct storage key', () => {
    saveConfig({ url: 'http://ha.test', token: 'abc' });
    const raw = localStorageStub.getItem(HASS_CONFIG_STORAGE_KEY);
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw as string)).toEqual({ url: 'http://ha.test', token: 'abc' });
  });
});

// ---------------------------------------------------------------------------
// bootstrapRuntimeConfig
// ---------------------------------------------------------------------------
describe('bootstrapRuntimeConfig', () => {
  it('writes url+token to localStorage when config.json has both fields', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({ haUrl: 'http://homeassistant.local:8123', haToken: 'secret' }),
      })
    );

    await bootstrapRuntimeConfig('http://test.local/cafe-hass/config.json');

    const stored = localStorageStub.getItem(HASS_CONFIG_STORAGE_KEY);
    expect(stored).not.toBeNull();
    expect(JSON.parse(stored as string)).toEqual({
      url: 'http://homeassistant.local:8123',
      token: 'secret',
    });
  });

  it('strips trailing slash from haUrl before storing', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({ haUrl: 'http://homeassistant.local:8123/', haToken: 'secret' }),
      })
    );

    await bootstrapRuntimeConfig('http://test.local/cafe-hass/config.json');

    const stored = localStorageStub.getItem(HASS_CONFIG_STORAGE_KEY);
    expect(JSON.parse(stored as string).url).toBe('http://homeassistant.local:8123');
  });

  it('does not write to localStorage when haUrl is missing', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ haToken: 'secret' }),
      })
    );

    await bootstrapRuntimeConfig('http://test.local/cafe-hass/config.json');

    expect(localStorageStub.getItem(HASS_CONFIG_STORAGE_KEY)).toBeNull();
  });

  it('does not write to localStorage when haToken is missing', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ haUrl: 'http://homeassistant.local:8123' }),
      })
    );

    await bootstrapRuntimeConfig('http://test.local/cafe-hass/config.json');

    expect(localStorageStub.getItem(HASS_CONFIG_STORAGE_KEY)).toBeNull();
  });

  it('does not write to localStorage when both fields are missing', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({}),
      })
    );

    await bootstrapRuntimeConfig('http://test.local/cafe-hass/config.json');

    expect(localStorageStub.getItem(HASS_CONFIG_STORAGE_KEY)).toBeNull();
  });

  it('does not write to localStorage when haUrl is not a string (Zod schema rejection)', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ haUrl: 42, haToken: 'secret' }),
      })
    );

    await bootstrapRuntimeConfig('http://test.local/cafe-hass/config.json');

    expect(localStorageStub.getItem(HASS_CONFIG_STORAGE_KEY)).toBeNull();
  });

  it('does not write to localStorage when fetch returns non-OK status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 404 }));

    await bootstrapRuntimeConfig('http://test.local/cafe-hass/config.json');

    expect(localStorageStub.getItem(HASS_CONFIG_STORAGE_KEY)).toBeNull();
  });

  it('does not throw and does not write when fetch rejects', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network error')));

    await expect(
      bootstrapRuntimeConfig('http://test.local/cafe-hass/config.json')
    ).resolves.toBeUndefined();

    expect(localStorageStub.getItem(HASS_CONFIG_STORAGE_KEY)).toBeNull();
  });

  it('does not throw and does not write when JSON parsing fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.reject(new SyntaxError('Unexpected token')),
      })
    );

    await expect(
      bootstrapRuntimeConfig('http://test.local/cafe-hass/config.json')
    ).resolves.toBeUndefined();

    expect(localStorageStub.getItem(HASS_CONFIG_STORAGE_KEY)).toBeNull();
  });
});
