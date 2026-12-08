import { Linking, Pressable, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import type { Banner } from '../../types/api';
import { homeBannerFrame } from './banner-layout';

export function HomeBanner({ banner, width }: { banner: Banner; width: number }) {
  return <Pressable accessibilityRole="button" accessibilityLabel="Xem nội dung nổi bật"
    style={{ ...homeBannerFrame(width), overflow: 'hidden' }}
    onPress={() => { if (/^https?:\/\//i.test(banner.targetUrl)) void Linking.openURL(banner.targetUrl); }}>
    <Image source={{ uri: banner.imageUrl }} accessible={false} accessibilityElementsHidden pointerEvents="none"
      style={[StyleSheet.absoluteFill, { transform: [{ scale: 1.08 }] }]} contentFit="cover" blurRadius={32} />
    <Image source={{ uri: banner.imageUrl }}
      style={StyleSheet.absoluteFill}
      contentFit="contain" />
  </Pressable>;
}
