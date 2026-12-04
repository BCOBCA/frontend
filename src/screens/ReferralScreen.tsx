import { useEffect, useRef, useState, type PropsWithChildren, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, Text, View, StyleSheet, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Award, CalendarDays, ChartNoAxesColumn, ChevronLeft, ChevronRight, CircleCheck, CircleHelp, Clock3, Gift, Info, Share2, Trophy, X } from 'lucide-react-native';
import { Button, Empty, LoginNotice, Page, Status } from '../components/common/ui';
import { ShareLinkActions } from '../components/affiliate/ShareLinkActions';
import { ReferralRankBadge } from '../components/referral/ReferralRankBadge';
import { ReferralRewards } from '../components/referral/ReferralRewards';
import { ReferralHero } from '../components/referral/ReferralHero';
import { ReferralRewardSummary } from '../components/referral/ReferralRewardSummary';
import { ReferralMonthlyLeaderboard } from '../components/referral/ReferralMonthlyLeaderboard';
import { currentReferralMonth, referralMonths, referralPeriodQuery, shiftReferralMonth, type ReferralEntry, type ReferralMe, type ReferralProgram } from '../components/referral/program';
import { request } from '../services/api';
import { useAuth } from '../stores/auth';
import { colors } from '../theme';
import type { Page as ResultPage } from '../types/api';

type Ranking = ResultPage<ReferralEntry> & { myEntry: ReferralEntry | null; periodType?: string };
function published(program?: ReferralProgram) { return !!program?.publishedAt && program.status !== 'UNPUBLISHED' && program.status !== 'DRAFT'; }
function Countdown({ program }: { program?: ReferralProgram }) {
  const [time, setTime] = useState(Date.now);
  useEffect(() => { const timer = setInterval(() => setTime(Date.now()), 1000); return () => clearInterval(timer); }, []);
  const remaining = program ? Math.max(0, Math.floor((Date.parse(program.endsAt) - time) / 1000)) : null;
  const clock = (seconds: number) => String(Math.floor(seconds)).padStart(2, '0');
  const label = remaining === null ? 'Đang tải kỳ' : program?.status === 'CLOSED' ? 'Đã chốt kỳ' : remaining === 0 ? 'Đang chờ chốt' : `Còn ${Math.floor(remaining / 86400)} ngày ${clock(remaining % 86400 / 3600)}:${clock(remaining % 3600 / 60)}:${clock(remaining % 60)}`;
  return <Text style={{ color: '#D90012', fontSize: 12, fontWeight: '600' }}>{label}</Text>;
}
function Panel({ title, icon, children }: PropsWithChildren<{ title?: string; icon?: ReactNode }>) { return <View style={s.panel}>{title && <View style={s.headingRow}>{icon}<Text accessibilityRole="header" aria-level={2} style={s.heading}>{title}</Text></View>}{children}</View>; }
function YearControls({ year, current, onChange, onPicker }: { year: string; current: string; onChange: (value: string) => void; onPicker: () => void }) { return <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}><Pressable accessibilityRole="button" accessibilityLabel="Năm trước" onPress={() => onChange(String(Number(year) - 1))} style={{ padding: 10 }}><ChevronLeft size={20} color={colors.text} /></Pressable><Pressable accessibilityRole="button" accessibilityLabel="Chọn năm hạng" onPress={onPicker} style={{ padding: 10 }}><Text style={{ fontWeight: '700', color: colors.text }}>Năm {year} ▾</Text></Pressable><Pressable accessibilityRole="button" accessibilityLabel="Năm tiếp theo" disabled={year >= current} onPress={() => onChange(String(Number(year) + 1))} style={{ padding: 10, opacity: year >= current ? .3 : 1 }}><ChevronRight size={20} color={colors.text} /></Pressable></View>; }
export default function ReferralScreen() {
  const user = useAuth(state => state.user); const { width } = useWindowDimensions(); const wide = width >= 1000;
  const [tab, setTab] = useState<'month' | 'year'>('month'); const [expanded, setExpanded] = useState(false);
  const [now, setNow] = useState(() => new Date()); const currentMonth = currentReferralMonth(now); const currentYear = currentMonth.slice(0, 4);
  const [month, setMonth] = useState(currentMonth); const [year, setYear] = useState(currentYear); const [page, setPage] = useState(1); const [picker, setPicker] = useState<'month' | 'year' | null>(null); const [rewardsOpen, setRewardsOpen] = useState(false);
  const previous = useRef({ month: currentMonth, year: currentYear });
  useEffect(() => { if (previous.current.month !== currentMonth) { if (month === previous.current.month) { setMonth(currentMonth); setPage(1); } if (year === previous.current.year) setYear(currentYear); previous.current = { month: currentMonth, year: currentYear }; } }, [currentMonth, currentYear, month, year]);
  useEffect(() => { const timer = setInterval(() => setNow(new Date()), 60000); return () => clearInterval(timer); }, []);
  const monthlyQuery = referralPeriodQuery(month, 'MONTHLY_TOP'); const annualQuery = referralPeriodQuery(year, 'ANNUAL_RANK');
  const monthly = useQuery({ queryKey: ['referral-program', 'MONTHLY_TOP', month], queryFn: () => request<ReferralProgram>('GET', `/referrals/program?${monthlyQuery}`) });
  const annual = useQuery({ queryKey: ['referral-program', 'ANNUAL_RANK', year], queryFn: () => request<ReferralProgram>('GET', `/referrals/program?${annualQuery}`) });
  const ranking = useQuery({ queryKey: ['referral-leaderboard', user?.id, 'MONTHLY_TOP', month, page], queryFn: async () => { const result = await request<Ranking>('GET', `/referrals/leaderboard?${monthlyQuery}&page=${page}&pageSize=10`); if (result.totalItems > 50 || result.items.some(entry => entry.position > 50)) throw new Error('Chưa tải được đúng bảng Top50 của tháng. Vui lòng thử lại.'); return result; } });
  const monthlyMe = useQuery({ queryKey: ['referral-me', user?.id, 'MONTHLY_TOP', month], queryFn: () => request<ReferralMe>('GET', `/referrals/me?${monthlyQuery}`), enabled: !!user });
  const annualMe = useQuery({ queryKey: ['referral-me', user?.id, 'ANNUAL_RANK', year], queryFn: () => request<ReferralMe>('GET', `/referrals/me?${annualQuery}`), enabled: !!user });
  const canShare = !!user;
  const invitation = useQuery({ queryKey: ['referral-invitation', user?.id], queryFn: () => request<{ code: string; url: string }>('GET', '/referrals/invitation'), enabled: canShare });
  const changeMonth = (value: string) => { if (value <= currentMonth) { setMonth(value); setPage(1); setPicker(null); } }; const changeYear = (value: string) => { if (value <= currentYear) { setYear(value); setPicker(null); } };
  const choices = picker === 'month' ? referralMonths(shiftReferralMonth(currentMonth, -120), currentMonth) : Array.from({ length: 11 }, (_, index) => String(Number(currentYear) - index));
  const monthLabel = month.split('-').reverse().join('/');
  return <Page title="Giới thiệu bạn bè" back footerTab="member"><View style={{ gap: 8, paddingBottom: 16 }}>
    <ReferralHero wide={wide} />
    <View style={{ paddingHorizontal: width < 600 ? 8 : 12, gap: 8 }}>
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: 8, alignItems: wide ? 'center' : 'stretch', justifyContent: 'space-between' }}>
        <View role="tablist" accessibilityLabel="Chương trình giới thiệu" style={[s.tabs, { width: wide ? '61%' : '100%' }]}>{[{ id: 'month' as const, label: 'Top 50 tháng', Icon: Trophy }, { id: 'year' as const, label: 'Xếp hạng Rank năm', Icon: ChartNoAxesColumn }].map(({ id, label, Icon }) => <Pressable key={id} role="tab" accessibilityState={{ selected: tab === id }} onPress={() => setTab(id)} style={[s.tab, { backgroundColor: tab === id ? '#E60012' : 'transparent' }]}><Icon size={24} color={tab === id ? '#FFFFFF' : '#555B75'} /><Text style={{ fontSize: width < 400 ? 13 : 15, fontWeight: tab === id ? '800' : '500', color: tab === id ? '#FFFFFF' : '#101322' }}>{label}</Text>{tab === id && <View style={s.tabPointer} />}</Pressable>)}</View>
        <Pressable accessibilityRole="link" onPress={() => router.push('/info/referral')} style={s.rules}><CircleHelp size={18} color="#E60012" /><Text style={{ color: '#B70713', fontSize: 13, fontWeight: '600' }}>Thể lệ chương trình</Text></Pressable>
      </View>
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: 8, alignItems: 'stretch' }}>
        <View style={{ flex: wide ? 1.63 : undefined, minWidth: 0 }}>
          <Panel>
            {tab === 'month' ? <>
              <View style={{ flexDirection: width < 600 ? 'column' : 'row', gap: 8, alignItems: 'stretch' }}><View style={[s.period, { flex: 1 }]}><Pressable accessibilityRole="button" accessibilityLabel="Tháng trước" onPress={() => changeMonth(shiftReferralMonth(month, -1))} style={s.arrow}><ChevronLeft size={22} color="#101322" /></Pressable><Pressable accessibilityRole="button" accessibilityLabel="Chọn tháng và năm" onPress={() => setPicker('month')} style={s.periodTitle}><CalendarDays size={21} color="#E60012" /><Text style={s.bold}>Tháng {monthLabel} ▾</Text></Pressable><Pressable accessibilityRole="button" accessibilityLabel="Tháng tiếp theo" disabled={month >= currentMonth} onPress={() => changeMonth(shiftReferralMonth(month, 1))} style={[s.arrow, { opacity: month >= currentMonth ? .3 : 1 }]}><ChevronRight size={22} color="#101322" /></Pressable></View><View style={s.countdown}><Clock3 size={17} color="#E60012" /><Countdown program={monthly.data} /></View></View>
              <Status loading={monthly.isLoading} error={monthly.error} retry={() => void monthly.refetch()} /><Status loading={ranking.isLoading} error={ranking.error} retry={() => void ranking.refetch()} />
              <View style={s.headingRow}><Trophy size={24} color="#F0AA00" fill="#FFCA36" /><Text accessibilityRole="header" aria-level={2} style={s.heading}>Top 3 tháng {monthLabel}</Text></View>
              <ReferralMonthlyLeaderboard entries={ranking.data?.items ?? []} userId={user?.id} page={page} loading={ranking.isLoading} finalized={monthly.data?.status === 'CLOSED'} />
              {!ranking.isLoading && !ranking.error && !ranking.data?.items.length && <Empty text="Chưa có thành viên đủ điều kiện vào Top50 trong tháng này." />}
              {!expanded ? <Pressable accessibilityRole="button" onPress={() => setExpanded(true)} style={s.viewAll}><Text style={{ color: '#E60012', fontSize: 15 }}>Xem đầy đủ Top 50</Text><ArrowRight size={20} color="#E60012" /></Pressable> : <View style={{ gap: 10 }}><Text style={s.muted}>Top 50 · Trang {page}/{ranking.data?.totalPages || 1}</Text>{(ranking.data?.totalPages ?? 0) > 1 && <View style={s.headingRow}><View style={{ flex: 1 }}><Button title="Trang Top trước" disabled={page <= 1} outline onPress={() => setPage(page - 1)} /></View><View style={{ flex: 1 }}><Button title="Trang Top sau" disabled={page >= (ranking.data?.totalPages ?? 0)} outline onPress={() => setPage(page + 1)} /></View></View>}</View>}
            </> : <>
              <YearControls year={year} current={currentYear} onChange={changeYear} onPicker={() => setPicker('year')} />
              <Status loading={annual.isLoading} error={annual.error} retry={() => void annual.refetch()} />
              {annual.data && <ReferralRewards program={annual.data} currentRank={annualMe.data?.rank} nextRank={annual.data.ranks.find(rank => rank.name === annualMe.data?.nextRank)?.rank} />}
            </>}
          </Panel>
        </View>
        <View style={{ flex: wide ? 1 : undefined, minWidth: 0, gap: 8 }}>
          <Panel title={`Thành tích của tôi (Rank năm ${year})`} icon={<Award size={23} color="#E60012" />}>
            {!user ? <LoginNotice /> : <><Status loading={annualMe.isLoading} error={annualMe.error} retry={() => void annualMe.refetch()} /><Status error={monthlyMe.error} retry={() => void monthlyMe.refetch()} />
              <View style={s.rankBanner}><ReferralRankBadge rank={annualMe.data?.rank ?? 0} size={44} /><Text style={{ fontSize: 22, fontWeight: '800', color: '#9B6100', flexShrink: 1 }}>{annualMe.data?.rankName ? `Hạng ${annualMe.data.rankName}` : 'Chưa có hạng'}</Text></View>
              <View style={{ flexDirection: 'row', paddingHorizontal: 6, gap: 10 }}><View style={{ flex: 1, gap: 9 }}><Text style={s.text}>Lượt giới thiệu{`\n`}thành công hợp lệ</Text><View style={s.headingRow}><Text style={{ fontSize: 22, fontWeight: '800', color: '#101322' }}>{annualMe.data?.successfulReferrals ?? '—'} lượt</Text><CircleCheck size={23} color="#12B83D" /></View></View><View style={{ flex: .85, gap: 7, borderLeftWidth: 1, borderLeftColor: '#D5D7E0', paddingLeft: 12 }}><Text style={s.text}>Vị trí trong tháng{`\n`}{monthLabel}</Text><View style={s.position}><Trophy size={23} color="#E60012" /><Text style={{ fontSize: 17, fontWeight: '800', color: '#E60012' }}>{monthlyMe.data?.position ? `Top ${monthlyMe.data.position}` : '—'}</Text></View></View></View>
            </>}
          </Panel>
          <Panel title="Mời bạn bè ngay" icon={<Share2 size={23} color="#E60012" />}>
            <Text style={s.text}>Chia sẻ mã giới thiệu cho bạn bè, khi họ đăng ký và hoàn thành đơn hàng đầu tiên thành công, bạn sẽ được ghi nhận 1 lượt giới thiệu hợp lệ.</Text>
            {!user ? <Button title="Đăng nhập để mời bạn bè" onPress={() => router.push('/login')} /> : <><Status loading={invitation.isLoading} error={invitation.error} retry={() => void invitation.refetch()} />{invitation.data && <ShareLinkActions code={invitation.data.code} url={invitation.data.url} referral />}</>}
          </Panel>
          <Panel title="Lịch sử phần thưởng" icon={<Clock3 size={24} color="#E60012" />}>
            <View>{[{ label: 'Thưởng Top tháng', detail: 'Xem lịch sử các voucher đã nhận', Icon: Trophy }, { label: 'Thưởng Rank năm', detail: 'Xem bộ voucher đã nhận theo năm', Icon: Gift }].map(({ label, detail, Icon }) => <Pressable key={label} accessibilityRole="link" onPress={() => router.push('/referral-rewards')} style={s.history}><Icon size={24} color={label === 'Thưởng Top tháng' ? '#F0AA00' : '#E60012'} /><View style={{ flex: 1, gap: 2 }}><Text style={s.bold}>{label}</Text><Text style={{ color: '#101322', fontSize: 12 }}>{detail}</Text></View><ChevronRight size={22} color="#101322" /></Pressable>)}</View>
          </Panel>
        </View>
      </View>
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: 8, alignItems: 'stretch' }}>
        <View style={{ flex: 1, minWidth: 0 }}><Panel title="Cơ cấu thưởng Top 50 hàng tháng" icon={<Trophy size={24} color="#F0AA00" fill="#FFCA36" />}><Status loading={monthly.isLoading} error={monthly.error} retry={() => void monthly.refetch()} />{monthly.data && <ReferralRewardSummary program={monthly.data} />}<Pressable accessibilityRole="button" onPress={() => { setRewardsOpen(true); }}><Text style={s.detailLink}>Xem giá trị và điều kiện voucher</Text></Pressable></Panel></View>
        <View style={{ flex: 1.35, minWidth: 0 }}><Panel title="Hạng và bộ voucher cuối năm" icon={<Gift size={24} color="#E60012" />}><Status loading={annual.isLoading} error={annual.error} retry={() => void annual.refetch()} />{annual.data && <ReferralRewardSummary program={annual.data} />}{!published(annual.data) && !annual.isLoading && <Text style={s.muted}>Chương trình hạng năm {year} chưa được công bố.</Text>}</Panel></View>
      </View>
      <Panel><View style={{ flexDirection: wide ? 'row' : 'column', gap: 16, backgroundColor: '#FFF0F3', borderRadius: 10, padding: 10 }}><View style={[s.headingRow, { alignItems: 'flex-start' }]}><Info size={26} color="#E60012" /><Text style={{ color: '#CC0012', fontSize: 17, fontWeight: '800' }}>Lưu ý chương trình</Text></View><View style={{ flex: 1, gap: 6 }}>{[
        'Một lượt giới thiệu hợp lệ: người được giới thiệu đăng ký qua mã/link, có đơn hàng đầu tiên thành công và hết thời gian bảo vệ 7 ngày.',
        'Top 50 xác định hàng tháng. Mỗi người nhận voucher theo vị trí cuối tháng và điều kiện công bố.',
        'Rank tính theo lượt hợp lệ trong năm (01/01 – 31/12). Mỗi Rank chỉ có một người; xét thứ tự năm và ngưỡng tối thiểu. Mỗi người chỉ nhận bộ voucher của hạng cao nhất đạt được.',
        'Voucher do sàn tài trợ, không quy đổi thành tiền mặt, không cộng vào ví Affiliate.',
      ].map(line => <View key={line} style={{ flexDirection: 'row', gap: 8 }}><ChevronRight size={15} color="#E60012" /><Text style={{ color: '#101322', fontSize: 12, lineHeight: 18, flex: 1 }}>{line}</Text></View>)}</View></View></Panel>
    </View>
    {rewardsOpen && <Modal transparent visible animationType="fade" onRequestClose={() => setRewardsOpen(false)}><View style={s.overlay}><View role="dialog" accessibilityViewIsModal accessibilityLabel="Chi tiết thưởng Top tháng" style={s.dialog}><Text style={s.heading}>Voucher Top 50 tháng {monthLabel}</Text><ScrollView>{monthly.data && <ReferralRewards program={monthly.data} />}</ScrollView><Button title="Đóng phần thưởng" outline onPress={() => setRewardsOpen(false)} /></View></View></Modal>}
    {picker && <Modal transparent visible animationType="fade" onRequestClose={() => setPicker(null)}><View style={s.overlay}><View role="dialog" accessibilityViewIsModal accessibilityLabel="Chọn kỳ giới thiệu" style={[s.dialog, { maxWidth: 360 }]}><View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><Text style={s.bold}>{picker === 'month' ? 'Chọn tháng Top50' : 'Chọn năm hạng'}</Text><Pressable accessibilityRole="button" accessibilityLabel="Đóng chọn kỳ" onPress={() => setPicker(null)} style={s.arrow}><X size={22} color="#101322" /></Pressable></View><ScrollView>{choices.map(value => <Pressable accessibilityRole="button" key={value} onPress={() => picker === 'month' ? changeMonth(value) : changeYear(value)} style={{ padding: 14, backgroundColor: value === (picker === 'month' ? month : year) ? '#FFF0F2' : '#FFFFFF' }}><Text style={s.text}>{picker === 'month' ? `Tháng ${value.split('-').reverse().join('/')}` : `Năm ${value}`}</Text></Pressable>)}</ScrollView></View></View></Modal>}
  </View></Page>;
}
const s = StyleSheet.create({
  panel: { backgroundColor: '#FFFFFF', borderRadius: 10, padding: 10, gap: 8, borderWidth: 1, borderColor: '#ECEEF5', boxShadow: '0px 2px 3px rgba(25, 35, 65, 0.12)', flexGrow: 1 },
  headingRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  heading: { color: '#101322', fontSize: 15, fontWeight: '800', flexShrink: 1 },
  bold: { color: '#101322', fontSize: 14, fontWeight: '700' },
  text: { color: '#101322', fontSize: 13, lineHeight: 18 },
  muted: { color: '#666B7B', fontSize: 12, lineHeight: 18 },
  tabs: { flexDirection: 'row', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DEE1EC', borderRadius: 10 },
  tab: { flex: 1, minHeight: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 9, position: 'relative' },
  tabPointer: { position: 'absolute', bottom: -6, width: 12, height: 12, backgroundColor: '#E60012', transform: [{ rotate: '45deg' }] },
  rules: { flexDirection: 'row', gap: 7, paddingHorizontal: 12, minHeight: 36, borderWidth: 1, borderColor: '#D8DAE6', borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' },
  period: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: '#E0E2ED', borderRadius: 10 },
  periodTitle: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6 },
  arrow: { padding: 8, minWidth: 38, minHeight: 38, alignItems: 'center', justifyContent: 'center' },
  countdown: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, padding: 7, backgroundColor: '#FFF0F3', borderRadius: 10 },
  viewAll: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, minHeight: 38 },
  rankBanner: { backgroundColor: '#FFF5E2', borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, padding: 5 },
  position: { backgroundColor: '#FFE9ED', borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 5 },
  history: { borderWidth: 1, borderColor: '#E1E3ED', borderRadius: 10, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 10, paddingVertical: 6 },
  detailLink: { color: '#D60012', fontSize: 12, textDecorationLine: 'underline' },
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#11182788', padding: 20 },
  dialog: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 18, width: '100%', maxWidth: 780, maxHeight: '85%', gap: 14 },
});
