export type PasswordChangeValues = { currentPassword: string; newPassword: string; confirmPassword: string };
export type PasswordChangeState = { step: 'form' | 'code' | 'done'; busy: boolean; error: string; maskedEmail: string; expiresAt: string; resendAt: number };
const initial = (): PasswordChangeState => ({ step: 'form', busy: false, error: '', maskedEmail: '', expiresAt: '', resendAt: 0 });
export const passwordChecks = (value: string) => [value.length >= 12 && value.length <= 128, /[A-Z]/.test(value), /[a-z]/.test(value), /[0-9]/.test(value)];

export class PasswordChangeFlow {
  state = initial();
  private values: PasswordChangeValues | null = null;
  private challengeId = '';
  private generation = 0;
  constructor(private readonly post: (path: string, input: unknown) => Promise<unknown>, private readonly changed: (state: PasswordChangeState) => void,
    private readonly describeError = (error: unknown) => error instanceof Error ? error.message : 'Không thể xử lý yêu cầu. Vui lòng thử lại.') {}
  private update(patch: Partial<PasswordChangeState>) { this.state = { ...this.state, ...patch }; this.changed(this.state); }
  private async perform(operation: () => Promise<void>) {
    if (this.state.busy) return false;
    const run = this.generation;
    this.update({ busy: true, error: '' });
    try { await operation(); if (run !== this.generation) return false; this.update({ busy: false }); return true; }
    catch (error) { if (run === this.generation) this.update({ busy: false, error: this.describeError(error) }); return false; }
  }
  async request(values: PasswordChangeValues): Promise<boolean> {
    if (this.state.busy || this.state.step !== 'form') return false;
    if (!values.currentPassword || values.currentPassword.length > 128) { this.update({ error: 'Nhập mật khẩu hiện tại hợp lệ.' }); return false; }
    if (!passwordChecks(values.newPassword).every(Boolean) || /[\r\n]/.test(values.newPassword)) { this.update({ error: 'Mật khẩu cần 12–128 ký tự, có chữ hoa, chữ thường và số.' }); return false; }
    if (values.newPassword !== values.confirmPassword) { this.update({ error: 'Mật khẩu xác nhận không khớp.' }); return false; }
    this.values = { ...values };
    const accepted = await this.sendCode();
    if (!accepted && this.state.step === 'form') this.values = null;
    return accepted;
  }
  private async sendCode() {
    const run = this.generation, values = this.values;
    if (!values) return false;
    return this.perform(async () => {
      const result = await this.post('/auth/change-password', values) as { challengeId?: unknown; expiresAt?: unknown; maskedEmail?: unknown } | null;
      if (run !== this.generation) return;
      if (!result || typeof result.challengeId !== 'string' || !/^[0-9a-f-]{36}$/i.test(result.challengeId)
        || typeof result.expiresAt !== 'string' || !(Date.parse(result.expiresAt) > Date.now()) || typeof result.maskedEmail !== 'string' || !result.maskedEmail)
        throw new Error('Không thể xác nhận mã đã gửi. Vui lòng thử lại.');
      this.challengeId = result.challengeId;
      this.update({ step: 'code', expiresAt: result.expiresAt, maskedEmail: result.maskedEmail, resendAt: Date.now() + 60000 });
    });
  }
  async resend() {
    if (this.state.step !== 'code' || this.state.busy || Date.now() < this.state.resendAt) return false;
    return this.sendCode();
  }
  async confirm(code: string) {
    if (this.state.step !== 'code' || this.state.busy || !this.values) return false;
    if (!/^[0-9]{6}$/.test(code.trim())) { this.update({ error: 'Nhập mã OTP gồm 6 chữ số.' }); return false; }
    const run = this.generation;
    return this.perform(async () => {
      await this.post('/auth/change-password/confirm', { ...this.values, challengeId: this.challengeId, code: code.trim() });
      if (run !== this.generation) return;
      this.values = null; this.challengeId = ''; this.update({ step: 'done', error: '' });
    });
  }
  close() { if (!this.state.busy) { this.dispose(); this.changed(this.state); } }
  dispose() { this.generation++; this.values = null; this.challengeId = ''; this.state = initial(); }
}
