import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { Page } from '../src/components/common/ui';

const state = vi.hoisted(() => ({ scroll: {} as Record<string, (...args: any[]) => void> }));
vi.mock('react-native', () => {
  const Container = ({ children }: { children?: React.ReactNode }) => <div>{children}</div>;
  return { View: Container, ScrollView: ({ children, ...props }: { children?: React.ReactNode }) => { state.scroll = props; return <main>{children}</main>; }, useWindowDimensions: () => ({ width: 390 }) };
});
vi.mock('react-native-safe-area-context', () => ({ SafeAreaView: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>, useSafeAreaInsets: () => ({ bottom: 0 }) }));
vi.mock('expo-router', () => ({ useSegments: () => [], Link: () => null }));
vi.mock('../src/components/common/HeaderSearchPopover', () => ({ HeaderSearchPopover: () => null }));
vi.mock('../src/navigation/PrimaryTabFooter', () => ({ PrimaryTabFooter: () => null }));
vi.mock('../src/navigation/tabs', () => ({ primaryTabs: [], DESKTOP_HEADER_WIDTH: 1024 }));
vi.mock('../src/services/use-unread-notifications', () => ({ useUnreadNotifications: () => false }));
vi.mock('../src/services/api', () => ({ errorMessage: String }));
vi.mock('../src/theme', () => ({ colors: {}, styles: {} }));
vi.mock('lucide-react-native', () => ({ ArrowLeft: () => null, Bell: () => null, Search: () => null }));

describe('Page automatic loading', () => {
  it('loads near the bottom and fills a short viewport without requiring a scroll gesture', () => {
    const load = vi.fn(); renderToStaticMarkup(<Page header={false} onEndReached={load} />);
    state.scroll.onLayout({ nativeEvent: { layout: { height: 600 } } });
    expect(load).not.toHaveBeenCalled();
    state.scroll.onContentSizeChange(390, 1600);
    expect(load).not.toHaveBeenCalled();
    state.scroll.onScroll({ nativeEvent: { contentOffset: { y: 800 } } });
    expect(load).toHaveBeenCalledOnce();
    state.scroll.onContentSizeChange(390, 2600);
    expect(load).toHaveBeenCalledOnce();
    state.scroll.onScroll({ nativeEvent: { contentOffset: { y: 0 } } });
    state.scroll.onContentSizeChange(390, 400);
    expect(load).toHaveBeenCalledTimes(2);
  });
  it('leaves ordinary pages without automatic loading handlers', () => {
    renderToStaticMarkup(<Page header={false} />);
    expect(state.scroll.onScroll).toBeUndefined(); expect(state.scroll.onContentSizeChange).toBeUndefined();
  });
});
