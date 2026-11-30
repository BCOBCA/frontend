export type ReturnWindow = { orderId: string; deliveredAt: string | null; returnDeadline: string | null; canRequestReturn: boolean; hasReturnRequest: boolean; serverTime: string; holdDays: number };
export function readReturnWindow(value: unknown): ReturnWindow {
  const v = value as ReturnWindow | null;
  const date = (d: unknown) => typeof d === 'string' && Number.isFinite(Date.parse(d));
  if (!v || typeof v.orderId !== 'string' || !v.orderId || !(v.deliveredAt === null || date(v.deliveredAt)) || !(v.returnDeadline === null || date(v.returnDeadline)) || !date(v.serverTime) || v.holdDays !== 7 || typeof v.canRequestReturn !== 'boolean' || typeof v.hasReturnRequest !== 'boolean') throw new Error('Không kiểm tra được thời hạn trả hàng. Vui lòng tải lại.');
  return v;
}
export function returnWindowRemaining(value: ReturnWindow) {
  return value.canRequestReturn ? protectionWindowRemaining(value) : 0;
}
export function protectionWindowRemaining(value: ReturnWindow) {
  if (!value.deliveredAt || !value.returnDeadline) return 0;
  const now = Date.parse(value.serverTime), delivered = Date.parse(value.deliveredAt), deadline = Date.parse(value.returnDeadline);
  return now >= delivered ? Math.max(0,deadline-now) : 0;
}
