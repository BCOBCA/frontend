import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import { PayOsPaymentView } from '../src/components/checkout/PayOsPaymentView';
import type { PayOsCheckout } from '../src/services/payos-rules';

const state = vi.hoisted(() => ({ width: 320, qr: vi.fn() }));
vi.mock('react-native', () => ({ View: ({ children, accessibilityLabel }: { children?: React.ReactNode; accessibilityLabel?: string }) => <div aria-label={accessibilityLabel}>{children}</div>, Text: ({ children }: { children?: React.ReactNode }) => <span>{children}</span>, Pressable: ({ children }: { children?: React.ReactNode }) => <button>{children}</button>, useWindowDimensions: () => ({ width: state.width }), StyleSheet: { create: (s: unknown) => s } }));
vi.mock('react-native-svg', () => ({ SvgXml: ({ width }: { width: number }) => <svg width={width} /> }));
vi.mock('@bwip-js/generic', () => ({ toSVG: state.qr }));
vi.mock('../src/components/common/ui', () => ({ Button: ({ title }: { title: string }) => <button>{title}</button>, Status: ({ error }: { error?: unknown }) => <span>{error ? 'Lỗi kết nối' : ''}</span> }));
const now = Date.parse('2026-12-10T10:00:00Z');
const session = (overrides: Partial<PayOsCheckout> = {}): PayOsCheckout => ({ orderId: 'order', checkoutGroupId: 'group', orderCode: 123, amount: 200000, amountReceived: 0, status: 'PENDING', checkoutUrl: 'https://pay.payos.vn/web/link', qrCode: 'authenticated-bank-qr', bankBin: '970422', accountNumber: '123456', accountName: 'CUA HANG', description: 'BCA123456', expiresAt: new Date(now + 900000).toISOString(), canPay: true, orders: [{ id: 'a', orderCode: 'BCA-A', amount: 100000, paymentStatus: 'PENDING', orderStatus: 'PENDING' }, { id: 'b', orderCode: 'BCA-B', amount: 100000, paymentStatus: 'PENDING', orderStatus: 'PENDING' }], ...overrides });
const render = (data: PayOsCheckout, error?: unknown) => renderToStaticMarkup(<PayOsPaymentView now={now} data={data} error={error} onRefresh={vi.fn()} onOpen={vi.fn()} onOrders={vi.fn()} onCopy={vi.fn()} />);
beforeEach(() => { vi.clearAllMocks();state.qr.mockReturnValue('<svg/>'); });
it('keeps expired partial receipts visible with pending and completed wallet refund amounts',()=>{
  const html=render(session({amountReceived:30000,status:'CANCELLED',canPay:false,expiresAt:new Date(now-1000).toISOString(),pendingRefundAmount:20000,refundedUnallocatedAmount:10000}));
  expect(html).toContain('30.000 VNĐ');expect(html).toContain('20.000 VNĐ');expect(html).toContain('10.000 VNĐ');
  expect(html).toContain('Chờ xử lý hoàn vào ví');expect(html).toContain('Đã hoàn tiền chưa phân bổ vào ví');expect(html).not.toContain('Còn thiếu');expect(state.qr).not.toHaveBeenCalled();
});
it('renders one provider QR and combined total within a 320px screen', () => {
  const html = render(session());expect(html).toContain('200.000 VNĐ');expect(html).not.toContain('2 đơn hàng');expect(html).toContain('15:00');
  expect(state.qr).toHaveBeenCalledWith(expect.objectContaining({ text: 'authenticated-bank-qr' }));expect(html).toContain('width="192"');
  expect(html).not.toContain('PayOS');
});
it.each(['PAID', 'REVIEW', 'CANCELLED', 'EXPIRED'])('hides QR for %s even with a stale canPay flag', status => {
  const html = render(session({ status }));expect(html).not.toContain('Mã QR thanh toán');expect(state.qr).not.toHaveBeenCalled();
});
it('uses the PayOS page for a partial payment instead of showing the full-amount QR again', () => {
  const html = render(session({ amountReceived: 30000 }));expect(state.qr).not.toHaveBeenCalled();expect(html).toContain('170.000 VNĐ');expect(html).toContain('Mở trang thanh toán');
});
it('offers checkout retry rather than placed-order navigation before payment', () => {
  const html = render(session());
  expect(html).toContain('Quay lại đặt hàng');
  expect(html).not.toContain('Xem đơn hàng');
  expect(html).not.toContain('BCA-A');
  expect(html).not.toContain('Đặt hàng thành công');
});
it('only announces placement and exposes order navigation after verified payment', () => {
  const html = render(session({ status: 'PAID', canPay: false, amountReceived: 200000 }));
  expect(html).toContain('Đặt hàng thành công');
  expect(html).toContain('Xem đơn hàng');
  expect(html).toContain('Tự động mở đơn hàng sau 5 giây');
  expect(html).not.toContain('Quay lại đặt hàng');
  expect(html).not.toContain('Kiểm tra thanh toán');
  expect(html).not.toContain('PayOS');
});
it('hides QR after expiry or a failed status refresh', () => {
  expect(render(session({ expiresAt: new Date(now - 1000).toISOString() }))).toContain('đã hết hạn');
  render(session(), new Error('offline'));expect(state.qr).not.toHaveBeenCalled();
});
