import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import { TrackedSharePopup } from '../src/components/common/TrackedSharePopup';

const state=vi.hoisted(()=>({user:{id:'owner'} as {id:string}|null,request:vi.fn(),push:vi.fn(),options:null as null|{queryKey:unknown[];queryFn:()=>Promise<unknown>;enabled:boolean},popup:null as null|{url:string;loading:boolean;error?:string;onLogin?:()=>void},data:undefined as unknown,error:null as unknown,pending:false}));
vi.mock('../src/stores/auth',()=>({useAuth:(select:(value:{user:typeof state.user})=>unknown)=>select({user:state.user})}));
vi.mock('../src/services/api',()=>({request:state.request,errorMessage:(error:Error)=>error.message}));
vi.mock('expo-router',()=>({router:{push:state.push}}));
vi.mock('@tanstack/react-query',()=>({useQuery:(options:NonNullable<typeof state.options>)=>{state.options=options;return{data:state.data,error:state.error,isPending:state.pending,isFetching:state.pending,refetch:vi.fn()};}}));
vi.mock('../src/components/common/SharePopup',()=>({SharePopup:(props:NonNullable<typeof state.popup>)=>{state.popup=props;return <div>{props.error}</div>;}}));
beforeEach(()=>{vi.clearAllMocks();state.user={id:'owner'};state.data=undefined;state.error=null;state.pending=false;});
it('does not request personal links for guests and offers login',()=>{
  state.user=null;renderToStaticMarkup(<TrackedSharePopup pathname="/member" onClose={()=>{}}/>);
  expect(state.options!.enabled).toBe(false);expect(state.popup!.url).toBe('');expect(state.request).not.toHaveBeenCalled();
  state.popup!.onLogin!();expect(state.push).toHaveBeenCalledWith('/login');
});
it('loads the personal invitation and isolates its cache by account',async()=>{
  state.request.mockResolvedValue({code:'OWNER',url:'https://baochibca.ankt.vn/register?ref=OWNER'});
  renderToStaticMarkup(<TrackedSharePopup pathname="/member" onClose={()=>{}}/>);
  expect(await state.options!.queryFn()).toMatchObject({code:'OWNER'});const first=state.options!.queryKey;
  state.user={id:'other'};renderToStaticMarkup(<TrackedSharePopup pathname="/member" onClose={()=>{}}/>);expect(state.options!.queryKey).not.toEqual(first);
});
it('preserves incoming attribution when a guest signs in from a product share popup',()=>{
  const productId='11111111-1111-4111-8111-111111111111';state.user=null;
  renderToStaticMarkup(<TrackedSharePopup pathname={`/product/${productId}`} referral="INVITER" affiliate="INCOMING" onClose={()=>{}}/>);
  state.popup!.onLogin!();expect(state.push).toHaveBeenCalledWith({pathname:'/login',params:{productId,ref:'INVITER',aff:'INCOMING'}});
});
it('keeps copy/share without a URL until loading completes and exposes failures',()=>{
  state.pending=true;renderToStaticMarkup(<TrackedSharePopup pathname="/member" onClose={()=>{}}/>);expect(state.popup).toMatchObject({url:'',loading:true});
  state.pending=false;state.error=new Error('Sản phẩm không hỗ trợ Affiliate');renderToStaticMarkup(<TrackedSharePopup pathname="/member" onClose={()=>{}}/>);expect(state.popup!.error).toBe('Sản phẩm không hỗ trợ Affiliate');expect(state.popup!.url).toBe('');
});
