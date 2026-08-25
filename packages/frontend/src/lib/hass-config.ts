import { z } from 'zod';
import { logger } from '@/lib/logger';

/**
 * Zod schema for the HA connection config stored in localStorage.
 */
const hassConfigSchema = z.object({
  url: z.string(),
  token: z.string(),
});

/**
 * Configuration for connecting to Home Assistant.
 * Stored in localStorage under HASS_CONFIG_STORAGE_KEY.
 */
export type HassConfig = z.infer<typeof hassConfigSchema>;

export const HASS_CONFIG_STORAGE_KEY = 'cafe_hass_config';

/**
 * Load the HA connection config from localStorage.
 * Returns empty strings when nothing is stored, parsing fails, or the
 * stored value does not match the expected {url, token} shape.
 */
export function loadConfig(): HassConfig {
  try {
    const stored = localStorage.getItem(HASS_CONFIG_STORAGE_KEY);
    if (stored) {
      const parsed = hassConfigSchema.safeParse(JSON.parse(stored));
      if (parsed.success) return parsed.data;
    }
  } catch {
    // Ignore parse errors
  }
  return { url: '', token: '' };
}

/**
 * Persist the HA connection config to localStorage.
 */
export function saveConfig(config: HassConfig): void {
  try {
    localStorage.setItem(HASS_CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Shape of the optional runtime config.json placed next to index.html.
 * Only haUrl and haToken are consumed; extra fields are silently ignored.
 */
const runtimeConfigSchema = z.object({
  haUrl: z.string().optional(),
  haToken: z.string().optional(),
});

/**
 * Fetch /cafe-hass/config.json and, when both haUrl and haToken are present,
 * write them into localStorage so HassProvider auto-connects without requiring
 * the settings dialog.
 *
 * Called once at app startup (before HassProvider mounts) in standalone mode.
 *
 * The configUrl parameter defaults to `${import.meta.env.BASE_URL}config.json`
 * so tests can pass a custom URL without relying on the Vite env.
 *
 * Errors (network failure, non-OK status, malformed JSON) are swallowed
 * so that a missing config.json in dev / non-Docker deployments is silent.
 */
export async function bootstrapRuntimeConfig(
  configUrl: string = `${import.meta.env.BASE_URL}config.json`
): Promise<void> {
  try {
    const res = await fetch(configUrl, { cache: 'no-store' });
    if (!res.ok) {
      logger.debug('C.A.F.E.: runtime config.json not found — using stored config');
      return;
    }

    const raw: unknown = await res.json();
    const parsed = runtimeConfigSchema.safeParse(raw);

    if (!parsed.success) {
      logger.warn('C.A.F.E.: runtime config.json failed validation', parsed.error.flatten());
      return;
    }

    const { haUrl, haToken } = parsed.data;
    if (haUrl && haToken) {
      saveConfig({ url: haUrl.replace(/\/$/, ''), token: haToken });
      logger.info('C.A.F.E.: applied runtime config.json', { haUrl });
    } else {
      logger.debug('C.A.F.E.: runtime config.json present but haUrl/haToken missing — skipping');
    }
  } catch (err) {
    // Network error, JSON parse error, etc. — silently ignore.
    logger.debug('C.A.F.E.: could not load runtime config.json', err);
  }
}
