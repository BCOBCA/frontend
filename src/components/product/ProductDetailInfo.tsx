import { useState } from 'react';
import { Image } from 'expo-image';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { ProductSpecificationSection } from './ProductSpecificationSection';
import type { Brand, Product, Variant } from '../../types/api';
import { colors } from '../../theme';
import { productDescription, productSpecificationGroups } from './product-specifications';
import { ProductReviews } from './ProductReviews';
import { detailPanel } from './ProductDetailSidebar';

export function ProductDetailInfo({ product, variant, brand, wide }: { product: Product; variant?: Variant; brand?: Brand; wide: boolean }) {
  const [tab, setTab] = useState('info');
  const groups = productSpecificationGroups(product, variant, brand);
  const hasSpecifications = groups.some(group => group.rows.length);
  const description = productDescription(product);
  const tabs = [...(description ? [{ id: 'info', label: 'Mô tả' }] : []), ...(hasSpecifications ? [{ id: 'specs', label: 'Thông tin sản phẩm' }] : [])];
  const activeTab = tabs.some(item => item.id === tab) ? tab : tabs[0]?.id;
  return <View style={{ gap: 16 }}>
    {tabs.length > 0 && <View style={{ ...detailPanel, padding: 0, gap: 0 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ padding: 8, gap: 4 }}>
        {tabs.map(item => <Pressable key={item.id} accessibilityRole="tab" accessibilityLabel={item.label} aria-selected={activeTab === item.id} onPress={() => setTab(item.id)} style={{ minHeight: 34, paddingHorizontal: wide ? 22 : 14, paddingVertical: 6, borderRadius: 6, backgroundColor: activeTab === item.id ? colors.primary : colors.surface, justifyContent: 'center' }}><Text style={{ color: activeTab === item.id ? colors.surface : colors.muted, fontSize: 12, fontWeight: '600' }}>{item.label}</Text></Pressable>)}
      </ScrollView>
      <View style={{ padding: 20, gap: 22, borderTopWidth: 1, borderColor: colors.border }}>
        {activeTab === 'info' && <>
          <View style={{ flexDirection: wide ? 'row' : 'column', gap: 20 }}>
            <View style={{ flex: 1, minWidth: 0, gap: 16 }}>
              <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text }}>Mô tả sản phẩm</Text>
              {description.split(/\n\s*\n/).filter(Boolean).map((paragraph, index) => {
                const lines = paragraph.split('\n');
                const heading = lines.length > 1 && lines[0] === lines[0].toUpperCase();
                return <View key={index} style={{ gap: 8 }}>{heading && <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>{({ 'ĐẶC ĐIỂM NỔI BẬT': 'Đặc điểm nổi bật', 'SỬ DỤNG VÀ LỰA CHỌN': 'Sử dụng và lựa chọn' } as Record<string, string>)[lines[0]] ?? lines[0]}</Text>}<Text style={{ fontSize: 13, lineHeight: 22, color: index === 0 ? colors.text : colors.muted }}>{heading ? lines.slice(1).join('\n') : paragraph}</Text></View>;
              })}
            </View>
            {wide && !!product.imageUrl && <View style={{ width: 156, height: 190, borderRadius: 10, backgroundColor: '#F8F5FA', padding: 12 }}><Image source={{ uri: product.imageUrls?.[1] ?? product.imageUrl }} contentFit="contain" style={{ width: '100%', height: '100%' }} accessibilityLabel={`Góc nhìn khác của ${product.name}`} /></View>}
          </View>
        </>}
        {activeTab === 'specs' && <ProductSpecificationSection groups={groups} full onExpand={() => setTab('specs')} />}
      </View>
    </View>}
    {!product.isService && <ProductReviews productId={product.id} />}
  </View>;
}
