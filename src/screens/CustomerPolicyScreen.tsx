import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react-native';
import { Empty, Page } from '../components/common/ui';
import { PolicyDocumentContent } from '../components/policies/PolicyDocumentContent';
import { getCustomerPolicy } from '../features/customer-policies';
import { parsePolicyBlocks } from '../features/policy-document';
import { colors } from '../theme';

export default function CustomerPolicyScreen({ slug }: { slug: string }) {
  const policy = getCustomerPolicy(slug);
  const [open, setOpen] = useState<string[]>(() => policy ? policy.chapters.slice(0, slug === 'terms' ? 1 : policy.chapters.length).map(chapter => chapter.id) : []);
  if (!policy) return <Page title="Chính sách" back><Empty text="Không tìm thấy chính sách." /></Page>;
  const allOpen = open.length === policy.chapters.length;
  const articleCount = policy.chapters.reduce((count, chapter) => count + (chapter.markdown.match(/^### /gm)?.length ?? 0), 0);
  return <Page title={policy.title} back bodyStyle={s.container}>
    <View style={s.intro}><View style={s.icon}><BookOpen size={25} color={colors.primary} /></View><View style={s.introText}><Text style={s.title}>{policy.title}</Text><Text style={s.meta}>Phiên bản {policy.version} · {policy.chapters.length} chương · {articleCount} điều</Text><Text style={s.meta}>Dành cho người dùng trên sàn thương mại điện tử</Text></View></View>
    <View style={s.toolbar}><Text style={s.toolbarTitle}>Nội dung chính sách</Text><Pressable accessibilityRole="button" onPress={() => setOpen(allOpen ? [] : policy.chapters.map(chapter => chapter.id))} style={s.expand}><Text style={s.link}>{allOpen ? 'Thu gọn tất cả' : 'Mở tất cả'}</Text>{allOpen ? <ChevronUp size={15} color={colors.primary} /> : <ChevronDown size={15} color={colors.primary} />}</Pressable></View>
    {policy.chapters.map(chapter => {
      const expanded = open.includes(chapter.id);
      return <View key={chapter.id} style={s.chapter}>
        <View accessibilityRole="header" {...(Platform.OS === 'web' ? { 'aria-level': 2 } : {})}><Pressable accessibilityRole="button" accessibilityLabel={chapter.title} accessibilityState={{ expanded }} onPress={() => setOpen(current => expanded ? current.filter(value => value !== chapter.id) : [...current, chapter.id])} style={({ pressed }) => [s.chapterButton, pressed && { backgroundColor: '#FFF1F2' }]}><Text style={s.number}>{String(chapter.number).padStart(2, '0')}</Text><Text style={s.chapterTitle}>{chapter.title}</Text>{expanded ? <ChevronUp size={18} color={colors.primary} /> : <ChevronDown size={18} color={colors.muted} />}</Pressable></View>
        {expanded && <PolicyDocumentContent blocks={parsePolicyBlocks(chapter.markdown)} />}
      </View>;
    })}
  </Page>;
}
const s = StyleSheet.create({
  container: { maxWidth: 960, padding: 12, gap: 10 }, intro: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 18, borderRadius: 12, backgroundColor: '#FFF1F2', borderWidth: 1, borderColor: '#F2DDE0' }, icon: { width: 44, height: 44, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface }, introText: { flex: 1, minWidth: 0, gap: 6 }, title: { color: colors.text, fontSize: 16, lineHeight: 24, fontWeight: '700' }, meta: { color: colors.muted, fontSize: 12, lineHeight: 19 },
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }, toolbarTitle: { color: colors.text, fontSize: 13, fontWeight: '600' }, expand: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8 }, link: { color: colors.primary, fontSize: 12, fontWeight: '600' },
  chapter: { borderRadius: 10, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, overflow: 'hidden' }, chapterButton: { minHeight: 64, flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 }, number: { color: colors.primary, backgroundColor: '#FFF1F2', borderRadius: 7, padding: 8, fontSize: 12, fontWeight: '700' }, chapterTitle: { flex: 1, minWidth: 0, fontSize: 12, lineHeight: 20, fontWeight: '700', color: colors.text },
});
