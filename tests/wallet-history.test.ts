import { expect, it } from 'vitest';
import { formatHistoryDate, historyPages, walletHistoryPath, walletHistoryRow, type AffiliateHistoryEntry } from '../src/components/affiliate/wallet-history';
const entry: AffiliateHistoryEntry = { id: 'tx', type: 'COMMISSION', amount: 29800, referenceCode: 'DH102893', status: 'SUCCESS', productName: 'Sản phẩm mẫu', createdAt: '2026-11-08T07:20:00Z', reversedAmount: 0, recoveryAmount: 0 };
it('formats dates using Vietnam local time', () => { expect(formatHistoryDate(entry.createdAt)).toBe('08/11/2026 14:20'); });
it('filters the unified server history before pagination', () => {
  expect(walletHistoryPath({ period: 'month', kind: 'pending', search: ' #DH&123 ', page: 2 })).toBe('/affiliate/wallet-history?page=2&pageSize=6&period=month&kind=pending&search=%23DH%26123');
});
it('only labels actual credited money as a positive successful transaction', () => {
  expect(walletHistoryRow(entry)).toMatchObject({ code: '#DH102893', title: 'Hoa hồng đã cộng', status: 'Đã cộng tiền', amount: 29800, posted: true, tone: 'success' });
});
it('uses only Đang chờ về for pending commission without invented balance or delivery steps', () => {
  const row = walletHistoryRow({ ...entry, status: 'PENDING' });
  expect(row).toMatchObject({ status: 'Đang chờ về', posted: false, tone: 'pending' });
  expect(row.caption).not.toMatch(/7 ngày|nhận hàng/);
});
it('shows failed commissions without pretending money was credited', () => {
  expect(walletHistoryRow({ ...entry, status: 'FAILED' })).toMatchObject({ status: 'Không thành công', posted: false, tone: 'danger' });
});
it('shows wallet transfers as a debit and preserves recovery information', () => {
  expect(walletHistoryRow({ ...entry, type: 'TRANSFER', amount: -50000 })).toMatchObject({ title: 'Chuyển về ví người dùng', status: 'Đã chuyển', posted: true, negative: true });
  expect(walletHistoryRow({ ...entry, reversedAmount: 5000, recoveryAmount: 1000 }).caption).toContain('Đã thu hồi 5.000 VNĐ');
});
it('keeps page controls bounded', () => { expect(historyPages(9, 22)).toEqual([1, '…', 7, 8, 9, 10, 11, '…', 22]); expect(historyPages(1, 0)).toEqual([]); });