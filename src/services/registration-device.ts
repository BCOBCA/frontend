import { Platform } from 'react-native';

const storageKey = 'bcobca.registration-device';
let deviceId: Promise<string> | undefined;

function newDeviceId() {
  const random = typeof globalThis.crypto?.randomUUID === 'function'
    ? globalThis.crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
  // An app-generated correlation hint, never a hardware identifier or credential.
  return `reg_${random}`;
}
const validId = (value: unknown): value is string => typeof value === 'string' && /^reg_[a-zA-Z0-9_-]{8,120}$/.test(value);

async function readOrCreateDeviceId() {
  const fallback = newDeviceId();
  try {
    if (Platform.OS === 'web') {
      const storage = globalThis.localStorage;
      const saved = storage?.getItem(storageKey);
      if (validId(saved)) return saved;
      storage?.setItem(storageKey,fallback);
    } else {
      const storage = await import('expo-secure-store');
      const saved = await storage.getItemAsync(storageKey);
      if (validId(saved)) return saved;
      await storage.setItemAsync(storageKey,fallback);
    }
  } catch {
    // Registration remains available when device/browser storage is blocked.
  }
  return fallback;
}

export async function registrationDeviceEvidence() {
  deviceId ??= readOrCreateDeviceId();
  const version = Platform.OS === 'web' ? undefined : Platform.Version;
  return {
    registrationDeviceId: await deviceId,
    registrationPlatform: Platform.OS,
    registrationOs: version == null ? undefined : String(version),
  };
}
