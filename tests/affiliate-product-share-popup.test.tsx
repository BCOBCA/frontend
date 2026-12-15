import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import { AffiliateProductSharePopup } from '../src/components/affiliate/AffiliateProductSharePopup';
import type { AffiliateProduct } from '../src/components/affiliate/affiliate-catalog';

const state=vi.hoisted(()=>({actions:{} as Record<string,{onPress:()=>unknown;disabled?:boolean}>,close:vi.fn(),copy:vi.fn(),share:vi.fn()}));
vi.mock('react-native',()=>({Modal:({children}:{children:React.ReactNode})=><div>{children}</div>,ScrollView:({children}:{children:React.ReactNode})=><div>{children}</div>,View:({children}:{children:React.ReactNode})=><div>{children}</div>,Text:({children}:{children:React.ReactNode})=><span>{children}</span>,StyleSheet:{create:(v:unknown)=>v,absoluteFill:{}},Pressable:({children,onPress,accessibilityLabel,disabled}:{children:React.ReactNode;onPress:()=>unknown;accessibilityLabel:string;disabled?:boolean})=>{state.actions[accessibilityLabel]={onPress,disabled};return <button disabled={disabled}>{accessibilityLabel}{children}</button>;}}));
vi.mock('expo-image',()=>({Image:()=>null}));
vi.mock('lucide-react-native',()=>({X:()=>null,Link:()=>null,Copy:()=>null,Share2:()=>null,TriangleAlert:()=>null,Coins:()=>null,Package:()=>null}));
vi.mock('../src/services/sharing',()=>({copyPublicLink:state.copy,sharePublicLink:state.share}));
const item:AffiliateProduct={id:'p',name:'Kẹp tóc',imageUrl:'',price:25000,salePrice:19000,variantId:null,availableStock:1,rating:null,reviewCount:0,commissionRate:.01,estimatedCommission:190,affiliateStatus:'ACTIVE'};
const url='https://baochibca.ankt.vn/product/p?aff=OWNER';
beforeEach(()=>{vi.clearAllMocks();state.actions={};});
it('shows existing product values and closes from X/backdrop without a footer Close action',()=>{
  const html=renderToStaticMarkup(<AffiliateProductSharePopup item={item} url={url} onClose={state.close}/>);
  expect(html).toContain('Kẹp tóc');expect(html).toContain('19.000');expect(html).toContain('190');expect(html).toContain('Liên kết tiếp thị');
  expect(Object.keys(state.actions)).toEqual(expect.arrayContaining(['Đóng chia sẻ sản phẩm','Đóng nền chia sẻ sản phẩm']));
  expect(state.actions['Đóng']).toBeUndefined();
  state.actions['Đóng nền chia sẻ sản phẩm'].onPress();state.actions['Đóng chia sẻ sản phẩm'].onPress();expect(state.close).toHaveBeenCalledTimes(2);
});
it('keeps the full affiliate link for copy/share',async()=>{
  renderToStaticMarkup(<AffiliateProductSharePopup item={item} url={url} onClose={state.close}/>);
  await state.actions['Sao chép link'].onPress();await state.actions['Chia sẻ link'].onPress();
  expect(state.copy).toHaveBeenCalledWith(url);expect(state.share).toHaveBeenCalledWith(url);expect(state.close).not.toHaveBeenCalled();
});
it.each(['http://localhost:8082/product/p?aff=OWNER','javascript:alert(1)',''])('disables both actions and displays a warning for invalid URL %s',async invalid=>{
  const html=renderToStaticMarkup(<AffiliateProductSharePopup item={item} url={invalid} onClose={state.close}/>);
  expect(html).toContain('Liên kết chưa sẵn sàng');expect(state.actions['Sao chép link'].disabled).toBe(true);expect(state.actions['Chia sẻ link'].disabled).toBe(true);
  await state.actions['Sao chép link'].onPress();await state.actions['Chia sẻ link'].onPress();expect(state.copy).not.toHaveBeenCalled();expect(state.share).not.toHaveBeenCalled();
});
