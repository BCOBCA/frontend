import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { Button, Empty, Page } from '../../src/components/common/ui';
import ProgramPolicyScreen from '../../src/screens/ProgramPolicyScreen';
import AffiliatePolicyScreen from '../../src/screens/AffiliatePolicyScreen';
import AboutScreen from '../../src/screens/AboutScreen';
const content: Record<string, { title: string; body: string }> = {
  leaderboard: { title: 'Bảng xếp hạng giới thiệu', body: 'Bảng xếp hạng chưa được công bố.' },
  game: { title: 'Mini game', body: 'Hiện chưa có mini game đang diễn ra.' },
  collaboration: { title: 'Cộng tác', body: 'Sắp ra mắt' },
  contact: { title: 'Liên hệ', body: 'Sắp ra mắt' },
  policy: { title: 'Chính sách', body: 'Nội dung chính sách chưa được công bố.' },
};
function PolicyIndex() { return <Page title="Chính sách" back><View style={{ padding: 20, gap: 12 }}><Button title="Chính sách Affiliate" outline onPress={() => router.push('/info/affiliate')} /><Button title="Chính sách giới thiệu bạn bè" outline onPress={() => router.push('/info/referral')} /></View></Page>; }
export default function Information() { const { slug } = useLocalSearchParams<{ slug: string }>(); if (slug === 'about') return <AboutScreen />; if (slug === 'affiliate') return <AffiliatePolicyScreen />; if (slug === 'referral') return <ProgramPolicyScreen referral />; if (slug === 'policy') return <PolicyIndex />; const item = content[slug] ?? { title: 'Thông tin', body: 'Nội dung chưa được công bố.' }; return <Page title={item.title} back><Empty text={item.body} /></Page>; }
