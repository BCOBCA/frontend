export type CheckoutPaymentMethod = 'COD' | 'WALLET' | 'PAYOS';
export type PaymentCapability = { provider: string; available: boolean; reason: string };
export type PayOsCheckout = {
  orderId: string; checkoutGroupId: string; orderCode: number; amount: number; amountReceived: number;
  status: string; checkoutUrl: string; qrCode: string; bankBin: string; accountNumber: string; accountName: string;
  description: string; expiresAt: string; canPay: boolean;
  pendingRefundAmount?: number; refundedUnallocatedAmount?: number;
  orders: { id: string; orderCode: string; amount: number; paymentStatus: string; orderStatus: string }[];
};

export function payOsUrl(value: string) {
  try { const url = new URL(value); return url.protocol === 'https:' && url.hostname === 'pay.payos.vn' && !url.username && !url.password && !url.port; }
  catch { return false; }
}
export function payOsCanResume(order: { paymentMethod?: string | null; paymentStatus: string; status: string; totalAmount: number }) {
  return order.paymentMethod === 'PAYOS' && ['UNPAID', 'PENDING', 'FAILED'].includes(order.paymentStatus) && ['AWAITING_PAYMENT', 'PENDING', 'CONFIRMED', 'READY'].includes(order.status) && order.totalAmount > 0;
}
export function payOsCanPoll(data?: { status: string; expiresAt: string }, now = Date.now()) {
  return !!data && data.status === 'PENDING' && Date.parse(data.expiresAt) > now;
}
