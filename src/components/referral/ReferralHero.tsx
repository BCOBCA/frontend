import { Text, View, StyleSheet } from 'react-native';
import { Crown, Infinity as InfinityIcon, Trophy } from 'lucide-react-native';
import Svg, { Defs, LinearGradient, Stop, Path, Rect, G } from 'react-native-svg';

export function GiftArtwork({ standalone = false }: { standalone?: boolean }) {
  return <Svg width="100%" height="100%" viewBox={standalone ? '60 -10 290 200' : '0 0 350 190'} aria-hidden>
    <Defs>
      <LinearGradient id="ref-gold" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#FFF2B0" /><Stop offset=".45" stopColor="#FFD34B" /><Stop offset="1" stopColor="#ED9400" /></LinearGradient>
      <LinearGradient id="ref-box" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#FF7939" /><Stop offset=".5" stopColor="#F62A12" /><Stop offset="1" stopColor="#B80610" /></LinearGradient>
      <LinearGradient id="ref-lid" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#FFF8D7" /><Stop offset="1" stopColor="#FFC763" /></LinearGradient>
    </Defs>
    {!standalone && <><Path d="M0 163Q70 88 145 146T350 131V190H0Z" fill="#FF573C" opacity=".75" /><Path d="M0 177Q80 130 174 171T350 158V190H0Z" fill="#FF9C60" opacity=".45" /></>}
    <G transform="translate(157 40) rotate(10 70 65)">
      <Path d="M10 43h135v99Q77 157 10 139Z" fill="url(#ref-box)" stroke="#FFB64D" strokeWidth="1" /><Path d="m109 43 36-7v107l-36 7Z" fill="#B90B0D" opacity=".45" />
      <Rect x="0" y="26" width="155" height="34" rx="6" fill="url(#ref-lid)" stroke="#FFF0B1" /><Path d="M62 27h27v123l-27-2Z" fill="url(#ref-gold)" />
      <Path d="M75 25C-5 22 13-30 42-14 62-4 72 11 75 25Z" fill="url(#ref-gold)" stroke="#FFE78A" strokeWidth="2" /><Path d="M75 25c80-4 65-57 35-41-19 11-30 25-35 41Z" fill="url(#ref-gold)" stroke="#FFE78A" strokeWidth="2" />
      <Path d="M69 22C35 9 26-14 39-12 53-6 63 9 69 22Zm14 0c32-13 43-37 30-34-14 5-24 20-30 34Z" fill="#C06D00" /><Rect x="64" y="11" width="23" height="21" rx="8" fill="url(#ref-gold)" />
    </G>
    <G transform="translate(95 32) rotate(-34)"><Path d="M0 0h42v64H0V24Q16 16 0 8Z" fill="url(#ref-gold)" stroke="#FFF1A0" strokeWidth="2" /><Path d="m11 42 23-16M17 25a4 4 0 1 0 0 .1M28 44a4 4 0 1 0 0 .1" stroke="#BA220A" strokeWidth="4" fill="none" /></G>
    {[[69,24],[71,83],[326,49],[151,13]].map(([x,y]) => <Path key={x} d={`M${x} ${y-12}Q${x} ${y} ${x+12} ${y}Q${x} ${y} ${x} ${y+12}Q${x} ${y} ${x-12} ${y}Q${x} ${y} ${x} ${y-12}`} fill="#FFF3A3" />)}
  </Svg>;
}
export function ReferralHero({ wide }: { wide: boolean }) {
  return <View style={[s.hero, { paddingHorizontal: wide ? 24 : 14 }]}>
    <View pointerEvents="none" style={StyleSheet.absoluteFill}><Svg width="100%" height="100%" viewBox="0 0 1200 174" preserveAspectRatio="none" aria-hidden><Defs><LinearGradient id="ref-background" x1="0" y1="0" x2="1" y2=".3"><Stop offset="0" stopColor="#B91122" /><Stop offset=".5" stopColor="#D10B17" /><Stop offset="1" stopColor="#E51B27" /></LinearGradient></Defs><Rect width="1200" height="174" fill="url(#ref-background)" /><Path d="M400-80Q1040 0 830 90T150 195" stroke="#FF6D4F" strokeWidth="8" opacity=".12" fill="none" /><Path d="M500-70Q1110 10 880 100T150 220" stroke="#FF9765" strokeWidth="4" opacity=".1" fill="none" /></Svg></View>
    {wide && <View style={s.art}><GiftArtwork /></View>}
    <View style={{ gap: 3, maxWidth: wide ? '80%' : '100%' }}>
      <Text style={s.eyebrow}>CHƯƠNG TRÌNH GIỚI THIỆU BẠN BÈ</Text>
      <Text accessibilityRole="header" aria-level={2} style={[s.heading, { fontSize: wide ? 20 : 18, lineHeight: wide ? 26 : 24 }]}>Giới thiệu bạn bè – <Text style={{ color: '#FFDC64', fontStyle: 'italic' }}>Nhận thưởng kép</Text></Text>
      <Text style={s.subtitle}>Đua Top 50 mỗi tháng và tích lũy Rank trong năm để nhận bộ voucher giá trị lớn!</Text>
      <View style={[s.features, { gap: wide ? 16 : 10 }]}>{[
        { Icon: Trophy, title: 'Top 50 hàng tháng', detail: 'Nhận voucher hấp dẫn' },
        { Icon: Crown, title: 'Tích lũy Rank cả năm', detail: 'Nhận bộ voucher giá trị' },
        { Icon: InfinityIcon, title: 'Cơ hội không giới hạn', detail: 'Giới thiệu càng nhiều, quà càng lớn' },
      ].map(({ Icon, title, detail }) => <View key={title} style={[s.feature, !wide && { flex: 1, flexDirection: 'column', alignItems: 'flex-start', gap: 4 }]}><View style={s.coin}><Icon size={16} color="#FFF2AE" /></View><View style={{ gap: 2 }}><Text style={s.featureTitle}>{title}</Text>{wide && <Text style={s.featureDetail}>{detail}</Text>}</View></View>)}</View>
    </View>
  </View>;
}
const s = StyleSheet.create({
  hero: { backgroundColor: '#CF101C', borderRadius: 12, overflow: 'hidden', position: 'relative', paddingVertical: 12 },
  art: { position: 'absolute', right: 0, bottom: 0, width: 220, height: 130 },
  eyebrow: { color: 'white', fontSize: 10, fontWeight: '700', alignSelf: 'flex-start', backgroundColor: '#F23943', borderRadius: 14, paddingHorizontal: 10, paddingVertical: 3 },
  heading: { color: '#FFFFFF', fontWeight: '700' },
  subtitle: { color: '#FFFFFF', fontSize: 12, lineHeight: 17 },
  features: { flexDirection: 'row', gap: 22, marginTop: 5 },
  feature: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  coin: { height: 26, width: 26, borderRadius: 24, backgroundColor: '#F57800', borderWidth: 2, borderColor: '#EE6100', alignItems: 'center', justifyContent: 'center' },
  featureTitle: { color: '#FFFFFF', fontSize: 11, fontWeight: '600' },
  featureDetail: { color: '#FFFFFF', fontSize: 11 },
});
