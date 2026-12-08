import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import { BankPicker, BankPickerDialog } from '../src/components/wallet/BankPicker';
import type { BankDirectoryEntry } from '../src/services/bank-directory';
const state = vi.hoisted(() => ({ actions: {} as Record<string, () => void>, disabled: {} as Record<string, boolean>, checked: {} as Record<string, boolean> }));
vi.mock('react-native', () => ({ StyleSheet: { create: (v: unknown) => v }, useWindowDimensions: () => ({ height: 844 }), View: 'div', Text: 'span', Modal: ({ children }: { children: React.ReactNode }) => <div>{children}</div>, TextInput: () => <input />, FlatList: ({ data, renderItem, ListEmptyComponent }: { data: BankDirectoryEntry[]; renderItem: (value: { item: BankDirectoryEntry }) => React.ReactNode; ListEmptyComponent: React.ReactNode }) => <div>{data.length ? data.map(item => <div key={item.code}>{renderItem({ item })}</div>) : ListEmptyComponent}</div>, Pressable: ({ children, accessibilityLabel, accessibilityState, disabled, onPress }: { children: React.ReactNode; accessibilityLabel: string; accessibilityState?: { checked?: boolean }; disabled?: boolean; onPress: () => void }) => { state.actions[accessibilityLabel] = onPress; state.disabled[accessibilityLabel] = !!disabled; state.checked[accessibilityLabel] = !!accessibilityState?.checked; return <button>{children}</button>; } }));
vi.mock('lucide-react-native', () => Object.fromEntries(['Check', 'ChevronDown', 'Search', 'X'].map(name => [name, () => null])));
vi.mock('../src/components/wallet/BankLogo', () => ({ BankLogo: ({ name }: { name: string }) => <span>Logo {name}</span> }));
beforeEach(() => { state.actions = {}; state.disabled = {}; state.checked = {}; });
it('shows matching bank names and logos, preserves selection and returns the actual directory entry', () => {
  const onSelect = vi.fn(), onClose = vi.fn();
  const html = renderToStaticMarkup(<BankPickerDialog value="MB bank" search="mb bank" onSearch={vi.fn()} onClose={onClose} onSelect={onSelect} />);
  expect(html).toContain('Logo MB'); expect(html).toContain('MBBank'); expect(html).toContain('Ngân hàng TMCP Quân đội'); expect(html).not.toContain('Vietcombank');
  const label = 'MBBank, Ngân hàng TMCP Quân đội'; expect(state.checked[label]).toBe(true);
  state.actions[label](); expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ code: 'MB', shortName: 'MBBank' }));
  state.actions['Đóng bộ chọn ngân hàng'](); expect(onClose).toHaveBeenCalledOnce();
});
it('provides an empty result without substituting an arbitrary bank', () => {
  const html = renderToStaticMarkup(<BankPickerDialog value="" search="nonexistentbank" onSearch={vi.fn()} onClose={vi.fn()} onSelect={vi.fn()} />);
  expect(html).toContain('Không tìm thấy ngân hàng phù hợp.'); expect(Object.keys(state.checked)).toEqual(['Đóng danh sách ngân hàng', 'Đóng bộ chọn ngân hàng']);
});
it('keeps the bank selector locked while the account is saving', () => {
  const html = renderToStaticMarkup(<BankPicker value="VCB" disabled onChange={vi.fn()} />);
  expect(html).toContain('Vietcombank'); expect(html).toContain('Logo VCB'); expect(state.disabled['Chọn ngân hàng']).toBe(true);
});
