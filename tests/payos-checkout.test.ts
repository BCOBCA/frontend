import { beforeEach, expect, it, vi } from 'vitest';
import { loadPayOsCheckout, refreshPayOsCheckout, payOsCanResume, payOsCanPoll, payOsUrl } from '../src/services/payos';
import type { PayOsCheckout } from '../src/services/payos';
import { request } from '../src/services/api';
vi.mock('../src/services/api', () => ({ request: vi.fn() }));
beforeEach(() => vi.resetAllMocks());
it('requests QR display data when a reload only returns a hosted link', async () => {
  vi.mocked(request).mockResolvedValueOnce({ status: 'PENDING', orderCode: 123, checkoutUrl: 'https://pay.payos.vn/web/link', qrCode: '', amountReceived: 0 })
    .mockResolvedValueOnce({ status: 'PENDING', orderCode: 123, checkoutUrl: 'https://pay.payos.vn/web/link', qrCode: 'bank-qr', amountReceived: 0 });
  expect((await loadPayOsCheckout('order')).qrCode).toBe('bank-qr');
  expect(request).toHaveBeenCalledTimes(2);
});
it('creates QR for existing unpaid orders without requiring a session record', async () => {
  vi.mocked(request).mockResolvedValueOnce({ status: 'PENDING', orderCode: 0, checkoutUrl: '', orders: [] }).mockResolvedValueOnce({ status: 'PENDING', orderCode: 123, checkoutUrl: '', orders: [] });
  await loadPayOsCheckout('order');
  expect(request).toHaveBeenNthCalledWith(1, 'GET', '/payments/online/payos/orders/order');
  expect(request).toHaveBeenNthCalledWith(2, 'POST', '/payments/online/payos/orders/order/checkout');
});
it('polls local payment status and preserves QR in memory without querying PayOS each time', async () => {
  const known = { status: 'PENDING', orderCode: 123, checkoutGroupId: 'group', checkoutUrl: 'https://pay.payos.vn/web/link', qrCode: 'bank-qr', amountReceived: 0 } as PayOsCheckout;
  vi.mocked(request).mockResolvedValueOnce({ ...known, qrCode: '', checkoutUrl: '' });
  const result = await loadPayOsCheckout('order', known);
  expect(result.qrCode).toBe('bank-qr');expect(result.status).toBe('PENDING');expect(request).toHaveBeenCalledOnce();
  expect(request).toHaveBeenCalledWith('GET', '/payments/online/payos/orders/order');
});
it('accepts success only from backend verification, not a redirect parameter', async () => {
  vi.mocked(request).mockResolvedValueOnce({ status: 'PAID' });
  expect((await refreshPayOsCheckout('order')).status).toBe('PAID');
  expect(request).toHaveBeenLastCalledWith('POST', '/payments/online/payos/orders/order/refresh');
});
it('never reuses an old QR for a different checkout or PayOS reference', async () => {
  const known = { status: 'PENDING', orderCode: 123, checkoutGroupId: 'old-group', checkoutUrl: 'https://pay.payos.vn/web/old', qrCode: 'old-qr' } as PayOsCheckout;
  vi.mocked(request).mockResolvedValueOnce({ status: 'PENDING', orderCode: 456, checkoutGroupId: 'new-group', checkoutUrl: '', qrCode: '' })
    .mockResolvedValueOnce({ status: 'PENDING', orderCode: 456, checkoutGroupId: 'new-group', checkoutUrl: 'https://pay.payos.vn/web/new', qrCode: 'new-qr' });
  expect((await loadPayOsCheckout('new', known)).qrCode).toBe('new-qr');
  expect(request).toHaveBeenCalledTimes(2);
});
it('retains verified partial amounts in memory and removes QR after webhook marks the group paid', async () => {
  const known = { status: 'PENDING', orderCode: 123, checkoutGroupId: 'group', checkoutUrl: 'https://pay.payos.vn/web/link', qrCode: 'bank-qr', amountReceived: 30000 } as PayOsCheckout;
  vi.mocked(request).mockResolvedValueOnce({ ...known, qrCode: '', checkoutUrl: '', amountReceived: 0 });
  expect((await loadPayOsCheckout('order', known)).amountReceived).toBe(30000);
  vi.mocked(request).mockResolvedValueOnce({ ...known, status: 'PAID', qrCode: '', checkoutUrl: '', amountReceived: 200000 });
  const paid = await loadPayOsCheckout('order', known);
  expect(paid.status).toBe('PAID');expect(paid.qrCode).toBe('');expect(request).toHaveBeenCalledTimes(2);
});
it('does not create QR after an authentication or connection failure', async () => {
  vi.mocked(request).mockRejectedValueOnce({ response: { status: 401 } });
  await expect(loadPayOsCheckout('order')).rejects.toBeDefined();expect(request).toHaveBeenCalledTimes(1);
});
it('only opens the genuine HTTPS PayOS checkout host', () => {
  expect(payOsUrl('https://pay.payos.vn/web/link')).toBe(true);
  for (const url of ['https://pay.payos.vn.evil.test', 'javascript:alert(1)', 'https://evil.test', 'http://pay.payos.vn', 'https://user@pay.payos.vn', 'https://pay.payos.vn:8443']) expect(payOsUrl(url)).toBe(false);
});
it('resumes only unpaid eligible PayOS orders and stops polling terminal or expired sessions', () => {
  expect(payOsCanResume({ paymentMethod: 'PAYOS', paymentStatus: 'UNPAID', status: 'AWAITING_PAYMENT', totalAmount: 100000 })).toBe(true);
  expect(payOsCanResume({ paymentMethod: 'PAYOS', paymentStatus: 'UNPAID', status: 'PENDING', totalAmount: 100000 })).toBe(true);
  for (const change of [{ paymentStatus: 'PAID' }, { paymentMethod: 'COD' }, { status: 'CANCELLED' }, { totalAmount: 0 }]) expect(payOsCanResume({ paymentMethod: 'PAYOS', paymentStatus: 'UNPAID', status: 'PENDING', totalAmount: 100000, ...change })).toBe(false);
  expect(payOsCanPoll({ status: 'PAID', expiresAt: new Date(Date.now() + 60000).toISOString() })).toBe(false);
  expect(payOsCanPoll({ status: 'PENDING', expiresAt: new Date(Date.now() - 1000).toISOString() })).toBe(false);
});
