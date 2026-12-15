import { useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Coins, Copy, Link, Package, Share2, TriangleAlert, X } from 'lucide-react-native';
import { colors } from '../../theme';
import { publicShareUrl } from '../../features/tracked-share';
import { copyPublicLink, sharePublicLink } from '../../services/sharing';
import { affiliateMoney, affiliatePrice, type AffiliateProduct } from './affiliate-catalog';

export function AffiliateProductSharePopup({ item, url, onClose }: { item: AffiliateProduct; url: string; onClose: () => void }) {
  const [failedImage, setFailedImage] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const sending = useRef(false);
  let invalid = '';
  try { publicShareUrl(url); } catch (reason) { invalid = (reason as Error).message; }
  const price = affiliatePrice(item).current;
  const act = async (copy: boolean) => {
    if (invalid || sending.current) return;
    sending.current = true; setBusy(true); setMessage(''); setError('');
    try {
      if (copy) { await copyPublicLink(url); setMessage('Đã sao chép link.'); }
      else if (await sharePublicLink(url) === 'copied') setMessage('Đã sao chép link. Bạn có thể dán vào Zalo, Facebook hoặc tin nhắn.');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Chưa thể chia sẻ. Vui lòng thử lại.'); }
    finally { sending.current = false; setBusy(false); }
  };
  return <Modal visible transparent animationType="fade" onRequestClose={onClose}>
    <View style={s.overlay}>
      <Pressable accessibilityRole="button" accessibilityLabel="Đóng nền chia sẻ sản phẩm" onPress={onClose} style={StyleSheet.absoluteFill} />
      <View role="dialog" accessibilityViewIsModal accessibilityLabel="Chia sẻ sản phẩm" style={s.dialog}>
        <View style={s.header}><Text accessibilityRole="header" style={s.title}>Chia sẻ sản phẩm</Text><Pressable accessibilityRole="button" accessibilityLabel="Đóng chia sẻ sản phẩm" onPress={onClose} style={s.close}><X size={18} color={colors.muted} /></Pressable></View>
        <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ gap: 14 }} keyboardShouldPersistTaps="handled">
          <View style={s.product}>
            <View style={s.photo}>{item.imageUrl && !failedImage ? <Image source={{ uri: item.imageUrl }} contentFit="contain" accessibilityLabel={item.name} onError={() => setFailedImage(true)} style={{ width: '100%', height: '100%' }} /> : <Package size={28} color={colors.muted} />}</View>
            <View style={{ flex: 1, minWidth: 0, gap: 8 }}><Text numberOfLines={3} style={s.name}>{item.name}</Text><View style={s.values}>
              {price !== null && <Text style={s.price}>{affiliateMoney(price)}</Text>}
              <View style={s.commission}><Coins size={14} color={colors.primary} aria-hidden /><Text style={s.commissionText}>Hoa hồng dự kiến: {affiliateMoney(item.estimatedCommission)}</Text></View>
            </View></View>
          </View>
          <View style={{ gap: 6 }}><Text style={s.label}>Liên kết tiếp thị</Text><View style={s.link}><Link size={16} color={colors.muted} aria-hidden /><Text selectable numberOfLines={2} style={s.url}>{url || 'Chưa có liên kết'}</Text></View></View>
          {!!invalid && <View style={s.warning}><TriangleAlert size={19} color="#C56309" aria-hidden /><View style={{ flex: 1, gap: 2 }}><Text accessibilityRole="alert" style={s.warningTitle}>Liên kết chưa sẵn sàng</Text><Text style={s.warningText}>{invalid}</Text></View></View>}
          {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
          {!!message && <Text accessibilityLiveRegion="polite" style={s.message}>{message}</Text>}
          <View style={s.actions}>
            <Pressable accessibilityRole="button" accessibilityLabel="Sao chép link" accessibilityState={{ disabled: !!invalid || busy, busy }} disabled={!!invalid || busy} onPress={() => act(true)} style={({ pressed }) => [s.action, (!!invalid || busy) && s.disabled, pressed && { opacity: .7 }]}><Copy size={16} color={invalid || busy ? colors.muted : colors.primary} /><Text style={[s.actionText, (!!invalid || busy) && { color: colors.muted }]}>Sao chép link</Text></Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Chia sẻ link" accessibilityState={{ disabled: !!invalid || busy, busy }} disabled={!!invalid || busy} onPress={() => act(false)} style={({ pressed }) => [s.action, s.primary, (!!invalid || busy) && s.disabled, pressed && { opacity: .7 }]}><Share2 size={17} color={invalid || busy ? colors.muted : 'white'} /><Text style={[s.actionText, { color: invalid || busy ? colors.muted : 'white' }]}>Chia sẻ link</Text></Pressable>
          </View>
        </ScrollView>
      </View>
    </View>
  </Modal>;
}

const s = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#17203488', padding: 12 },
  dialog: { width: '100%', maxWidth: 500, maxHeight: '90%', backgroundColor: colors.surface, borderRadius: 14, padding: 16, gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { flex: 1, fontSize: 18, lineHeight: 24, fontWeight: '700', color: colors.text },
  close: { width: 32, height: 32, justifyContent: 'center', alignItems: 'center' },
  product: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 8 },
  photo: { width: 84, height: 84, borderRadius: 7, overflow: 'hidden', backgroundColor: '#F8F8FA', alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 13, lineHeight: 19, fontWeight: '700', color: colors.text },
  values: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  price: { color: colors.primary, fontWeight: '700', fontSize: 17, lineHeight: 23 },
  commission: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#FFF0EE', borderRadius: 7, paddingHorizontal: 7, paddingVertical: 5, flexShrink: 1 },
  commissionText: { fontSize: 11, lineHeight: 16, color: colors.primary, fontWeight: '600', flexShrink: 1 },
  label: { color: colors.text, fontSize: 13, lineHeight: 19, fontWeight: '700' },
  link: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#F8F8FA', borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 9 },
  url: { flex: 1, minWidth: 0, fontSize: 12, lineHeight: 18, color: colors.text },
  warning: { flexDirection: 'row', alignItems: 'flex-start', gap: 9, padding: 10, backgroundColor: '#FFF3DA', borderRadius: 8 },
  warningTitle: { fontSize: 12, lineHeight: 18, color: '#A34C06', fontWeight: '700' },
  warningText: { fontSize: 11, lineHeight: 17, color: '#81501E' },
  error: { color: '#BA2835', fontSize: 12, lineHeight: 18 },
  message: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  actions: { flexDirection: 'row', gap: 10, paddingBottom: 1 },
  action: { flex: 1, minHeight: 40, paddingHorizontal: 6, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: colors.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  primary: { backgroundColor: colors.primary },
  disabled: { backgroundColor: '#EEEFF2', borderColor: '#EEEFF2' },
  actionText: { fontSize: 12, lineHeight: 18, fontWeight: '600', color: colors.primary },
});
