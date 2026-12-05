import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import { ReferralPeriodPicker } from '../src/components/referral/ReferralPeriodPicker';
const state = vi.hoisted(() => ({ actions: {} as Record<string, () => void> }));
vi.mock('react-native', () => ({
  View: ({ children }: React.PropsWithChildren) => <div>{children}</div>, Text: ({ children }: React.PropsWithChildren) => <span>{children}</span>,
  Modal: ({ children }: React.PropsWithChildren) => <div>{children}</div>, StyleSheet: { create: (value: unknown) => value },
  Pressable: ({ children, accessibilityLabel, accessibilityState, disabled, onPress }: React.PropsWithChildren<{ accessibilityLabel: string; accessibilityState?: { selected?: boolean }; disabled?: boolean; onPress: () => void }>) => {
    if (!disabled) state.actions[accessibilityLabel] = onPress;
    return <button aria-label={accessibilityLabel} aria-pressed={accessibilityState?.selected} disabled={disabled}>{children}</button>;
  },
}));
vi.mock('lucide-react-native', () => Object.fromEntries(['CalendarDays', 'Check', 'ChevronLeft', 'ChevronRight', 'X'].map(name => [name, () => null])));
beforeEach(() => { state.actions = {}; });
it('shows all twelve months, marks the selection and blocks future months', () => {
  const onSelect = vi.fn();
  const html = renderToStaticMarkup(<ReferralPeriodPicker mode="month" selected="2026-05" currentMonth="2026-06" onSelect={onSelect} onClose={vi.fn()} />);
  expect(html.match(/aria-label="Tháng \d{2}\/2026"/g)).toHaveLength(12);
  expect(html).toContain('aria-label="Tháng 05/2026" aria-pressed="true"');
  expect(state.actions['Tháng 07/2026']).toBeUndefined();
  expect(state.actions['Năm sau']).toBeUndefined();
  state.actions['Tháng 04/2026'](); expect(onSelect).toHaveBeenCalledWith('2026-04');
});
it('retains the rolling ten-year month boundary', () => {
  renderToStaticMarkup(<ReferralPeriodPicker mode="month" selected="2016-07" currentMonth="2026-06" onSelect={vi.fn()} onClose={vi.fn()} />);
  expect(state.actions['Tháng 05/2016']).toBeUndefined();
  expect(state.actions['Tháng 06/2016']).toBeTypeOf('function');
  expect(state.actions['Năm trước']).toBeUndefined();
});
it('shows eleven years, supports selecting a year, quick current year and close', () => {
  const onSelect = vi.fn(); const onClose = vi.fn();
  const html = renderToStaticMarkup(<ReferralPeriodPicker mode="year" selected="2024" currentMonth="2026-06" onSelect={onSelect} onClose={onClose} />);
  expect(html.match(/aria-label="Năm \d{4}"/g)).toHaveLength(11);
  expect(html).toContain('aria-label="Năm 2024" aria-pressed="true"');
  state.actions['Năm 2020'](); expect(onSelect).toHaveBeenCalledWith('2020');
  state.actions['Chọn năm hiện tại'](); expect(onSelect).toHaveBeenCalledWith('2026');
  state.actions['Đóng chọn kỳ'](); expect(onClose).toHaveBeenCalledOnce();
});
