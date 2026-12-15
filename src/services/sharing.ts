import { Platform, Share } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { publicShareUrl } from '../features/tracked-share';
export { publicShareUrl } from '../features/tracked-share';

export async function copyPublicLink(value: string) {
  const url = publicShareUrl(value);
  if (!await Clipboard.setStringAsync(url)) throw new Error('Không thể sao chép link. Vui lòng chọn liên kết để sao chép trực tiếp.');
}

export async function sharePublicLink(value: string): Promise<'shared' | 'copied' | 'dismissed'> {
  const url = publicShareUrl(value);
  if (Platform.OS !== 'web') {
    const result = await Share.share({ message: url, url });
    return result.action === Share.dismissedAction ? 'dismissed' : 'shared';
  }
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try { await navigator.share({ title: 'Báo chí Online BCA', url }); return 'shared'; }
    catch (error) { if (error && typeof error === 'object' && 'name' in error && error.name === 'AbortError') return 'dismissed'; }
  }
  await copyPublicLink(url);
  return 'copied';
}
