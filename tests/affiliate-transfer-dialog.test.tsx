import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import { AffiliateTransferDialogView, type AffiliateTransferDialogViewProps } from '../src/components/affiliate/AffiliateTransferDialogView';

const state = vi.hoisted(() => ({ actions: {} as Record<string, () => void>, disabled: {} as Record<string, boolean> }));
vi.mock('react-native', () => ({
  View: 'div', Text: 'span', ScrollView: 'div', KeyboardAvoidingView: 'div', Platform: { OS: 'web' }, StyleSheet: { create: (value: unknown) => value, absoluteFillObject: {} },
  useWindowDimensions: () => ({ width: 390, height: 844 }),
  Modal: ({ visible, children }: { visible: boolean; children: React.ReactNode }) => visible ? <section>{children}</section> : null,
  TextInput: () => <input />,
  Pressable: ({ children, accessibilityLabel, disabled, onPress }: { children?: React.ReactNode; accessibilityLabel: string; disabled?: boolean; onPress: () => void }) => {
    state.disabled[accessibilityLabel] = !!disabled; if (!disabled) state.actions[accessibilityLabel] = onPress;
    return <button aria-label={accessibilityLabel} disabled={disabled}>{children}</button>;
  },
}));
vi.mock('lucide-react-native', () => Object.fromEntries(['ArrowRight', 'ArrowRightLeft', 'Wallet', 'Coins', 'X', 'Check', 'ShieldCheck', 'CircleCheck'].map(name => [name, () => null])));
vi.mock('../src/components/common/ui', () => ({ Status: () => null }));
const props = (extra: Partial<AffiliateTransferDialogViewProps> = {}): AffiliateTransferDialogViewProps => ({ visible: true, available: 950000, debt: 0, text: '50000', amount: 50000, valid: true, loading: false, busy: false, uncertain: false, success: false, successAmount: 0, onText: vi.fn(), onAll: vi.fn(), onSubmit: vi.fn(), onClose: vi.fn(), onWallet: vi.fn(), onRetry: vi.fn(), ...extra });
beforeEach(() => { state.actions = {}; state.disabled = {}; });
it('shows both wallets, available money, free transfer and a full-balance action', () => {
  const p = props(); const html = renderToStaticMarkup(<AffiliateTransferDialogView {...p} />);
  for (const text of ['Ví Affiliate', 'Ví người dùng', '950.000', '50.000', 'Miễn phí']) expect(html).toContain(text);
  state.actions['Chuyển toàn bộ'](); expect(p.onAll).toHaveBeenCalledOnce();
  state.actions['Xác nhận chuyển tiền'](); expect(p.onSubmit).toHaveBeenCalledOnce();
});
it('blocks submission for insufficient funds and blocks closing while pending', () => {
  renderToStaticMarkup(<AffiliateTransferDialogView {...props({ valid: false, busy: true })} />);
  expect(state.disabled['Đang chuyển tiền']).toBe(true); expect(state.disabled['Đóng popup chuyển tiền']).toBe(true); expect(state.disabled['Chuyển toàn bộ']).toBe(true);
});
it('allows an uncertain request to retry even if the refreshed balance is insufficient', () => {
  const p = props({ uncertain: true, valid: false }); const html = renderToStaticMarkup(<AffiliateTransferDialogView {...p} />);
  expect(html).toContain('cùng yêu cầu'); state.actions['Thử lại yêu cầu'](); expect(p.onSubmit).toHaveBeenCalledOnce();
  expect(state.disabled['Chuyển toàn bộ']).toBe(true);
});
it('shows confirmed money and opens the user wallet only after success', () => {
  const p = props({ success: true, successAmount: 50000 }); const html = renderToStaticMarkup(<AffiliateTransferDialogView {...p} />);
  expect(html).toContain('Chuyển tiền thành công'); expect(html).not.toContain('Xác nhận chuyển tiền');
  state.actions['Xem ví người dùng'](); expect(p.onWallet).toHaveBeenCalledOnce();
});
it('renders no popup when closed', () => {
  expect(renderToStaticMarkup(<AffiliateTransferDialogView {...props({ visible: false })} />)).toBe('');
});
