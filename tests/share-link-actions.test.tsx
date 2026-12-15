import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import { ShareLinkActions } from '../src/components/affiliate/ShareLinkActions';

const state=vi.hoisted(()=>({actions:{} as Record<string,()=>unknown>,share:vi.fn(async()=> 'copied' as 'copied'|'shared'|'dismissed'),copy:vi.fn(async()=>true)}));
vi.mock('../src/services/sharing',()=>({sharePublicLink:state.share}));
vi.mock('expo-clipboard',()=>({setStringAsync:state.copy}));
vi.mock('../src/components/common/ui',()=>({Button:({title,onPress}:{title:string;onPress:()=>unknown})=>{state.actions[title]=onPress;return <button>{title}</button>;},Status:()=>null}));
vi.mock('react-native',()=>({StyleSheet:{create:(value:unknown)=>value},View:({children}:{children:React.ReactNode})=><div>{children}</div>,Text:({children}:{children:React.ReactNode})=><span>{children}</span>,Pressable:({children,onPress,accessibilityLabel}:{children:React.ReactNode;onPress:()=>unknown;accessibilityLabel?:string})=>{state.actions[accessibilityLabel||'Chia sẻ ngay']=onPress;return <button>{children}</button>;}}));
vi.mock('lucide-react-native',()=>({Copy:()=>null,Share2:()=>null}));
const url='https://baochibca.ankt.vn/register?ref=OWNER';
beforeEach(()=>{vi.clearAllMocks();state.actions={};});
it('offers both code copying and link copying for referrals',async()=>{
  const html=renderToStaticMarkup(<ShareLinkActions referral url={url} code="OWNER"/>);expect(html).toContain('Sao chép link');
  await state.actions['Sao chép mã giới thiệu']();expect(state.copy).toHaveBeenCalledWith('OWNER');
  await state.actions['Sao chép link']();expect(state.copy).toHaveBeenCalledWith(url);
  state.actions['Chia sẻ ngay']();expect(state.share).toHaveBeenCalledWith(url);
});
it('uses the same cross-platform sharing service for affiliate links',()=>{
  renderToStaticMarkup(<ShareLinkActions url={url}/>);state.actions['Chia sẻ link']();expect(state.share).toHaveBeenCalledWith(url);
});
