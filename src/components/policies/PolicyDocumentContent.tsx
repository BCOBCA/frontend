import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { PolicyBlock } from '../../features/policy-document';
import { colors } from '../../theme';

export function PolicyInlineText({ value }: { value: string }) {
  return <>{value.split(/(\*\*.+?\*\*)/g).map((part, index) => part.startsWith('**') && part.endsWith('**') ? <Text key={index} style={s.bold}>{part.slice(2, -2)}</Text> : part)}</>;
}
export function PolicyDocumentContent({ blocks }: { blocks: PolicyBlock[] }) {
  return <View style={s.content}>{blocks.map((block, index) => {
    if (block.kind === 'table') return <ScrollView key={index} horizontal showsHorizontalScrollIndicator accessibilityLabel="Bảng chính sách" contentContainerStyle={s.table}><View>{block.rows.map((row, rowIndex) => <View key={rowIndex} style={[s.tableRow, rowIndex === 0 && s.tableHead]}>{row.map((cell, cellIndex) => <View key={cellIndex} style={[s.cell, cellIndex === 0 && s.firstCell]}><Text selectable style={[s.body, rowIndex === 0 && s.bold]}><PolicyInlineText value={cell} /></Text></View>)}</View>)}</View></ScrollView>;
    if (block.kind === 'heading') return <Text key={index} accessibilityRole="header" {...(Platform.OS === 'web' ? { 'aria-level': 3 } : {})} selectable style={s.article}>{block.text}</Text>;
    if (block.kind === 'item') return <View key={index} style={s.item}><Text style={[s.body, s.marker]}>{block.marker}</Text><Text selectable style={[s.body, s.itemText]}><PolicyInlineText value={block.text} /></Text></View>;
    return <Text key={index} selectable style={s.body}><PolicyInlineText value={block.text} /></Text>;
  })}</View>;
}
const s = StyleSheet.create({
  content: { padding: 18, paddingTop: 0, gap: 10 }, body: { fontSize: 13, lineHeight: 23, color: '#434550' }, bold: { fontWeight: '700' },
  article: { marginTop: 12, marginBottom: 3, color: colors.text, fontSize: 14, lineHeight: 23, fontWeight: '700' }, item: { flexDirection: 'row', gap: 9 }, marker: { minWidth: 20 }, itemText: { flex: 1, minWidth: 0 },
  table: { paddingVertical: 4 }, tableRow: { flexDirection: 'row', borderBottomWidth: 1, borderColor: colors.border }, tableHead: { backgroundColor: '#FFF1F2' }, cell: { width: 320, padding: 12, borderRightWidth: 1, borderColor: colors.border }, firstCell: { width: 220 },
});
