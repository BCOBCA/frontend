import { beforeEach, afterEach, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ platform: 'web', version: 35, get: vi.fn(), set: vi.fn() }));
vi.mock('react-native', () => ({ Platform: { get OS() { return state.platform; }, get Version() { return state.version; } } }));
vi.mock('expo-secure-store', () => ({ getItemAsync: state.get, setItemAsync: state.set }));
beforeEach(() => { vi.resetModules(); vi.clearAllMocks(); state.platform = 'web'; state.get.mockResolvedValue(null); state.set.mockResolvedValue(undefined); });
afterEach(() => vi.unstubAllGlobals());

it('persists a browser identifier, reuses it after reload and excludes client IP', async () => {
  const values = new Map<string,string>();
  const storage = { getItem: vi.fn((key: string) => values.get(key) ?? null), setItem: vi.fn((key: string,value: string) => { values.set(key,value); }) };
  vi.stubGlobal('localStorage',storage);
  let helper = await import('../src/services/registration-device');
  const first = await helper.registrationDeviceEvidence();
  expect(first.registrationDeviceId).toMatch(/^reg_[a-zA-Z0-9_-]+$/);
  expect(first.registrationPlatform).toBe('web');
  expect(first).not.toHaveProperty('ipAddress');
  expect(await helper.registrationDeviceEvidence()).toEqual(first);
  vi.resetModules(); helper = await import('../src/services/registration-device');
  expect((await helper.registrationDeviceEvidence()).registrationDeviceId).toBe(first.registrationDeviceId);
  expect(storage.setItem).toHaveBeenCalledOnce();
});
it('coalesces concurrent native reads and persists through SecureStore', async () => {
  state.platform = 'android';
  const { registrationDeviceEvidence } = await import('../src/services/registration-device');
  const [first,second] = await Promise.all([registrationDeviceEvidence(),registrationDeviceEvidence()]);
  expect(first).toEqual(second); expect(first.registrationOs).toBe('35');
  expect(state.get).toHaveBeenCalledOnce(); expect(state.set).toHaveBeenCalledOnce();
  expect(state.set).toHaveBeenCalledWith('bcobca.registration-device',first.registrationDeviceId);
});
it('reuses an existing native identifier without replacing it', async () => {
  state.platform = 'ios'; state.get.mockResolvedValue('reg_existing-device');
  const { registrationDeviceEvidence } = await import('../src/services/registration-device');
  expect((await registrationDeviceEvidence()).registrationDeviceId).toBe('reg_existing-device');
  expect(state.set).not.toHaveBeenCalled();
});
it.each(['read','write'])('keeps registration usable with a stable in-memory fallback after native %s fails', async failure => {
  state.platform = 'android';
  if (failure === 'read') state.get.mockRejectedValue(new Error('unavailable')); else state.set.mockRejectedValue(new Error('unavailable'));
  const { registrationDeviceEvidence } = await import('../src/services/registration-device');
  const first = await registrationDeviceEvidence();
  expect(first.registrationDeviceId.length).toBeGreaterThan(12);
  expect(await registrationDeviceEvidence()).toEqual(first);
});
it('survives missing or blocked browser storage and does not report a made-up OS version', async () => {
  vi.stubGlobal('localStorage',{ getItem() { throw new Error('blocked'); } });
  const { registrationDeviceEvidence } = await import('../src/services/registration-device');
  const first = await registrationDeviceEvidence();
  expect(await registrationDeviceEvidence()).toEqual(first);
  expect(first.registrationOs).toBeUndefined();
});
