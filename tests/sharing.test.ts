import { beforeEach, expect, it, vi } from 'vitest';
import { copyPublicLink, sharePublicLink } from '../src/services/sharing';

const state=vi.hoisted(()=>({ os:'web',copy:vi.fn(async()=>true),nativeShare:vi.fn(async()=>({action:'sharedAction'})) }));
vi.mock('react-native',()=>({Platform:{get OS(){return state.os;}},Share:{share:state.nativeShare,dismissedAction:'dismissedAction'}}));
vi.mock('expo-clipboard',()=>({setStringAsync:state.copy}));
const url='https://baochibca.ankt.vn/register?ref=OWNER123';
beforeEach(()=>{vi.unstubAllGlobals();vi.clearAllMocks();state.os='web';state.copy.mockResolvedValue(true);state.nativeShare.mockResolvedValue({action:'sharedAction'});});
it('copies the complete production referral link when browser sharing is unavailable',async()=>{
  vi.stubGlobal('navigator',{});expect(await sharePublicLink(url)).toBe('copied');expect(state.copy).toHaveBeenCalledWith(url);
});
it('opens the browser share dialog directly without losing attribution',async()=>{
  const share=vi.fn(async()=>{});vi.stubGlobal('navigator',{share});
  const result=sharePublicLink(url);expect(share).toHaveBeenCalledWith({title:'Báo chí Online BCA',url});
  expect(await result).toBe('shared');expect(state.copy).not.toHaveBeenCalled();
});
it('does not copy or report an error when the user cancels sharing',async()=>{
  vi.stubGlobal('navigator',{share:vi.fn(async()=>{throw Object.assign(new Error(),{name:'AbortError'});})});
  expect(await sharePublicLink(url)).toBe('dismissed');expect(state.copy).not.toHaveBeenCalled();
});
it('falls back to copying on browser refusal and reports clipboard failures',async()=>{
  vi.stubGlobal('navigator',{share:vi.fn(async()=>{throw new Error('blocked');})});
  expect(await sharePublicLink(url)).toBe('copied');state.copy.mockResolvedValue(false);
  await expect(sharePublicLink(url)).rejects.toThrow(/sao chép/);
});
it('uses the native share sheet and handles native dismissal',async()=>{
  state.os='ios';expect(await sharePublicLink(url)).toBe('shared');expect(state.nativeShare).toHaveBeenCalledWith({message:url,url});
  state.nativeShare.mockResolvedValue({action:'dismissedAction'});expect(await sharePublicLink(url)).toBe('dismissed');
});
it.each(['','javascript:alert(1)','bcobca://register?ref=OWNER','https://user:password@example.test/register'])('refuses an unsafe or non-public scheme before sharing %s',async value=>{
  await expect(sharePublicLink(value)).rejects.toThrow();await expect(copyPublicLink(value)).rejects.toThrow();expect(state.copy).not.toHaveBeenCalled();expect(state.nativeShare).not.toHaveBeenCalled();
});
