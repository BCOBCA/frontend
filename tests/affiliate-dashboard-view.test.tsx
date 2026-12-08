import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import { AffiliateDashboardLinks, AffiliateWalletCard } from '../src/components/affiliate/AffiliateDashboardView';
import type { Affiliate } from '../src/types/api';

const state = vi.hoisted(() => ({ actions: {} as Record<string, () => void> }));
vi.mock('react-native', () => ({ View: 'div', Text: 'span', StyleSheet: { create: (value: unknown) => value }, Pressable: ({ children, accessibilityLabel, onPress }: { children: React.ReactNode; accessibilityLabel: string; onPress: () => void }) => { state.actions[accessibilityLabel] = onPress; return <button>{children}</button>; } }));
vi.mock('lucide-react-native', () => Object.fromEntries(['ChevronRight', 'History', 'Package', 'ReceiptText'].map(name => [name, () => null])));
vi.mock('../src/components/affiliate/AffiliateDashboardArt', () => ({ AffiliateWalletArt: () => null, AffiliatePlaneArt: () => null }));
const wallet: Affiliate = { code: 'REAL-CODE', availableBalance: 120000, pendingBalance: 450000, totalReferrals: 12, debtBalance: 0, rankInfo: { rank: 1, name: 'Đồng', commissionRate: .02, successfulReferrals: 3, nextRank: 'Bạc', nextRankMinReferrals: 10, referralsToNextRank: 7 } };
beforeEach(() => { state.actions = {}; });

it('shows available and pending money independently of referral data', () => {
  const ledger = vi.fn(), withdraw = vi.fn();
  const html = renderToStaticMarkup(<AffiliateWalletCard wallet={wallet} wide onLedger={ledger} onTransfer={withdraw} />);
  for (const text of ['120.000 VNĐ', '450.000 VNĐ', 'Hoa hồng chờ quyết toán']) expect(html).toContain(text);
  for (const text of ['REAL-CODE', 'Người đã giới thiệu', 'Hạng giới thiệu', '2%']) expect(html).not.toContain(text);
  state.actions['Lịch sử ví'](); expect(ledger).toHaveBeenCalledOnce();
  state.actions['Chuyển về ví người dùng'](); expect(withdraw).toHaveBeenCalledOnce();
  const missing = renderToStaticMarkup(<AffiliateWalletCard wide={false} onLedger={ledger} onTransfer={withdraw} />);
  expect(missing).toContain('—'); expect(missing).not.toContain('570.000 VNĐ');
});
it('opens Affiliate products without exposing the removed orders page', () => {
  const navigate = vi.fn(); const html = renderToStaticMarkup(<AffiliateDashboardLinks width={393} onNavigate={navigate} />);
  expect(html).not.toContain('Bảng xếp hạng'); expect(html).not.toContain('người được giới thiệu');
  expect(html).not.toContain('Đơn hàng Affiliate');
  state.actions['Sản phẩm Affiliate'](); expect(navigate).toHaveBeenLastCalledWith('/affiliate-products');
});
