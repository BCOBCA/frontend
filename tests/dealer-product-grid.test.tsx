import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import { DealerProducts } from '../src/components/dealers/DealerProducts';

const state=vi.hoisted(()=>({width:393.6,cards:[] as number[]}));
vi.mock('react-native',()=>({StyleSheet:{create:(v:unknown)=>v},View:({children}:{children:React.ReactNode})=><div>{children}</div>,Text:({children}:{children:React.ReactNode})=><span>{children}</span>,Pressable:()=>null,useWindowDimensions:()=>({width:state.width})}));
vi.mock('expo-router',()=>({useLocalSearchParams:()=>({}),router:{setParams:vi.fn()}}));
vi.mock('../src/services/api',()=>({request:vi.fn()}));
vi.mock('@tanstack/react-query',()=>({useQuery:({queryKey}:{queryKey:string[]})=>({data:queryKey[0]==='dealer-products'?{items:[{id:'a'},{id:'b'}],totalItems:2,totalPages:1}:[],refetch:vi.fn()})}));
vi.mock('../src/components/product/ProductCard',()=>({ProductCard:({width}:{width:number})=>{state.cards.push(width);return null}}));
vi.mock('../src/components/common/ui',()=>({Status:()=>null}));
vi.mock('../src/components/dealers/DealerFilters',()=>({DealerSelect:()=>null}));
vi.mock('../src/components/dealers/DealerProductSidebar',()=>({DealerProductSidebar:()=>null}));
vi.mock('lucide-react-native',()=>({ChevronLeft:()=>null,ChevronRight:()=>null,Package:()=>null}));
beforeEach(()=>{state.cards=[]});
it.each([320,360,375,393.6,414,699.6])('fits two cards per row at mobile viewport %s including rounding',width=>{
  state.width=width;renderToStaticMarkup(<DealerProducts storeId="shop"/>);
  expect(state.cards).toHaveLength(2);
  const available=width-32;
  expect(Math.round(state.cards[0])*2+12).toBeLessThanOrEqual(available);
  expect(available-(state.cards[0]*2+12)).toBeLessThan(3);
});
