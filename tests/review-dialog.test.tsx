import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import { ReviewDialog } from '../src/components/orders/ReviewDialog';
import type { ReviewDraftHandle } from '../src/services/review-batch';

const state = vi.hoisted(() => ({ close: undefined as undefined | (() => void), actions: {} as Record<string, () => void>, forms: [] as string[], handles: {} as Record<string, ReviewDraftHandle>, form: undefined as undefined | { itemId: string; batchRef?: (handle: ReviewDraftHandle) => void } }));
vi.mock('react-native', () => {
  const Box = ({ children }: { children?: React.ReactNode }) => <div>{children}</div>;
  return { Platform: { OS: 'web' }, View: Box, Text: Box, KeyboardAvoidingView: Box, ScrollView: Box,
    Modal: ({ children, onRequestClose }: { children: React.ReactNode; onRequestClose: () => void }) => { state.close = onRequestClose; return <section role="dialog">{children}</section>; },
    Pressable: ({ children, accessibilityLabel, disabled, onPress }: { children: React.ReactNode; accessibilityLabel: string; disabled?: boolean; onPress: () => void }) => { if (!disabled) state.actions[accessibilityLabel] = onPress; return <button disabled={disabled}>{children}</button>; },
  };
});
vi.mock('lucide-react-native', () => ({ X: () => null, ChevronDown: () => null, ChevronUp: () => null }));
vi.mock('../src/theme', () => ({ colors: {} }));
vi.mock('../src/components/orders/ReviewForm', () => ({ ReviewForm: (props: NonNullable<typeof state.form>) => { state.form = props; state.forms.push(props.itemId); props.batchRef?.(state.handles[props.itemId] ?? { prepare: async () => null }); return <textarea aria-label="Nội dung đánh giá" />; } }));
vi.mock('../src/components/common/ui', () => ({ Button: ({ title, onPress }: { title: string; onPress: () => void }) => { state.actions[title]=onPress; return <button>{title}</button>; } }));
const items = [{ id: 'first', productName: 'Kẹp tóc', quantity: 1, unitPrice: 20000, totalPrice: 20000 }, { id: 'second', productName: 'Áo thun', variantName: 'M', quantity: 1, unitPrice: 100000, totalPrice: 100000 }];
beforeEach(() => { state.actions = {}; state.close = undefined; state.form = undefined; state.forms = []; state.handles={}; });
it('opens the single-item editor in a modal without nested buttons', () => {
  const html = renderToStaticMarkup(<ReviewDialog items={[items[0]]} onDismiss={vi.fn()} />);
  expect(html).toContain('role="dialog"'); expect(html).toContain('Nội dung đánh giá'); expect(state.form?.itemId).toBe('first');
  let depth = 0; for (const [tag] of html.matchAll(/<\/?button\b[^>]*>/g)) { depth += tag.startsWith('</') ? -1 : 1; expect(depth).toBeLessThanOrEqual(1); }
});
it('opens every item editor by default with one save button and no product selector', () => {
  const html = renderToStaticMarkup(<ReviewDialog items={items} onDismiss={vi.fn()} />);
  expect(html).not.toContain('Chọn sản phẩm'); expect(html).toContain('Áo thun'); expect(state.forms).toEqual(['first','second']);
  expect(html.match(/<textarea/g)).toHaveLength(2); expect(html.match(/Lưu đánh giá/g)).toHaveLength(1);
  state.forms=[];
  renderToStaticMarkup(<ReviewDialog items={items} initialItemId="second" onDismiss={vi.fn()} />);
  expect(state.forms).toEqual(['first','second']);
});
it('labels reviewed products as viewing while preserving the first-review option for others', () => {
  const reviewed = { ...items[0], hasReview: true };
  expect(renderToStaticMarkup(<ReviewDialog items={[reviewed]} onDismiss={vi.fn()} />)).toContain('Xem đánh giá');
  expect(renderToStaticMarkup(<ReviewDialog items={[reviewed, items[1]]} initialItemId="second" onDismiss={vi.fn()} />)).toContain('Đánh giá sản phẩm');
});
it('offers a collapse control for every product while existing reviews stay in the list', () => {
  const html=renderToStaticMarkup(<ReviewDialog items={[{...items[0],hasReview:true},items[1]]} onDismiss={vi.fn()} />);
  expect(html.match(/<textarea/g)).toHaveLength(2);
  expect(state.actions['Thu gọn đánh giá Kẹp tóc']).toBeDefined();
  expect(state.actions['Thu gọn đánh giá Áo thun, M']).toBeDefined();
});
it('does not show a save action when all products have already been reviewed', () => {
  const html=renderToStaticMarkup(<ReviewDialog items={items.map(item=>({...item,hasReview:true}))} onDismiss={vi.fn()} />);
  expect(html).not.toContain('Lưu đánh giá'); expect(state.forms).toEqual(['first','second']);
});
it('blocks duplicate shared saves and all close actions until every request finishes', async () => {
  let complete!: () => void;
  const first=vi.fn(()=>new Promise<void>(resolve=>{complete=resolve;})), second=vi.fn(async()=>undefined);
  state.handles={first:{prepare:async()=>({save:first})},second:{prepare:async()=>({save:second})}};
  const dismiss=vi.fn(); renderToStaticMarkup(<ReviewDialog items={items} onDismiss={dismiss} />);
  state.actions['Lưu đánh giá'](); state.actions['Lưu đánh giá']();
  await vi.waitFor(()=>expect(second).toHaveBeenCalledOnce()); expect(first).toHaveBeenCalledOnce();
  state.actions['Đóng đánh giá'](); state.actions['Đóng popup đánh giá'](); state.close!(); expect(dismiss).not.toHaveBeenCalled();
  complete(); await vi.waitFor(()=>{state.close!();expect(dismiss).toHaveBeenCalledOnce();});
});
