import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { ChevronDown, ChevronUp, X } from 'lucide-react-native';
import { ReviewForm } from './ReviewForm';
import { Button } from '../common/ui';
import { saveReviewBatch, type ReviewDraftHandle } from '../../services/review-batch';
import { colors } from '../../theme';
import type { OrderItem } from '../../types/api';

function ReviewSection({ item, busy, register }: { item: OrderItem; busy: boolean; register: (handle: ReviewDraftHandle | null) => void }) {
  const [collapsed, setCollapsed] = useState(false);
  const label = `${item.productName}${item.variantName ? `, ${item.variantName}` : ''}`;
  const Icon = collapsed ? ChevronDown : ChevronUp;
  return <View style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 10, overflow: 'hidden' }}>
    <Pressable accessibilityRole="button" accessibilityLabel={`${collapsed ? 'Mở' : 'Thu gọn'} đánh giá ${label}`} accessibilityState={{ expanded: !collapsed, disabled: busy }} disabled={busy} onPress={() => setCollapsed(value => !value)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, minHeight: 48, backgroundColor: '#F8F8FA' }}>
      <View style={{ flex: 1, gap: 4 }}><Text style={{ fontSize: 13, lineHeight: 19, color: colors.text, fontWeight: '600' }}>{item.productName}</Text>{!!item.variantName && <Text style={{ fontSize: 12, color: colors.muted }}>{item.variantName}</Text>}</View>
      <Icon size={19} color={colors.muted} />
    </Pressable>
    <View style={{ display: collapsed ? 'none' : 'flex', padding: 10 }}>
      <ReviewForm itemId={item.id} batchRef={register} batchBusy={busy} />
    </View>
  </View>;
}

export function ReviewDialog({ items, onDismiss }: { items: OrderItem[]; initialItemId?: string; onDismiss: () => void }) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const pending = useRef(false);
  const forms = useRef(new Map<string, ReviewDraftHandle>());
  const viewing = items.length > 0 && items.every(item => item.hasReview);
  const close = () => { if (!pending.current) onDismiss(); };
  const saveAll = async () => {
    if (pending.current) return;
    pending.current = true; setBusy(true); setError(''); setNotice('');
    try {
      const handles = items.map(item => {
        const handle = forms.current.get(item.id);
        if (!handle) throw new Error('Đang tải các ô đánh giá. Vui lòng thử lại.');
        return handle;
      });
      const result = await saveReviewBatch(handles);
      if (!result.attempted) setNotice('Hãy chọn sao và nhập nội dung cho sản phẩm bạn muốn đánh giá. Các mục đã lưu sẽ không được gửi lại.');
      else if (result.failed) setError(`Đã lưu ${result.saved}/${result.attempted} đánh giá. Các mục chưa lưu giữ nguyên nội dung; bấm lưu để thử lại.`);
      else setNotice(`Đã lưu ${result.saved} đánh giá. Bạn có thể tiếp tục đánh giá các sản phẩm còn lại.`);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Chưa lưu được đánh giá. Vui lòng thử lại.'); }
    finally { pending.current = false; setBusy(false); }
  };
  return <Modal visible transparent animationType="fade" onRequestClose={close}>
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ flex: 1, padding: 16, alignItems: 'center', justifyContent: 'center' }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Đóng popup đánh giá" disabled={busy} onPress={close} style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(20,24,35,.4)' }} />
        <View accessibilityViewIsModal accessibilityLabel={viewing ? 'Xem đánh giá sản phẩm' : 'Viết đánh giá sản phẩm'} style={{ width: '100%', maxWidth: 600, maxHeight: '90%', backgroundColor: colors.surface, borderRadius: 12, overflow: 'hidden' }}>
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center', paddingLeft: 16, paddingRight: 6, paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: colors.border }}><Text accessibilityRole="header" style={{ flex: 1, color: colors.text, fontSize: 16, fontWeight: '700' }}>{viewing ? 'Xem đánh giá' : 'Đánh giá sản phẩm'}</Text><Pressable accessibilityRole="button" accessibilityLabel="Đóng đánh giá" disabled={busy} onPress={close} style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}><X size={21} color={colors.muted} /></Pressable></View>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} style={{ flexGrow: 0, flexShrink: 1 }} contentContainerStyle={{ padding: 12, gap: 10 }}>
            {!viewing && <Text style={{ fontSize: 12, lineHeight: 18, color: colors.muted }}>Đánh giá từng sản phẩm rồi bấm lưu. Có thể bỏ qua mục chưa muốn đánh giá.</Text>}
            {items.map(item => <ReviewSection key={item.id} item={item} busy={busy} register={handle => { if (handle) forms.current.set(item.id, handle); else forms.current.delete(item.id); }} />)}
          </ScrollView>
          {!viewing && <View style={{ gap: 8, padding: 12, borderTopWidth: 1, borderTopColor: colors.border }}>
            {!!error && <Text accessibilityRole="alert" style={{ color: colors.primary, fontSize: 13, lineHeight: 20 }}>{error}</Text>}
            {!!notice && <Text accessibilityLiveRegion="polite" style={{ color: colors.text, fontSize: 13, lineHeight: 20 }}>{notice}</Text>}
            <Button title={busy ? 'Đang lưu đánh giá…' : 'Lưu đánh giá'} disabled={busy} onPress={() => void saveAll()} />
          </View>}
        </View>
      </View>
    </KeyboardAvoidingView>
  </Modal>;
}
