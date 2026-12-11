import { request } from './api';
import { payOsUrl, type PayOsCheckout } from './payos-rules';
export { payOsUrl, payOsCanResume, payOsCanPoll } from './payos-rules';
export type { CheckoutPaymentMethod, PaymentCapability, PayOsCheckout } from './payos-rules';

// QR/bank display data stays in the current query cache, never in the database.
function displayData(current: PayOsCheckout, known?: PayOsCheckout): PayOsCheckout {
  if (!known || !(current.orderCode > 0) || current.orderCode !== known.orderCode || current.checkoutGroupId !== known.checkoutGroupId) return current;
  return { ...current, checkoutUrl: current.checkoutUrl || known.checkoutUrl,
    qrCode: current.status === 'PENDING' ? current.qrCode || known.qrCode : '',
    bankBin: current.bankBin || known.bankBin, accountNumber: current.accountNumber || known.accountNumber,
    accountName: current.accountName || known.accountName, description: current.description || known.description,
    amountReceived: Math.max(current.amountReceived ?? 0, known.amountReceived ?? 0) };
}
export async function loadPayOsCheckout(orderId: string, known?: PayOsCheckout): Promise<PayOsCheckout> {
  const path = `/payments/online/payos/orders/${encodeURIComponent(orderId)}`;
  let current = displayData(await request<PayOsCheckout>('GET', path), known);
  if (current.status === 'PENDING' && (!payOsUrl(current.checkoutUrl || '') || (!known && !current.qrCode && !current.amountReceived))) current = displayData(await request<PayOsCheckout>('POST', `${path}/checkout`), known);
  return current;
}
export async function beginPayOsCheckout(orderId: string): Promise<PayOsCheckout> {
  return request<PayOsCheckout>('POST', `/payments/online/payos/orders/${encodeURIComponent(orderId)}/checkout`);
}
export async function abandonPayOsCheckout(orderId: string): Promise<PayOsCheckout> {
  return request<PayOsCheckout>('POST', `/payments/online/payos/orders/${encodeURIComponent(orderId)}/abandon`);
}
export async function refreshPayOsCheckout(orderId: string, known?: PayOsCheckout): Promise<PayOsCheckout> {
  return displayData(await request<PayOsCheckout>('POST', `/payments/online/payos/orders/${encodeURIComponent(orderId)}/refresh`), known);
}
