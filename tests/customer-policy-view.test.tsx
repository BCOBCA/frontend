import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {expect,it,vi} from 'vitest';
import CustomerPolicyScreen from '../src/screens/CustomerPolicyScreen';

vi.mock('react-native',()=>({Platform:{OS:'web'},View:'div',ScrollView:({children}:React.PropsWithChildren)=><div>{children}</div>,Text:({children}:React.PropsWithChildren)=><span>{children}</span>,Pressable:({children}:React.PropsWithChildren)=><button>{children}</button>,StyleSheet:{create:(value:unknown)=>value}}));
vi.mock('lucide-react-native',()=>Object.fromEntries(['BookOpen','ChevronDown','ChevronUp'].map(name=>[name,()=>null])));
vi.mock('../src/components/common/ui',()=>({Page:({title,back,children}:React.PropsWithChildren<{title:string;back?:boolean}>)=><main data-back={back}><h1>{title}</h1>{children}</main>,Empty:({text}:{text:string})=><p>{text}</p>}));
vi.mock('../src/theme',()=>({colors:{}}));
it('shows original privacy articles with the shared page title and back enabled',()=>{
  const html=renderToStaticMarkup(<CustomerPolicyScreen slug="privacy"/>);
  expect(html).toContain('data-back="true"');expect(html).toContain('Chính sách bảo vệ dữ liệu cá nhân');
  expect(html).toContain('Điều 47. Thông tin có thể được thu thập');expect(html).toContain('Điều 50. Quyền đối với dữ liệu cá nhân');
  expect(html).not.toContain('Điều 43. Rút tiền');expect(html).not.toContain('chưa được công bố');
});
it('renders return-fee table content and the supplied wallet policy',()=>{
  const returns=renderToStaticMarkup(<CustomerPolicyScreen slug="returns-refunds"/>);
  expect(returns).toContain('Trách nhiệm chịu phí');expect(returns).toContain('Chờ kết quả xác minh');
  const wallet=renderToStaticMarkup(<CustomerPolicyScreen slug="wallet-rewards"/>);
  expect(wallet).toContain('Điều 41. Quản lý ví người dùng');expect(wallet).toContain('Điều 43. Rút tiền');
});
