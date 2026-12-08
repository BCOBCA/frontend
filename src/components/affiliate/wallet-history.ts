import { withdrawalMoney } from './withdrawal';

export type WalletHistoryFilter = { period: string; kind: string; search: string; page: number };
// Raw user-wallet ledger entries are a separate API from the Affiliate lifecycle view.
export type WalletHistoryEntry = { id: string; type: string; amount: number; balanceAfter: number; referenceType: string; referenceId: string; createdAt: string; referenceCode?: string; status?: string };
export type AffiliateHistoryEntry = { id: string; type: 'COMMISSION' | 'TRANSFER'; amount: number; status: 'PENDING' | 'SUCCESS' | 'FAILED'; createdAt: string; referenceCode: string; productName: string; reversedAmount: number; recoveryAmount: number };
export type WalletHistoryRow = { id: string; date: string; title: string; caption: string; code: string; amount: number; status: string; tone: 'success' | 'pending' | 'danger'; negative: boolean; posted: boolean; icon: 'commission' | 'transfer' };
export const historyPeriods = [{ value: 'all', label: 'Tất cả thời gian' }, { value: 'today', label: 'Hôm nay' }, { value: 'week', label: 'Tuần này' }, { value: 'month', label: 'Tháng này' }, { value: 'quarter', label: 'Quý này' }];
export const ledgerKinds = [{ value: 'all', label: 'Tất cả' }, { value: 'credited', label: 'Đã cộng tiền' }, { value: 'pending', label: 'Đang chờ về' }, { value: 'failed', label: 'Không thành công' }, { value: 'transfer', label: 'Chuyển về ví người dùng' }];

export function walletHistoryPath(filter: WalletHistoryFilter) {
  const params = new URLSearchParams({ page: String(filter.page), pageSize: '6', period: filter.period });
  if (filter.kind !== 'all') params.set('kind', filter.kind);
  if (filter.search.trim()) params.set('search', filter.search.trim().slice(0, 200));
  return `/affiliate/wallet-history?${params}`;
}
export function walletHistoryRow(entry: AffiliateHistoryEntry): WalletHistoryRow {
  const transfer = entry.type === 'TRANSFER', posted = entry.status === 'SUCCESS';
  const reference = entry.referenceCode || entry.id;
  const code = /^[a-f\d]{8}-[a-f\d]{4}-/i.test(reference) ? reference.slice(0, 8).toUpperCase() : reference;
  const caption = [entry.productName, entry.reversedAmount > 0 ? `Đã thu hồi ${withdrawalMoney(entry.reversedAmount)}` : '', entry.recoveryAmount > 0 ? `Đã cấn trừ ${withdrawalMoney(entry.recoveryAmount)}` : ''].filter(Boolean).join(' · ');
  return { id: entry.id, date: entry.createdAt, title: transfer ? 'Chuyển về ví người dùng' : posted ? 'Hoa hồng đã cộng' : 'Hoa hồng sản phẩm', caption, code: code.startsWith('#') ? code : `#${code}`, amount: entry.amount,
    status: entry.status === 'PENDING' ? 'Đang chờ về' : entry.status === 'FAILED' ? 'Không thành công' : transfer ? 'Đã chuyển' : 'Đã cộng tiền',
    tone: entry.status === 'PENDING' ? 'pending' : entry.status === 'FAILED' ? 'danger' : 'success', negative: entry.amount < 0, posted, icon: transfer ? 'transfer' : 'commission' };
}

export function signedHistoryMoney(amount: number) { return `${amount > 0 ? '+' : ''}${withdrawalMoney(amount)}`; }
export function formatHistoryDate(value: string) {
  const date = new Date(value);
  const day = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' }).format(date);
  const time = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Ho_Chi_Minh' }).format(date);
  return `${day} ${time}`;
}
export function historyPages(page: number, totalPages: number): (number | '…')[] {
  const pages = [...new Set([1, ...Array.from({ length: 5 }, (_, index) => page - 2 + index), totalPages])].filter(value => value > 0 && value <= totalPages).sort((a, b) => a - b);
  return pages.flatMap((value, index) => index > 0 && value - pages[index - 1] > 1 ? ['…' as const, value] : [value]);
}
