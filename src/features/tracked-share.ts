export function publicShareUrl(value: string) {
  let url: URL;
  try { url = new URL(value); } catch { throw new Error('Liên kết chia sẻ không hợp lệ.'); }
  if (!value || value !== value.trim() || /[\r\n]/.test(value) || !['http:','https:'].includes(url.protocol) || url.username || url.password)
    throw new Error('Liên kết chia sẻ phải là địa chỉ website HTTP hoặc HTTPS hợp lệ.');
  if (['localhost','127.0.0.1','0.0.0.0','[::1]'].includes(url.hostname))
    throw new Error('Liên kết chưa dùng tên miền công khai. Vui lòng thử lại sau hoặc liên hệ hỗ trợ.');
  return value;
}

export type SharingTarget = { kind: 'referral' } | { kind: 'affiliate'; productId: string };
type Request = (method: 'GET' | 'POST', path: string, input?: unknown) => Promise<unknown>;
export function sharingTarget(pathname: string, service?: string): SharingTarget {
  const match = /^\/product\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/?$/i.exec(pathname);
  return match && service !== '1' ? { kind: 'affiliate', productId: match[1] } : { kind: 'referral' };
}

export async function loadTrackedShare(request: Request, target: SharingTarget) {
  const data = (target.kind === 'affiliate'
    ? await request('POST', '/affiliate/links', { productId: target.productId, program: 'v2' })
    : await request('GET', '/referrals/invitation')) as { code?: unknown; url?: unknown } | null;
  if (!data || typeof data.url !== 'string' || typeof data.code !== 'string' || !data.code.trim()) throw new Error('Không thể lấy liên kết chia sẻ có mã của bạn. Vui lòng thử lại.');
  const url = new URL(publicShareUrl(data.url));
  const parameter = target.kind === 'affiliate' ? 'aff' : 'ref';
  const path = target.kind === 'affiliate' ? `/product/${target.productId}` : '/register';
  if (url.pathname.toLowerCase() !== path.toLowerCase() || url.searchParams.getAll(parameter).length !== 1 || url.searchParams.get(parameter) !== data.code)
    throw new Error('Liên kết chia sẻ không khớp mã hoặc sản phẩm. Vui lòng thử lại.');
  return { kind: target.kind, url: data.url, code: data.code };
}
