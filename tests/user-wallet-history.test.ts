import { expect, it } from 'vitest';
import { userWalletHistoryPath, userWalletActivity, type UserWalletActivity } from '../src/components/wallet/user-wallet-history';
const entry: UserWalletActivity = { id: 'entry', type: 'REFUND_CREDIT', direction: 'IN', amount: 150000, status: 'SUCCESS', createdAt: '2026-12-07T07:20:00Z', referenceCode: 'BCA123', feeAmount: null, netAmount: null, bankName: '', accountNumber: '' };
it('uses one paginated endpoint for incoming and outgoing history', () => {
  expect(userWalletHistoryPath(2, 20, 'out', ' #BCA&123 ')).toBe('/wallet/history?page=2&pageSize=20&direction=out&search=%23BCA%26123');
});
it('labels owned refunds and order payments with the actual order reference and sign', () => {
  expect(userWalletActivity(entry)).toMatchObject({ title: 'Hoàn tiền đơn hàng #BCA123', amount: '+150.000 VNĐ', incoming: true, status: 'Thành công' });
  expect(userWalletActivity({ ...entry, type: 'ORDER_DEBIT', direction: 'OUT', amount: -299000 })).toMatchObject({ title: 'Thanh toán đơn hàng #BCA123', amount: '-299.000 VNĐ', incoming: false });
});
it('distinguishes pending withdrawal, actual paid net and refunded reservations', () => {
  const withdrawal = { ...entry, type: 'WITHDRAWAL', direction: 'OUT' as const, amount: -50000, bankName: 'VCB', accountNumber: '****1234', feeAmount: 1000, netAmount: 49000 };
  expect(userWalletActivity({ ...withdrawal, status: 'PENDING' })).toMatchObject({ status: 'Chờ xác nhận', tone: 'pending', cancelled: false });
  expect(userWalletActivity({ ...withdrawal, status: 'APPROVED' }).status).toBe('Đã xác nhận');
  const paid = userWalletActivity({ ...withdrawal, status: 'PAID' }); expect(paid.detail).toContain('49.000 VNĐ'); expect(paid.status).toBe('Hoàn thành');
  const refunded = userWalletActivity({ ...withdrawal, status: 'REFUNDED', rejectionReason: 'Sai tài khoản' }); expect(refunded).toMatchObject({ status: 'Đã từ chối', cancelled: true }); expect(refunded.amount).not.toMatch(/^[+-]/); expect(refunded.detail).not.toContain('Thực nhận'); expect(refunded.detail).toContain('Sai tài khoản'); expect(refunded.detail).toContain('hoàn lại');
});
it('identifies affiliate receipts accurately rather than inventing referral cash rewards', () => {
  expect(userWalletActivity({ ...entry, type: 'AFFILIATE_TRANSFER_CREDIT' }).title).toBe('Nhận tiền từ ví Affiliate');
});
it('labels recovered affiliate funds as an outgoing recovery rather than a customer refund', () => {
  expect(userWalletActivity({ ...entry, type: 'AFFILIATE_RECOVERY_DEBIT', direction: 'OUT', amount: -100000 })).toMatchObject({
    title: 'Thu hồi hoa hồng Affiliate', amount: '-100.000 VNĐ', incoming: false, icon: 'affiliate',
  });
});
