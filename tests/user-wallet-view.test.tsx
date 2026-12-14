import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import { UserWalletOverviewView } from '../src/components/wallet/UserWalletOverviewView';
import { UserWalletHistoryView } from '../src/components/wallet/UserWalletHistoryView';
const state = vi.hoisted(() => ({ actions: {} as Record<string, () => void>, width: 1200 }));
vi.mock('react-native', () => ({ StyleSheet: { create: (v: unknown) => v }, useWindowDimensions: () => ({ width: state.width }), View: ({ children }: { children: React.ReactNode }) => <div>{children}</div>, Text: ({ children }: { children: React.ReactNode }) => <span>{children}</span>, TextInput: () => <input />, Pressable: ({ children, accessibilityLabel, onPress }: { children: React.ReactNode; accessibilityLabel: string; onPress: () => void }) => { state.actions[accessibilityLabel] = onPress; return <button>{children}</button>; } }));
vi.mock('lucide-react-native', () => Object.fromEntries(['ArrowDownToLine', 'ArrowDown', 'ArrowUp', 'ChevronRight', 'ChevronLeft', 'Eye', 'EyeOff', 'History', 'Info', 'Wallet', 'Search', 'ShoppingCart', 'Coins', 'Check', 'Clock3', 'CircleAlert'].map(name => [name, () => null])));
vi.mock('../src/components/affiliate/AffiliateDashboardArt', () => ({ AffiliateWalletArt: () => null }));
vi.mock('../src/components/common/ui', () => ({ Status: () => null }));
beforeEach(() => { state.actions = {}; state.width = 1200; });
const wallet = { availableBalance: 125000, pendingBalance: 50000, debtBalance: 0, currency: 'VND' };
function overview() { return { wallet, items: [], loading: false, historyLoading: false, hidden: false, showPendingInfo: false, onToggleBalance: vi.fn(), onPendingInfo: vi.fn(), onWithdraw: vi.fn(), onHistory: vi.fn(), onReceive: vi.fn(), onRetry: vi.fn(), onHistoryRetry: vi.fn() }; }
it('connects both history links to the unified history and keeps withdrawal and Affiliate receipt actions', () => {
  const p = overview(), html = renderToStaticMarkup(<UserWalletOverviewView {...p} />);
  expect(html).toContain('125.000 VNĐ'); expect(html).toContain('50.000 VNĐ');
  state.actions['Lịch sử giao dịch'](); state.actions['Xem tất cả lịch sử ví'](); expect(p.onHistory).toHaveBeenCalledTimes(2);
  state.actions['Yêu cầu rút tiền'](); expect(p.onWithdraw).toHaveBeenCalledOnce();
  state.actions['Nhận từ Affiliate'](); expect(p.onReceive).toHaveBeenCalledOnce();
  expect(html).not.toContain('Nạp tiền'); expect(html).not.toContain('Lịch sử rút tiền');
});
it('hides balances in both the banner and overview on compact screens', () => {
  state.width = 390;
  const p = overview(), html = renderToStaticMarkup(<UserWalletOverviewView {...p} hidden showPendingInfo />);
  expect(html).not.toContain('125.000'); expect(html).not.toContain('50.000'); expect(html).toContain('••••••');
  expect(html).toContain('yêu cầu rút'); state.actions['Hiện số dư ví'](); expect(p.onToggleBalance).toHaveBeenCalledOnce();
});
it('filters incoming and outgoing money in one history and paginates the same list', () => {
  const p = { items: [], direction: 'all' as const, search: '', page: 2, totalPages: 3, loading: false, onDirection: vi.fn(), onSearch: vi.fn(), onSubmitSearch: vi.fn(), onPage: vi.fn(), onRetry: vi.fn() };
  const html = renderToStaticMarkup(<UserWalletHistoryView {...p} />);
  state.actions['Tiền vào'](); state.actions['Tiền ra'](); expect(p.onDirection.mock.calls).toEqual([['in'], ['out']]);
  state.actions['Trang lịch sử trước'](); state.actions['Trang lịch sử sau'](); expect(p.onPage.mock.calls).toEqual([[1], [3]]);
  expect(html).toContain('Trang 2 / 3'); expect(html).not.toContain('Lịch sử yêu cầu rút tiền');
});
it('shows spendable balance separately from the wallet balance and affiliate recovery reserve', () => {
  const p = overview(), owing = { ...wallet, debtBalance: 100000 };
  const html = renderToStaticMarkup(<UserWalletOverviewView {...p} wallet={owing} />);
  expect(html).toContain('25.000 VNĐ'); expect(html).toContain('125.000 VNĐ');
  expect(html).toContain('Giữ để thu hồi hoa hồng'); expect(html).toContain('100.000 VNĐ');
  const hidden = renderToStaticMarkup(<UserWalletOverviewView {...p} wallet={owing} hidden />);
  expect(hidden).not.toContain('100.000 VNĐ'); expect(hidden).not.toContain('25.000 VNĐ');
});
