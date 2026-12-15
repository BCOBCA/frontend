import { expect, it, vi } from 'vitest';
import { PasswordChangeFlow } from '../src/features/password-change';

const values = { currentPassword: 'OldPassword123!', newPassword: 'NewPassword456!', confirmPassword: 'NewPassword456!' };
const challenge = () => ({ challengeId: '11111111-1111-4111-8111-111111111111', expiresAt: new Date(Date.now()+600000).toISOString(), maskedEmail: 'b***@example.test' });
it('waits for accepted mail and valid OTP before completing or exposing credentials', async () => {
  const post = vi.fn().mockResolvedValueOnce(challenge()).mockRejectedValueOnce(new Error('Mã xác minh không đúng')).mockResolvedValueOnce({});
  const flow = new PasswordChangeFlow(post, vi.fn(), error => (error as Error).message);
  expect(await flow.request(values)).toBe(true); expect(flow.state.step).toBe('code');
  expect(JSON.stringify(flow.state)).not.toContain(values.currentPassword);
  expect(JSON.stringify(flow.state)).not.toContain(values.newPassword);
  expect(await flow.confirm('000000')).toBe(false); expect(flow.state.step).toBe('code');
  expect(await flow.confirm('123456')).toBe(true); expect(flow.state.step).toBe('done');
  expect(post.mock.calls[2]).toEqual(['/auth/change-password/confirm', { ...values, challengeId: challenge().challengeId, code: '123456' }]);
  await flow.confirm('123456'); expect(post).toHaveBeenCalledTimes(3);
});
it('does not open OTP on wrong current password or email failure', async () => {
  const post = vi.fn().mockRejectedValue(new Error('Mật khẩu hiện tại không đúng'));
  const flow = new PasswordChangeFlow(post, vi.fn(), error => (error as Error).message);
  expect(await flow.request(values)).toBe(false); expect(flow.state).toMatchObject({ step: 'form', error: 'Mật khẩu hiện tại không đúng', busy: false });
  await flow.confirm('123456'); expect(post).toHaveBeenCalledOnce();
});
it('rejects weak or mismatched passwords, skipped steps and malformed OTP locally', async () => {
  const post = vi.fn().mockResolvedValue(challenge()); const flow = new PasswordChangeFlow(post, vi.fn());
  await flow.confirm('123456');
  await flow.request({ ...values, currentPassword: '' }); await flow.request({ ...values, newPassword: 'short' });
  await flow.request({ ...values, confirmPassword: 'DifferentPassword123!' });
  expect(post).not.toHaveBeenCalled();
  await flow.request(values); await flow.confirm('abc'); expect(post).toHaveBeenCalledOnce();
});
it('clears pending credentials on close and ignores late responses after disposal', async () => {
  let finish!: (result: unknown) => void;
  const post = vi.fn(() => new Promise(resolve => { finish=resolve; })); const changed = vi.fn();
  const flow = new PasswordChangeFlow(post, changed);
  const pending = flow.request(values); await flow.request(values); expect(post).toHaveBeenCalledOnce();
  flow.dispose(); changed.mockClear(); finish(challenge()); await pending;
  expect(changed).not.toHaveBeenCalled(); expect(flow.state.step).toBe('form');
  await flow.confirm('123456'); expect(post).toHaveBeenCalledOnce();
});
it('guards duplicate OTP and resends the frozen credentials after cooldown', async () => {
  vi.useFakeTimers();
  try {
    const post = vi.fn().mockResolvedValue(challenge()); const flow = new PasswordChangeFlow(post, vi.fn());
    const input = { ...values }; await flow.request(input); input.newPassword='MutatedPassword789!';
    expect(await flow.resend()).toBe(false); expect(post).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(60001); expect(await flow.resend()).toBe(true);
    expect(post.mock.calls[1]).toEqual(['/auth/change-password', values]);
    flow.close(); await flow.confirm('123456'); expect(post).toHaveBeenCalledTimes(2);
  } finally { vi.useRealTimers(); }
});
it('rejects malformed or expired challenge responses without opening the dialog', async () => {
  const post = vi.fn().mockResolvedValueOnce({}).mockResolvedValueOnce({ ...challenge(), expiresAt:'invalid' });
  const flow = new PasswordChangeFlow(post, vi.fn());
  expect(await flow.request(values)).toBe(false); expect(await flow.request(values)).toBe(false);
  expect(flow.state.step).toBe('form');
});
