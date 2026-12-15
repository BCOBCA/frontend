import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import { SupportPopover } from '../src/components/common/SupportPopover';
import { SharePopup } from '../src/components/common/SharePopup';

const state = vi.hoisted(() => ({ actions: {} as Record<string, () => unknown>, disabled: {} as Record<string, boolean>, close: () => {}, encode: vi.fn(() => '<svg/>'), copy: vi.fn(async () => true), share: vi.fn(async () => ({})) }));
vi.mock('react-native', () => ({
  View: 'div', Text: 'span', ScrollView: 'div', ActivityIndicator: () => <span>Loading</span>, StyleSheet: { create: (s: unknown) => s },
  useWindowDimensions: () => ({ width: 320, height: 568 }),
  Platform: { OS: 'ios' }, Share: { share: state.share },
  Modal: ({ children, onRequestClose }: { children: React.ReactNode; onRequestClose: () => void }) => { state.close = onRequestClose; return <div role="dialog">{children}</div>; },
  Pressable: ({ children, accessibilityLabel, onPress, disabled }: { children: React.ReactNode; accessibilityLabel: string; onPress: () => unknown; disabled?: boolean }) => { state.actions[accessibilityLabel] = onPress; state.disabled[accessibilityLabel] = !!disabled; return <button disabled={disabled}>{children}</button>; },
}));
vi.mock('lucide-react-native', () => Object.fromEntries(['PhoneCall', 'MessageCircle', 'MessageSquare', 'Phone', 'Heart', 'CircleAlert', 'UsersRound', 'X', 'ExternalLink', 'UserRound', 'ShoppingBasket', 'Gift', 'ChevronsRight', 'Link2', 'Copy', 'Share2'].map(name => [name, () => null])));
vi.mock('expo-clipboard', () => ({ setStringAsync: state.copy }));
vi.mock('react-native-svg', () => ({ SvgXml: () => <svg /> }));
vi.mock('@bwip-js/generic', () => ({ toSVG: state.encode }));
beforeEach(() => { state.actions = {}; state.disabled = {}; vi.clearAllMocks(); });

it('renders five support actions without callback and delegates the selected destination', () => {
  const select = vi.fn();
  const html = renderToStaticMarkup(<SupportPopover bottom={120} onClose={vi.fn()} onSelect={select} />);
  for (const label of ['Tổng đài', 'Chat với shop', 'Sản phẩm yêu thích', 'Phản hồi và hỗ trợ', 'Về chúng tôi']) expect(html).toContain(label);
  expect(html).not.toContain('Liên hệ lại');
  state.actions['Sản phẩm yêu thích'](); expect(select).toHaveBeenCalledWith('favorites');
  state.actions['Phản hồi và hỗ trợ'](); expect(select).toHaveBeenCalledWith('feedback');
});
it('dismisses the support popover by backdrop and platform Back/Escape', () => {
  const close = vi.fn(); renderToStaticMarkup(<SupportPopover bottom={120} onClose={close} onSelect={vi.fn()} />);
  state.actions['Đóng hỗ trợ'](); state.close(); expect(close).toHaveBeenCalledTimes(2);
});
it('hides link selectors and the URL field while keeping QR, copy and sharing consistent', async () => {
  const url = 'https://bca.example/product/42';
  const html = renderToStaticMarkup(<SharePopup url={url} onClose={vi.fn()} />);
  expect(state.encode).toHaveBeenCalledWith(expect.objectContaining({ bcid: 'qrcode', text: url }));
  expect(html).not.toContain('Link rút gọn');
  expect(html).not.toContain('Link gốc');
  expect(html).not.toContain(url);
  expect(state.actions['Sao chép đường dẫn']).toBeUndefined();
  await state.actions['Copy link'](); expect(state.copy).toHaveBeenCalledWith(url);
  await state.actions['Chia sẻ ngay'](); expect(state.share).toHaveBeenCalledWith({ message: url, url });
});
it('automatically uses an available short URL for QR, copying and sharing', async () => {
  const shortUrl = 'https://bca.example/s/42';
  renderToStaticMarkup(<SharePopup url="https://bca.example/product/42" shortUrl={shortUrl} onClose={vi.fn()} />);
  expect(state.encode).toHaveBeenCalledWith(expect.objectContaining({ text: shortUrl }));
  await state.actions['Copy link'](); expect(state.copy).toHaveBeenCalledWith(shortUrl);
  await state.actions['Chia sẻ ngay'](); expect(state.share).toHaveBeenCalledWith({ message: shortUrl, url: shortUrl });
});
it('dismisses sharing with the close button and platform Back/Escape', () => {
  const close = vi.fn(); renderToStaticMarkup(<SharePopup url="https://bca.example/" onClose={close} />);
  state.actions['Đóng chia sẻ'](); state.close(); expect(close).toHaveBeenCalledTimes(2);
});
it('does not generate a QR or allow copying during loading, errors or guest login', () => {
  for (const props of [{ loading:true },{ error:'Không thể lấy link' },{ onLogin:vi.fn() }]) {
    state.encode.mockClear();
    renderToStaticMarkup(<SharePopup url="" onClose={vi.fn()} {...props}/>);
    expect(state.encode).not.toHaveBeenCalled();expect(state.disabled['Copy link']).toBe(true);expect(state.disabled['Chia sẻ ngay']).toBe(true);
  }
});
it('labels product affiliate sharing distinctly and keeps QR/copy on the exact aff link', async () => {
  const url='https://baochibca.ankt.vn/product/11111111-1111-4111-8111-111111111111?aff=OWNER-AFF';
  const html=renderToStaticMarkup(<SharePopup kind="affiliate" url={url} onClose={vi.fn()}/>);
  expect(html).toContain('Chia sẻ sản phẩm Affiliate');expect(html).not.toContain('Cả hai cùng');
  expect(state.encode).toHaveBeenCalledWith(expect.objectContaining({text:url}));await state.actions['Copy link']();expect(state.copy).toHaveBeenCalledWith(url);
});
