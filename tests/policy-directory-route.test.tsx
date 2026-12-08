import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import Information from '../app/info/[slug]';
import { policyDirectory } from '../src/features/policy-directory';

const state = vi.hoisted(() => ({ slug: 'policy', canGoBack: false, page: undefined as {title:string;back?:boolean} | undefined, actions: {} as Record<string, () => void>, push: vi.fn(), back: vi.fn(), replace: vi.fn() }));
vi.mock('react-native', () => ({ View: 'div', Text: ({children}: React.PropsWithChildren) => <span>{children}</span>, ScrollView: 'main', StyleSheet: {create:(value:unknown)=>value}, Pressable: ({children,accessibilityLabel,onPress}:React.PropsWithChildren<{accessibilityLabel:string;onPress:()=>void}>)=>{state.actions[accessibilityLabel]=onPress;return <button>{children}</button>;} }));
vi.mock('react-native-safe-area-context', () => ({SafeAreaView:'div'}));
vi.mock('expo-router', () => ({useLocalSearchParams:()=>({slug:state.slug}),router:{push:state.push,back:state.back,replace:state.replace,canGoBack:()=>state.canGoBack}}));
vi.mock('lucide-react-native', () => Object.fromEntries(['ArrowLeft','Award','BadgeCheck','ChevronRight','FileText','Headphones','ShieldCheck','ShieldUser','ShoppingBag','TicketPercent','Truck','Undo2','UsersRound','Wallet'].map(name=>[name,()=>null])));
vi.mock('../src/components/common/ui', () => ({Page:({title,back,children}:React.PropsWithChildren<{title:string;back?:boolean}>)=>{state.page={title,back};return <main><h1>{title}</h1>{children}</main>;},Empty:({text}:{text:string})=><p>{text}</p>}));
vi.mock('../src/screens/ProgramPolicyScreen', () => ({default:()=> <p>Existing referral policy</p>}));
vi.mock('../src/screens/AffiliatePolicyScreen', () => ({default:()=> <p>Existing affiliate policy</p>}));
vi.mock('../src/screens/AboutScreen', () => ({default:()=> <p>Existing about page</p>}));
vi.mock('../src/screens/CustomerPolicyScreen', () => ({default:({slug}:{slug:string})=> <p>Policy document: {slug}</p>}));
beforeEach(()=>{vi.clearAllMocks();state.slug='policy';state.actions={};state.canGoBack=false;});

it('renders and opens every category from the policy index', () => {
  const html=renderToStaticMarkup(<Information/>);
  expect(html).toContain('Điều khoản và chính sách');
  for(const item of policyDirectory){expect(html).toContain(item.title);state.actions[item.title]();expect(state.push).toHaveBeenLastCalledWith(`/info/${item.slug}`);}
});
it('uses the shared page header with its title and back navigation', () => {
  renderToStaticMarkup(<Information/>);
  expect(state.page).toEqual({title:'Điều khoản và chính sách',back:true});
});
it('preserves program pages and opens supplied policy documents', () => {
  state.slug='referral';expect(renderToStaticMarkup(<Information/>)).toContain('Existing referral policy');
  state.slug='affiliate';expect(renderToStaticMarkup(<Information/>)).toContain('Existing affiliate policy');
  for(const policy of policyDirectory.filter(item=>item.slug!=='referral')){state.slug=policy.slug;expect(renderToStaticMarkup(<Information/>)).toContain(`Policy document: ${policy.slug}`);}
});
