import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import { CheckoutVoucherPicker } from '../src/components/checkout/CheckoutVoucherPicker';
import type { CheckoutVoucher } from '../src/types/api';
const state = vi.hoisted(() => ({ actions: {} as Record<string, () => void> }));
vi.mock('react-native', () => {
  const Container = ({ children }: { children?: React.ReactNode }) => <div>{children}</div>;
  return { View: Container, Text: Container, StyleSheet: { create: (v: unknown) => v }, Pressable: ({ children, accessibilityLabel, onPress, disabled }: { children?: React.ReactNode; accessibilityLabel: string; onPress: () => void; disabled?: boolean }) => { if (!disabled) state.actions[accessibilityLabel] = onPress; return <button disabled={disabled}>{children}</button>; } };
});
vi.mock('lucide-react-native', () => ({ Circle: () => null, CircleCheck: () => null, TicketPercent: () => null, Truck: () => null, Sparkles: () => null }));
vi.mock('../src/components/common/ui', () => ({ Status: () => null }));
beforeEach(() => { state.actions = {}; });
const voucher = (code: string, discountType = 'FIXED', isEligible = true): CheckoutVoucher => ({ id: code, code, name: `Ưu đãi ${code}`, description: '', discountType, discountValue: 100000, maxDiscount: 100000, minOrderAmount: 100000, expiresAt: '2027-01-01', discountAmount: 100000, isEligible, reason: isEligible ? null : 'Voucher đã hết hạn' });
it('shows only the selected store scope and preserves independent selection callbacks', () => {
  const onSelect = vi.fn();
  const html = renderToStaticMarkup(<CheckoutVoucherPicker category="store:a" vouchers={[{ ...voucher('SHOP-A'), storeId: 'a' }, { ...voucher('SHOP-B'), storeId: 'b' }, voucher('PLATFORM')]} selectedCodes={[]} onSelect={onSelect} />);
  expect(html).toContain('SHOP-A'); expect(html).not.toContain('SHOP-B'); expect(html).not.toContain('PLATFORM');
  state.actions['Chọn voucher SHOP-A'](); expect(onSelect).toHaveBeenCalledWith('store:a', 'SHOP-A');
});
it('shows both categories, actual savings, selected counts and unavailable reasons', () => {
  const html = renderToStaticMarkup(<CheckoutVoucherPicker vouchers={[voucher('SAVE'), voucher('SHIP', 'SHIPPING'), voucher('EXPIRED', 'FIXED', false)]} selectedCodes={['SAVE', 'SHIP']} onSelect={vi.fn()} />);
  for (const text of ['Voucher sàn', 'Voucher vận chuyển', 'SAVE', 'SHIP', '100.000 VNĐ', 'Voucher đã hết hạn', '1/1']) expect(html).toContain(text);
  expect(state.actions['Chọn voucher EXPIRED']).toBeUndefined();
});
it('changes only the requested category without duplicate headings or an automatic selection button', () => {
  const onSelect = vi.fn();
  const html = renderToStaticMarkup(<CheckoutVoucherPicker vouchers={[voucher('SAVE')]} selectedCodes={[]} onSelect={onSelect} />);
  state.actions['Chọn voucher SAVE'](); expect(onSelect).toHaveBeenCalledWith('product', 'SAVE');
  state.actions['Không dùng voucher vận chuyển'](); expect(onSelect).toHaveBeenCalledWith('shipping', null);
  expect(html).not.toContain('Voucher của bạn');
  expect(html).not.toContain('Mỗi shop một mã riêng');
  expect(html).not.toContain('Tự chọn giảm nhiều nhất');
  expect(state.actions['Tự chọn giảm nhiều nhất']).toBeUndefined();
});
it('prevents changes while a preview or order is pending', () => {
  renderToStaticMarkup(<CheckoutVoucherPicker vouchers={[voucher('SAVE')]} selectedCodes={[]} disabled onSelect={vi.fn()} />);
  expect(Object.keys(state.actions)).toHaveLength(0);
});

it.each([
  ['product', 'Voucher sàn'],
  ['shipping', 'Voucher vận chuyển'],
] as const)('hides the repeated heading for an expanded %s category', (category, heading) => {
  const html = renderToStaticMarkup(<CheckoutVoucherPicker category={category} vouchers={[voucher('SAVE'), voucher('SHIP', 'SHIPPING')]} selectedCodes={['SAVE', 'SHIP']} onSelect={vi.fn()} />);
  expect(html).not.toContain(heading);
  expect(html).not.toContain('>1/1<');
  expect(html).toContain(category === 'product' ? 'SAVE' : 'SHIP');
  expect(html).toContain('Không sử dụng voucher');
});
it('hides voucher names that repeat their code while keeping savings and selection', () => {
  const code = 'RFCCD3A72130DE4418A1ED58D89F05E3F2';
  const onSelect = vi.fn();
  const html = renderToStaticMarkup(<CheckoutVoucherPicker category="product" vouchers={[{ ...voucher(code), name: code }]} selectedCodes={[code]} onSelect={onSelect} />);
  expect(html).not.toContain(code);
  expect(html).toContain('Giảm 100.000 VNĐ');
  expect(html).toContain('HSD:');
  state.actions[`Chọn voucher ${code}`]();
  expect(onSelect).toHaveBeenCalledWith('product', code);
});