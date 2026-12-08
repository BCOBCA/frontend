import { router, useLocalSearchParams } from 'expo-router';
import { KeyboardAvoidingView, Platform, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Header } from '../src/components/common/ui';
import { ChatWorkspace } from '../src/components/chat/ChatWorkspace';
import { useAuth } from '../src/stores/auth';
import { request } from '../src/services/api';
import { colors } from '../src/theme';
import type { ChatTransport } from '../src/features/chat';
import { PrimaryTabFooter } from '../src/navigation/PrimaryTabFooter';
import { DESKTOP_HEADER_WIDTH } from '../src/navigation/tabs';

const transport: ChatTransport = (method, path, body, timeoutMs) => request(method, path, body, undefined, timeoutMs ? { timeoutMs } : undefined);
const validId = (value: unknown): value is string => typeof value === 'string' && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
export default function Messages() {
  const user = useAuth(s => s.user), { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const showFooter = width < DESKTOP_HEADER_WIDTH;
  const params = useLocalSearchParams<{ storeId?: string; conversationId?: string; productId?: string }>();
  const storeId = validId(params.storeId) ? params.storeId : undefined;
  const conversationId = validId(params.conversationId) ? params.conversationId : undefined;
  const productId = validId(params.productId) ? params.productId : undefined;
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={showFooter ? ['top', 'left', 'right'] : ['top', 'left', 'right', 'bottom']}>
    <Header title="Tin nhắn" back />
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, padding: width >= 900 ? 16 : 0 }}>
      {user ? <ChatWorkspace key={user.id} request={transport} showInboxHeader={false} initialStoreId={storeId} initialConversationId={conversationId} initialContext={productId ? { type: 'product', id: productId } : undefined} onExit={() => router.canGoBack() ? router.back() : router.replace('/member')} onShop={c => router.push({ pathname: '/dai-ly/[slug]', params: { slug: c.storeSlug } })} onContext={c => c.type === 'product' ? router.push({ pathname: '/product/[id]', params: { id: c.id } }) : c.type === 'order' ? router.push({ pathname: '/order/[id]', params: { id: c.id } }) : router.push('/promotions')} /> : <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}><Text style={{ color: colors.text }}>Đăng nhập để nhắn tin với shop</Text><Pressable onPress={() => router.push({ pathname: '/login', params: { chat: '1', ...(storeId ? { storeId } : {}), ...(productId ? { productId } : {}), ...(conversationId ? { conversationId } : {}) } })} style={{ backgroundColor: colors.primary, borderRadius: 10, paddingHorizontal: 22, paddingVertical: 12 }}><Text style={{ color: '#fff', fontWeight: '700' }}>Đăng nhập</Text></Pressable></View>}
    </KeyboardAvoidingView>
    {showFooter && <PrimaryTabFooter activeTab="member" bottomInset={insets.bottom} />}
  </SafeAreaView>;
}
