import type { ReferralPeriodType, ReferralReward } from './program';
export type ReferralVoucherUnit = { id: string; code: string; status: string; expiresAt: string; usedAt: string | null; value: number; discountType: string; discountValue: number; maxDiscount: number | null; minOrderAmount: number };
export type ReferralRewardGrant = { id: string; type: string; status: string; name: string; value: number; quantity: number; expiresAt: string | null; vouchers: ReferralVoucherUnit[]; periodType?: ReferralPeriodType; rewards?: ReferralReward[]; totalValue?: number; issuedAt?: string | null };
export type ReferralRewardMonthEntry = { month: string; status: string; rank: number; rankName: string; rankIcon: string; rankColor: string; position: number; successfulReferrals: number; rankReward: ReferralReward | null; topReward: ReferralReward | null; topRewards?: ReferralReward[]; rankRewards?: ReferralReward[]; totalValue: number; grants: ReferralRewardGrant[]; periodType?: ReferralPeriodType };
export function referralRewardGroups(result: ReferralRewardMonthEntry) {
  const topBundle = result.topRewards ?? result.grants?.find(grant => grant.type === 'MONTHLY_TOP')?.rewards ?? (result.topReward ? [result.topReward] : []);
  return result.periodType === 'ANNUAL_RANK' ? [{ type: 'ANNUAL_RANK', title: 'Bộ voucher hạng cuối năm', rewards: result.rankRewards ?? [] }] : result.periodType === 'MONTHLY_TOP' ? [{ type: 'MONTHLY_TOP', title: 'Thưởng Top tháng', rewards: topBundle }] : [{ type: 'RANK', title: 'Thưởng hạng theo chính sách tháng cũ', rewards: result.rankReward ? [result.rankReward] : [] }, { type: 'LEADERBOARD', title: 'Thưởng Top theo chính sách tháng cũ', rewards: result.topReward ? [result.topReward] : [] }];
}
export const grantStatuses: Record<string, string> = { AWAITING_APPROVAL: 'Chờ quản trị viên duyệt trao thưởng', PENDING: 'Chờ cấp', ISSUING: 'Đang cấp', ISSUED: 'Đã cấp', FAILED: 'Đang chờ cấp lại', REVIEW_REQUIRED: 'Đang xác minh phần thưởng', REVOKED: 'Đã thu hồi' };
export function visibleReferralVoucherUnits(grant?: ReferralRewardGrant) {
  return !grant || ['AWAITING_APPROVAL', 'PENDING', 'ISSUING', 'FAILED'].includes(grant.status) ? [] : grant.vouchers ?? [];
}
export const voucherStatuses: Record<string, string> = { AVAILABLE: 'Có thể sử dụng', USED: 'Đã sử dụng', EXPIRED: 'Đã hết hạn', HELD: 'Tạm giữ để xác minh', REVOKED: 'Đã thu hồi', UNAVAILABLE: 'Chưa thể sử dụng', UPCOMING: 'Chưa đến ngày sử dụng' };
