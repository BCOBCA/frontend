import { withdrawalMoney } from '../affiliate/withdrawal';

export type UserWalletDirection = 'all' | 'in' | 'out';
export type UserWalletActivity = { id: string; type: string; direction: 'IN' | 'OUT'; amount: number; status: string; createdAt: string; referenceCode: string; feeAmount?: number | null; netAmount?: number | null; bankName: string; accountNumber: string; rejectionReason?: string };
export function userWalletHistoryPath(page = 1, pageSize = 20, direction: UserWalletDirection = 'all', search = '') {
  const query = new URLSearchParams({ page: String(page), pageSize: String(pageSize), direction });
  if (search.trim()) query.set('search', search.trim().slice(0, 200));
  return `/wallet/history?${query}`;
}
const statusLabels: Record<string, string> = { SUCCESS: 'Thành công', PAID: 'Hoàn thành', PENDING: 'Chờ xác nhận', APPROVED: 'Đã xác nhận', REFUNDED: 'Đã từ chối', REJECTED: 'Đã từ chối' };
export function userWalletActivity(entry: UserWalletActivity) {
  const withdrawal = entry.type === 'WITHDRAWAL';
  const cancelled = entry.status === 'REFUNDED' || entry.status === 'REJECTED';
  const paid = entry.status === 'PAID';
  const reference = entry.referenceCode && !/^[a-f\d]{8}-[a-f\d]{4}-/i.test(entry.referenceCode) ? ` #${entry.referenceCode}` : '';
  const title = entry.type === 'REFUND_CREDIT' ? `Hoàn tiền đơn hàng${reference}` : entry.type === 'ORDER_DEBIT' ? `Thanh toán đơn hàng${reference}`
    : entry.type === 'AFFILIATE_TRANSFER_CREDIT' ? 'Nhận tiền từ ví Affiliate' : entry.type === 'AFFILIATE_RECOVERY_DEBIT' ? 'Thu hồi hoa hồng Affiliate' : withdrawal ? paid ? 'Rút tiền về ngân hàng' : 'Yêu cầu rút tiền'
      : entry.type === 'WITHDRAWAL_RELEASE' ? 'Hoàn lại tiền rút' : entry.direction === 'IN' ? 'Tiền vào ví' : 'Tiền ra khỏi ví';
  const bank = withdrawal ? [entry.bankName, entry.accountNumber].filter(Boolean).join(' · ') : '';
  const terms = withdrawal && !cancelled && entry.feeAmount != null && entry.netAmount != null
    ? `Phí ${entry.feeAmount ? withdrawalMoney(entry.feeAmount) : 'miễn phí'} · ${paid ? 'Thực nhận' : 'Dự kiến nhận'} ${withdrawalMoney(entry.netAmount)}` : '';
  const reason = entry.rejectionReason ? `Lý do từ chối: ${entry.rejectionReason}. ` : '';
  const detail = entry.status === 'REFUNDED' ? `${reason}Tiền giữ cho yêu cầu rút đã hoàn lại vào ví.` : entry.status === 'REJECTED' ? `${reason}Yêu cầu rút không được thực hiện.` : terms;
  return { title, bank, detail, incoming: entry.direction === 'IN', cancelled,
    amount: cancelled ? withdrawalMoney(Math.abs(entry.amount)) : `${entry.amount > 0 ? '+' : ''}${withdrawalMoney(entry.amount)}`,
    status: statusLabels[entry.status] ?? 'Chưa xác định',
    tone: entry.status === 'PENDING' || entry.status === 'APPROVED' ? 'pending' as const : entry.status === 'SUCCESS' || entry.status === 'PAID' ? 'success' as const : 'neutral' as const,
    icon: withdrawal || entry.type.startsWith('WITHDRAWAL_') ? 'withdrawal' as const : entry.type === 'ORDER_DEBIT' ? 'payment' as const : entry.type === 'AFFILIATE_TRANSFER_CREDIT' || entry.type === 'AFFILIATE_RECOVERY_DEBIT' ? 'affiliate' as const : 'refund' as const };
}
