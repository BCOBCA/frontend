import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Plus, Package, Share2, Star } from 'lucide-react-native';
import { colors, money } from '../../theme';
import { affiliatePrice, type AffiliateProduct } from './affiliate-catalog';

export function AffiliateProductCard({ item, width, action = 'add', busy, disabled, onOpen, onGetLink }: { item: AffiliateProduct; width: number; action?: 'add' | 'share'; busy?: boolean; disabled?: boolean; onOpen: () => void; onGetLink: () => void }) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const price = affiliatePrice(item);
  const sharing = action === 'share';
  const unavailable = !!disabled || !!busy || (sharing ? item.affiliateStatus !== 'ACTIVE' : !!item.isAdded);
  return <View style={{ width, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 10, gap: 10 }}>
    <Pressable accessibilityRole="button" accessibilityLabel={`Xem sản phẩm: ${item.name}`} onPress={onOpen} style={{ width: '100%', aspectRatio: 1.1, alignItems: 'center', justifyContent: 'center' }}>
      {item.imageUrl && failedImage !== item.imageUrl ? <Image source={{ uri: item.imageUrl }} accessibilityLabel={item.name} contentFit="contain" onError={() => setFailedImage(item.imageUrl)} style={{ width: '100%', height: '100%' }} /> : <Package size={32} color={colors.muted} />}
      {price.discount > 0 && <View style={{ position: 'absolute', left: 0, top: 0, borderRadius: 9, backgroundColor: colors.primary, paddingHorizontal: 7, paddingVertical: 3 }}><Text style={{ color: 'white', fontSize: 10, fontWeight: '700' }}>-{price.discount}%</Text></View>}
    </Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel={`Chi tiết: ${item.name}`} onPress={onOpen}><Text numberOfLines={2} style={{ minHeight: 36, fontSize: 12, lineHeight: 18, color: colors.text, fontWeight: '600' }}>{item.name}</Text></Pressable>
    <View style={{ minHeight: 14, flexDirection: 'row', alignItems: 'center', gap: 4 }}>{item.rating !== null ? <><Star size={11} fill="#F5B321" color="#F5B321" /><Text style={{ fontSize: 10, color: colors.text }}>{item.rating.toFixed(1)} ({item.reviewCount.toLocaleString('vi-VN')})</Text></> : <Text style={{ fontSize: 10, color: colors.muted }}>Chưa có đánh giá</Text>}</View>
    <View style={{ gap: 3, marginTop: 'auto' }}>
      <Text accessibilityLabel={`Hoa hồng ước tính: ${money(item.estimatedCommission)}`} style={{ color: colors.primary, fontSize: 13, lineHeight: 19, fontWeight: '700' }}>Kiếm tới {money(item.estimatedCommission)}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', columnGap: 6, rowGap: 2 }}>
        <Text style={{ color: colors.text, fontSize: width < 190 ? 11 : 13, lineHeight: 18, fontWeight: '700' }}>{price.current === null ? 'Liên hệ' : money(price.current)}</Text>
        {price.original !== null && <Text style={{ fontSize: width < 190 ? 9 : 10, color: colors.muted, textDecorationLine: 'line-through' }}>{money(price.original)}</Text>}
      </View>
    </View>
    <Pressable accessibilityRole="button" accessibilityLabel={`${sharing ? 'Chia sẻ sản phẩm' : 'Thêm sản phẩm'}: ${item.name}`} accessibilityHint={sharing ? 'Tạo liên kết Affiliate để chia sẻ sản phẩm' : 'Lưu vào danh sách sản phẩm Affiliate cá nhân'} accessibilityState={{ disabled: unavailable, busy: !!busy }} disabled={unavailable} onPress={onGetLink} hitSlop={{ top: 6, bottom: 6 }} style={({ pressed }) => ({ minHeight: 24, alignSelf: 'stretch', paddingHorizontal: 14, backgroundColor: colors.primary, borderRadius: 7, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, opacity: unavailable ? 0.5 : pressed ? 0.65 : 1 })}>{busy ? <ActivityIndicator size="small" color="white" /> : sharing ? <Share2 size={13} color="white" /> : <Plus size={13} color="white" />}<Text style={{ color: 'white', fontSize: 11, fontWeight: '700' }}>{busy ? sharing ? 'Đang tạo link...' : 'Đang thêm...' : sharing ? 'Chia sẻ' : item.isAdded ? 'Đã thêm' : 'Thêm'}</Text></Pressable>
  </View>;
}
