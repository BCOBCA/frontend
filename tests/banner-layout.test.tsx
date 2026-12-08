import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HomeBanner } from '../src/components/common/HomeBanner';
import { BannerCarousel } from '../src/components/common/BannerCarousel';

const state = vi.hoisted(() => ({ frames: [] as { width: number; height?: number; aspectRatio?: number }[], images: [] as { contentFit?: string; blurRadius?: number }[], carousel: {} as { height?: number }, scroll: {} as { height?: number } }));
vi.mock('react-native', () => ({
  Linking: { openURL: vi.fn() }, StyleSheet: { absoluteFill: {} },
  AppState: { currentState: 'active' }, AccessibilityInfo: {},
  Animated: { Value: class { interpolate() { return 0; } }, View: () => null },
  View: ({ children, testID, style }: { children?: React.ReactNode; testID?: string; style: typeof state.carousel }) => { if (testID === 'banner-carousel') state.carousel = style; return <div>{children}</div>; },
  ScrollView: ({ children, style }: { children?: React.ReactNode; style?: typeof state.scroll }) => { state.scroll = style ?? {}; return <div>{children}</div>; },
  Pressable: ({ children, accessibilityLabel, style }: { children?: React.ReactNode; accessibilityLabel: string; style: typeof state.frames[number] }) => { if (accessibilityLabel === 'Xem nội dung nổi bật') state.frames.push(style); return <div>{children}</div>; },
}));
vi.mock('expo-image', () => ({ Image: (props: typeof state.images[number]) => { state.images.push(props); return null; } }));
vi.mock('expo-router', () => ({ useFocusEffect: () => {} }));
const banners = ['portrait', 'landscape', 'panorama'].map(id => ({ id, imageUrl: `https://example.test/${id}.png`, targetUrl: '' }));

describe('consistent homepage banner frame', () => {
  beforeEach(() => { state.frames = []; state.images = []; state.carousel = {}; state.scroll = {}; });
  it.each([[1440, 1180, 1180 / 3], [900, 900, 300], [390, 390, 390 / 1.76]])('gives all image shapes the same frame at viewport %s', (viewport, width, height) => {
    for (const banner of banners) renderToStaticMarkup(<HomeBanner banner={banner} width={viewport} />);
    expect(state.frames).toHaveLength(3);
    for (const frame of state.frames) { expect(frame.width).toBe(width); expect(frame.height).toBeCloseTo(height); }
    const foreground = state.images.filter(image => !image.blurRadius), background = state.images.filter(image => !!image.blurRadius);
    expect(foreground).toHaveLength(3); expect(background).toHaveLength(3);
    expect(foreground.every(image => image.contentFit === 'contain')).toBe(true);
    expect(background.every(image => image.contentFit === 'cover' && image.blurRadius === 32)).toBe(true);
  });
  it('keeps the carousel and its scrolling viewport exactly as tall as each slide', () => {
    renderToStaticMarkup(<BannerCarousel banners={banners} width={1440} />);
    expect(state.carousel.height).toBeCloseTo(1180 / 3);
    expect(state.scroll.height).toBe(state.carousel.height);
    expect(state.frames.every(frame => frame.height === state.carousel.height)).toBe(true);
  });
});
