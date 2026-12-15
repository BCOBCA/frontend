import { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { ChevronsRight, Copy, ExternalLink, Gift, Share2, ShoppingBasket, UserRound, X } from 'lucide-react-native';
import { toSVG } from '@bwip-js/generic';
import { SvgXml } from 'react-native-svg';
import { colors } from '../../theme';
import { copyPublicLink, publicShareUrl, sharePublicLink } from '../../services/sharing';

const red = '#FF303D';
const steps = [
  { label: 'Chia sẻ Link/\nQR giới thiệu', Icon: ExternalLink },
  { label: 'Bạn bè quét\nQR/Nhấp link', Icon: UserRound },
  { label: 'Bạn bè mua\nsản phẩm', Icon: ShoppingBasket },
  { label: 'Cả hai cùng\nnhận thưởng', Icon: Gift },
];

export function SharePopup({ url, shortUrl, onClose, kind = 'referral', loading = false, error, onRetry, onLogin }: {
  url: string; shortUrl?: string; onClose: () => void; kind?: 'referral' | 'affiliate'; loading?: boolean; error?: string; onRetry?: () => void; onLogin?: () => void;
}) {
  const { width, height } = useWindowDimensions();
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);
  const selectedUrl = shortUrl || url;
  let invalid = '';
  if (selectedUrl) { try { publicShareUrl(selectedUrl); } catch (reason) { invalid = (reason as Error).message; } }
  const ready = !!selectedUrl && !loading && !error && !invalid && !onLogin;
  const xml = useMemo(() => ready ? toSVG({ bcid: 'qrcode', text: selectedUrl, scale: 3, padding: 4 }) : '', [selectedUrl, ready]);
  const compact = height < 640;
  const qrSize = Math.max(72, Math.min(224, width - 112, height - 420));
  const copy = async () => {
    if (!ready || sending.current) return;
    sending.current = true; setBusy(true);
    setMessage(''); setFailed(false);
    try {
      await copyPublicLink(selectedUrl);
      setMessage('Đã sao chép link.');
    } catch { setFailed(true); setMessage('Không thể sao chép. Vui lòng thử lại.'); }
    finally { sending.current = false; setBusy(false); }
  };
  const share = async () => {
    if (!ready || sending.current) return;
    sending.current = true; setBusy(true);
    setMessage(''); setFailed(false);
    try {
      if (await sharePublicLink(selectedUrl) === 'copied') setMessage('Đã sao chép link. Bạn có thể dán vào Zalo, Facebook hoặc tin nhắn.');
    } catch {
      setFailed(true); setMessage('Chưa thể chia sẻ. Bạn có thể sao chép link để gửi cho bạn bè.');
    }
    finally { sending.current = false; setBusy(false); }
  };
  return <Modal transparent visible animationType="fade" onRequestClose={onClose}>
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 12, backgroundColor: '#14141E66' }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Đóng nền chia sẻ" onPress={onClose} style={StyleSheet.absoluteFill} />
      <View accessibilityViewIsModal style={{ width: '100%', maxWidth: 390, maxHeight: '100%', borderRadius: 22, backgroundColor: colors.surface, overflow: 'hidden' }}>
        <View style={{ minHeight: 64, justifyContent: 'center', paddingHorizontal: 40, borderBottomWidth: 1, borderBottomColor: '#F6F6F8' }}>
          <Text accessibilityRole="header" style={{ color: red, fontSize: 18, lineHeight: 21, fontWeight: '700', textAlign: 'center' }}>{kind === 'affiliate' ? 'Chia sẻ sản phẩm Affiliate' : 'Chia sẻ Báo Chí Online\nBCA'}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Đóng chia sẻ" onPress={onClose} style={{ position: 'absolute', top: 4, right: 4, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><X size={18} color="#858585" /></Pressable>
        </View>
        <View style={{ padding: 14, gap: compact ? 8 : 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', paddingVertical: compact ? 2 : 8 }}>
            {(kind === 'affiliate' ? steps.map((step, index) => ({ ...step, label: ['Chia sẻ Link/\nQR sản phẩm', 'Khách mở\nlink sản phẩm', 'Khách mua\nsản phẩm', 'Nhận hoa hồng\ntheo chính sách'][index] })) : steps).map(({ label, Icon }, index) => <View key={label} style={{ flex: 1, alignItems: 'center', gap: 10 }}>
              <Icon size={index >= 2 ? 24 : 21} color={red} fill={index === 1 ? red : 'none'} strokeWidth={index >= 2 ? 2 : index === 0 ? 1.8 : 1.2} aria-hidden />
              <Text style={{ fontSize: 10, lineHeight: 14, color: red, textAlign: 'center' }}>{label}</Text>
              {index < steps.length - 1 && <View style={{ position: 'absolute', right: -7, top: 4 }}><ChevronsRight size={15} color="#FF6570" strokeWidth={1.5} aria-hidden /></View>}
            </View>)}
          </View>
          {ready && <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 2 }}>
            <View style={{ padding: 5, borderWidth: 5, borderTopColor: '#FA524A', borderLeftColor: '#FA6348', borderRightColor: '#F8B858', borderBottomColor: '#F7CC64', borderRadius: 18, backgroundColor: 'white', boxShadow: '0 4px 12px #2525321A' }}>
              <View accessible accessibilityRole="image" accessibilityLabel="Mã QR chia sẻ Báo Chí Online BCA"><SvgXml xml={xml} width={qrSize} height={qrSize} /></View>
            </View>
          </View>}
          {loading && <View style={{ alignItems: 'center', gap: 8, padding: 20 }}><ActivityIndicator color={red} /><Text accessibilityLiveRegion="polite" style={{ color: colors.muted }}>Đang lấy link có mã của bạn…</Text></View>}
          {!!(error || invalid) && <Text accessibilityRole="alert" style={{ color: '#BA2835', fontSize: 13, lineHeight: 19 }}>{error || invalid}</Text>}
          {onLogin && <Pressable accessibilityRole="button" onPress={onLogin} style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: red, fontWeight: '700' }}>Đăng nhập để lấy link của bạn</Text></Pressable>}
          {!!error && onRetry && <Pressable accessibilityRole="button" disabled={loading} onPress={onRetry} style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: red, fontWeight: '600' }}>Thử lại</Text></Pressable>}
          <Text accessibilityRole={failed ? 'alert' : undefined} accessibilityLiveRegion="polite" style={{ minHeight: 32, fontSize: 12, lineHeight: 16, color: failed ? '#BA2835' : '#55565E', textAlign: 'center' }}>{message}</Text>
          {failed && ready && <Text selectable style={{ fontSize: 12, lineHeight: 18, color: colors.text }}>{selectedUrl}</Text>}
          <View style={{ flexDirection: 'row', gap: 12, marginBottom: 2 }}>
            {[{ label: 'Chia sẻ ngay', Icon: Share2 }, { label: 'Copy link', Icon: Copy }].map(({ label, Icon }) => <Pressable key={label} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !ready || busy, busy }} disabled={!ready || busy} onPress={() => label === 'Copy link' ? copy() : share()} style={({ pressed }) => ({ flex: 1, minHeight: 44, flexDirection: 'row', gap: 7, justifyContent: 'center', alignItems: 'center', backgroundColor: red, borderRadius: 7, opacity: !ready || busy ? .5 : pressed ? 0.7 : 1 })}><Icon size={17} color="white" /><Text style={{ fontSize: 13, lineHeight: 18, color: 'white', fontWeight: '600' }}>{label}</Text></Pressable>)}
          </View>
        </View>
      </View>
    </View>
  </Modal>;
}
