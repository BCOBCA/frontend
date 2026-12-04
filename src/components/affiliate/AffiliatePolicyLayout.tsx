import { useRef, useState, type ComponentRef, type PropsWithChildren, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ArrowRight, BadgePercent, ChartNoAxesColumnIncreasing, ClipboardList, Info, Link2, ListChecks, MessageSquare, Percent, Plus, Share2, ShieldCheck, ShoppingCart, Wallet } from 'lucide-react-native';
import { AffiliatePolicyArt } from './AffiliatePolicyArt';
import { AffiliateLinkArt } from './AffiliateLinkArt';
import { PolicyNote, PolicyParagraphs, PolicyTable } from './PolicyContent';
import { policyDate } from './affiliate-policy-content';
import type { ProgramPolicySection } from './product-affiliate-policy';
import { Header, Status } from '../common/ui';
import { colors, money, styles as shared } from '../../theme';
import type { AffiliatePolicy } from '../../types/api';

type Props = {
  sections: readonly ProgramPolicySection[];
  policy: { data?: AffiliatePolicy; isLoading: boolean; error: unknown; refetch: () => unknown };
  variant?: 'affiliate' | 'referral';
  sectionExtras?: (index: number) => ReactNode;
};
const menuIcons = [Info, ShieldCheck, ListChecks, Share2, Link2, Percent, BadgePercent, ShoppingCart, Wallet, ClipboardList, ShieldCheck, MessageSquare];
const steps = [
  { Icon: ShoppingCart, label: 'Chọn sản phẩm' },
  { Icon: Plus, label: 'Thêm vào Sản phẩm của tôi' },
  { Icon: Share2, label: 'Lấy link và chia sẻ' },
  { Icon: Wallet, label: 'Theo dõi thu nhập' },
];

function Heading({ children }: PropsWithChildren) {
  return <View style={styles.heading}><View style={styles.headingMark} /><Text accessibilityRole="header" aria-level={2} style={styles.headingText}>{children}</Text></View>;
}

export function AffiliatePolicyLayout({ sections, policy, variant = 'affiliate', sectionExtras }: Props) {
  const referral = variant === 'referral';
  const title = referral ? 'Chính sách giới thiệu bạn bè' : 'Chính sách Affiliate';
  const flow = referral ? [{ Icon: Link2, label: 'Đăng nhập và mời bạn' }, { Icon: ListChecks, label: 'Đơn đủ điều kiện sau 7 ngày' }, { Icon: ChartNoAxesColumnIncreasing, label: 'Top tháng · Hạng trong năm' }, { Icon: BadgePercent, label: 'Nhận quà khi chốt kỳ' }] : steps;
  const { width } = useWindowDimensions(); const wide = width >= 900;
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const positions = useRef<Record<number, number>>({});
  const [active, setActive] = useState(0);
  const goTo = (index: number) => { setActive(index); scroll.current?.scrollTo({ y: positions.current[index] ?? 0, animated: true }); };
  return <SafeAreaView style={[shared.page, { backgroundColor: colors.primary }]} edges={['top', 'left', 'right']}>
    <Header title={title} back />
    <View style={styles.background}><View style={[shared.container, styles.container, { padding: wide ? 24 : 12, flexDirection: wide ? 'row' : 'column' }]}>
      <ScrollView accessibilityLabel={referral ? 'Mục lục chính sách giới thiệu bạn bè' : 'Mục lục chính sách Affiliate'} horizontal={!wide} showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false}
        style={[styles.menu, { width: wide ? 220 : '100%', maxHeight: wide ? undefined : 60 }]}
        contentContainerStyle={[styles.menuContent, { flexDirection: wide ? 'column' : 'row' }]}>
        {sections.map(([label], index) => {
          const Icon = menuIcons[index];
          return <Pressable key={label} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: active === index }} onPress={() => goTo(index)}
            style={({ pressed }) => [styles.menuItem, { backgroundColor: active === index ? colors.primary : '#FFF7F8', opacity: pressed ? .8 : 1 }]}>
            <View style={styles.menuIcon}><Icon size={20} color={active === index ? colors.surface : colors.primary} /></View>
            <Text style={[styles.menuLabel, { color: active === index ? colors.surface : colors.text }]}>{index + 1}. {label}</Text>
          </Pressable>;
        })}
      </ScrollView>
      <ScrollView ref={scroll} showsVerticalScrollIndicator={false} style={styles.content} contentContainerStyle={styles.contentContainer} scrollEventThrottle={100}
        onScroll={event => { const offset = event.nativeEvent.contentOffset.y + 28; const current = sections.map((_, index) => index).reverse().find(index => positions.current[index] != null && positions.current[index] <= offset); if (current != null) setActive(current); }}>
        <View style={[styles.hero, { minHeight: wide ? 188 : undefined }]}>
          <View style={[styles.heroCopy, { width: wide ? '64%' : '100%' }]}>
            <Text style={styles.eyebrow}>CHÍNH SÁCH CHƯƠNG TRÌNH</Text>
            <Text accessibilityRole="header" aria-level={2} style={styles.heroTitle}>{referral ? 'Giới thiệu bạn bè' : 'Chia sẻ sản phẩm'}{ '\n' }<Text style={{ color: colors.primary }}>{referral ? 'Top tháng · Hạng năm' : 'Nhận hoa hồng'}</Text></Text>
            <Text style={styles.heroDescription}>{referral ? 'Đua Top50 nhận voucher cuối tháng. Tích lũy hạng trong năm, nhận voucher cuối năm; reset vào 01/01.' : 'Shop thiết lập hoa hồng. Sàn có thể tài trợ thêm.\nTheo dõi đơn hàng và thu nhập minh bạch.'}</Text>
            <View style={styles.actions}>
              <Pressable accessibilityRole="link" accessibilityLabel={referral ? 'Tham gia giới thiệu bạn bè' : 'Khám phá sản phẩm'} onPress={() => router.push(referral ? '/leaderboard' : '/info/collaboration')} style={({ pressed }) => [styles.action, { backgroundColor: colors.primary, opacity: pressed ? .8 : 1 }]}><Text style={styles.actionText}>{referral ? 'Tham gia giới thiệu bạn bè' : 'Khám phá sản phẩm'}</Text><ArrowRight size={15} color={colors.surface} /></Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel="Xem hướng dẫn" onPress={() => goTo(2)} style={({ pressed }) => [styles.action, styles.actionOutline, { opacity: pressed ? .8 : 1 }]}><Text style={[styles.actionText, { color: colors.primary }]}>Xem hướng dẫn</Text></Pressable>
            </View>
          </View>
          <View style={wide ? styles.heroArt : styles.heroArtMobile}><AffiliatePolicyArt /></View>
        </View>
        {sections.map(([label, ...paragraphs], index) => <View key={label} onLayout={event => { positions.current[index] = index === 0 ? 0 : event.nativeEvent.layout.y; }} style={styles.panel}>
          <Heading>{index + 1}. {label}</Heading>
          {index === 0 ? <><View style={styles.overview}><View style={{ flex: 1 }}><PolicyParagraphs items={[paragraphs[0]]} emphasizeLabels /></View><View style={{ width: wide ? 126 : 74, aspectRatio: 180 / 130 }}><AffiliateLinkArt /></View></View><PolicyParagraphs items={paragraphs.slice(1)} emphasizeLabels />
            {!referral && (policy.data?.version || policy.data?.effectiveOn || policy.data?.updatedOn) && <PolicyTable headings={['Thông tin chính sách', 'Công bố']} rows={[
              ['Phiên bản', policy.data?.version || 'Chưa công bố'], ['Tình trạng', policy.data?.approvalStatus === 'APPROVED' ? 'Đã phê duyệt; áp dụng theo ngày hiệu lực' : 'Chưa phê duyệt chính thức'], ['Ngày cập nhật', policyDate(policy.data?.updatedOn)], ['Ngày hiệu lực', policyDate(policy.data?.effectiveOn)],
            ]} />}</>
            : <>{index === 2 && <View style={styles.steps}>{flow.map(({ Icon, label: step }, stepIndex) => <View key={step} style={[styles.step, { width: wide ? '25%' : '50%' }]}><View style={styles.stepIcon}><Icon size={22} color={colors.primary} /></View><Text style={styles.stepNumber}>Bước {stepIndex + 1}</Text><Text style={styles.stepLabel}>{step}</Text></View>)}</View>}<PolicyParagraphs items={paragraphs} emphasizeLabels /></>}
          {sectionExtras?.(index)}
          {!referral && index === 5 && <PolicyTable headings={['Nguồn hoa hồng', 'Giới hạn tỷ lệ']} rows={[
            ['Hoa hồng từ shop', 'Lớn hơn 0% và tối đa 15%'], ['Tài trợ từ sàn', 'Tối đa 10%, theo chương trình hợp lệ'], ['Tổng hoa hồng', 'Tối đa 25%'],
          ]} />}
          {!referral && index === 6 && <View style={styles.inlineNote}><ChartNoAxesColumnIncreasing size={17} color={colors.primary} /><Text style={[styles.body, { flex: 1, fontSize: 12, lineHeight: 19 }]}>Khoản sàn tài trợ được hiển thị riêng và không khấu trừ thêm vào tiền shop.</Text></View>}
          {!referral && index === 8 && <><Status loading={policy.isLoading} error={policy.error} retry={() => void policy.refetch()} /><PolicyTable headings={['Thông số', 'Cấu hình công bố']} rows={[
            ['Phí rút tiền', policy.data?.withdrawalFee == null ? 'Chưa công bố' : money(policy.data.withdrawalFee)],
            ['Số tiền rút tối thiểu', policy.data?.minimumWithdrawal == null ? 'Chưa công bố' : money(policy.data.minimumWithdrawal)],
            ['Thời hạn ghi nhận', policy.data?.attributionDays == null ? 'Chưa công bố' : `${policy.data.attributionDays} ngày`],
            ['Thời gian bảo vệ đơn', policy.data?.approvalHoldDays == null ? 'Chưa tải được thông số' : `${policy.data.approvalHoldDays} ngày`],
            ['Thời gian xử lý chi trả', policy.data?.paymentTime || 'Chưa công bố thời hạn cụ thể'],
          ]} /><PolicyNote>Phí và hạn mức áp dụng cho tài khoản được kiểm tra tại màn hình yêu cầu rút trước khi xác nhận. “Chưa công bố” ở đây không được hiểu là miễn phí hoặc không có hạn mức.</PolicyNote><Pressable accessibilityRole="link" onPress={() => router.push('/withdrawal')} style={styles.actions}><Text style={{ color: colors.primary, fontWeight: '700', lineHeight: 22 }}>Xem phí và hạn mức rút tiền →</Text></Pressable></>}
          {!referral && index === 11 && <><PolicyTable headings={['Thông tin hỗ trợ', 'Kênh / thông tin công bố']} rows={[
            ['Tiếp nhận', policy.data?.complaintEmail || 'Phản hồi và hỗ trợ trong tài khoản'],
            ['Thời hạn phản hồi', policy.data?.complaintResponseTime || 'Chưa công bố thời hạn cụ thể'],
            ['Đơn vị vận hành', policy.data?.operatorName || 'Chưa công bố trên trang chính sách'],
            ['Địa chỉ liên hệ', policy.data?.operatorAddress || 'Chưa công bố trên trang chính sách'],
          ]} /><Pressable accessibilityRole="link" onPress={() => router.push('/feedback')} style={styles.actions}><Text style={{ color: colors.primary, fontWeight: '700', lineHeight: 22 }}>Phản hồi và hỗ trợ →</Text></Pressable></>}
        </View>)}
      </ScrollView>
    </View></View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  background: { flex: 1, backgroundColor: '#FAFAFC' },
  container: { flex: 1, minHeight: 0, gap: 16 },
  menu: { flexGrow: 0, flexShrink: 0, backgroundColor: colors.surface, borderRadius: 12 },
  menuContent: { padding: 8, gap: 6 },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingHorizontal: 10, paddingVertical: 9, borderRadius: 6 },
  menuIcon: { width: 20, height: 20, flexShrink: 0, alignItems: 'center', justifyContent: 'center' },
  menuLabel: { flexShrink: 1, fontSize: 12, lineHeight: 18, fontWeight: '600' },
  content: { flex: 1, minWidth: 0 },
  contentContainer: { gap: 12, paddingBottom: 28 },
  hero: { backgroundColor: '#FFECEF', borderRadius: 12, overflow: 'hidden' },
  heroCopy: { padding: 20, gap: 8, zIndex: 1 },
  eyebrow: { fontSize: 10, lineHeight: 15, letterSpacing: 1, fontWeight: '700', color: colors.primary },
  heroTitle: { fontSize: 25, lineHeight: 30, fontWeight: '800', color: colors.text },
  heroDescription: { fontSize: 12, lineHeight: 19, color: colors.text },
  heroArt: { position: 'absolute', right: 0, top: 0, bottom: 0, width: '38%' },
  heroArtMobile: { position: 'absolute', top: 0, right: 0, width: 110, height: 100, opacity: .12 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingTop: 4 },
  action: { minHeight: 40, paddingHorizontal: 12, borderRadius: 7, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  actionOutline: { backgroundColor: '#FFFFFFAA', borderWidth: 1, borderColor: colors.primary },
  actionText: { color: colors.surface, fontSize: 12, fontWeight: '700' },
  panel: { backgroundColor: colors.surface, borderRadius: 10, padding: 16, gap: 10 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headingMark: { width: 3, height: 17, borderRadius: 2, backgroundColor: colors.primary },
  headingText: { flex: 1, color: colors.text, fontSize: 16, lineHeight: 23, fontWeight: '800' },
  body: { fontSize: 14, lineHeight: 23, color: colors.text },
  overview: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  steps: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 16, paddingVertical: 8 },
  step: { alignItems: 'center', gap: 5, paddingHorizontal: 6 },
  stepIcon: { width: 42, height: 38, borderRadius: 20, backgroundColor: '#FFF0F3', alignItems: 'center', justifyContent: 'center' },
  stepNumber: { fontSize: 11, lineHeight: 16, fontWeight: '800', color: colors.text },
  stepLabel: { textAlign: 'center', fontSize: 12, lineHeight: 18, color: colors.text },
  inlineNote: { flexDirection: 'row', gap: 8, padding: 10, backgroundColor: '#FFF1F3', borderRadius: 6 },
});
