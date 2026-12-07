import type { ReferralVoucherUnit } from './history';

export type RewardHistoryType = 'MONTHLY_TOP' | 'ANNUAL_RANK';
export type ReceivedReferralVoucher = {
  receivedAt: string; month: string; periodType: RewardHistoryType; rewardType: string;
  position: number; rankName: string; name: string; voucher: ReferralVoucherUnit;
};
export const REWARD_HISTORY_PAGE_SIZE = 20;
export function rewardHistoryUrl(type: RewardHistoryType, page: number) {
  return `/referrals/reward-vouchers?periodType=${type}&page=${page}&pageSize=${REWARD_HISTORY_PAGE_SIZE}`;
}
export function rewardPeriodLabel(row: Pick<ReceivedReferralVoucher, 'periodType' | 'month' | 'rankName'>) {
  if (row.periodType === 'ANNUAL_RANK') return `Rank ${row.rankName || 'năm'} · Năm ${row.month}`;
  const [year, month] = row.month.split('-');
  return `Top 50 tháng ${Number(month)}/${year}`;
}
export function rewardDate(value: string, timeFirst = false) {
  const date = new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(value));
  const time = new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(value));
  return timeFirst ? `${time} ${date}` : `${date} · ${time}`;
}
export function remainingRewardDays(expiresAt: string, now = Date.now()) {
  return Math.max(0, Math.ceil((Date.parse(expiresAt) - now) / 86400000));
}
