import { expect, it, vi } from 'vitest';
import { loadTrackedShare, sharingTarget } from '../src/features/tracked-share';

const id='11111111-1111-4111-8111-111111111111';
const origin='https://baochibca.ankt.vn';
it('selects product affiliate only for a real product route, not services/private pages',()=>{
  expect(sharingTarget(`/product/${id}`)).toEqual({kind:'affiliate',productId:id});
  for(const [path,service] of [[`/product/${id}`,'1'],['/product/bad',undefined],['/member',undefined],['/checkout',undefined]])expect(sharingTarget(path!,service)).toEqual({kind:'referral'});
});
it('loads the authenticated owners referral URL from BE rather than current page location',async()=>{
  const request=vi.fn().mockResolvedValue({code:'OWNER123',url:`${origin}/register?ref=OWNER123`});
  expect(await loadTrackedShare(request,{kind:'referral'})).toMatchObject({url:`${origin}/register?ref=OWNER123`,kind:'referral'});
  expect(request).toHaveBeenCalledWith('GET','/referrals/invitation');
});
it('requests a product-specific v2 link and retains the BE code unchanged',async()=>{
  const request=vi.fn().mockResolvedValue({code:'AFF123',url:`${origin}/product/${id}?aff=AFF123`});
  expect(await loadTrackedShare(request,{kind:'affiliate',productId:id})).toMatchObject({url:`${origin}/product/${id}?aff=AFF123`,kind:'affiliate'});
  expect(request).toHaveBeenCalledWith('POST','/affiliate/links',{productId:id,program:'v2'});
});
it.each([null,{}, {code:'OWNER123',url:`${origin}/register`},{code:'OWNER123',url:`${origin}/register?ref=OTHER`},{code:'OWNER123',url:`${origin}/register?ref=OWNER123&ref=OTHER`},{code:'OWNER123',url:'http://localhost:8082/register?ref=OWNER123'},{code:'OWNER123',url:'bcobca://register?ref=OWNER123'}])('never turns invalid API responses into an untracked share link: %j',async response=>{
  await expect(loadTrackedShare(vi.fn().mockResolvedValue(response),{kind:'referral'})).rejects.toThrow();
});
it('rejects the wrong product and propagates ineligibility instead of silently sharing without aff',async()=>{
  await expect(loadTrackedShare(vi.fn().mockResolvedValue({code:'AFF123',url:`${origin}/product/other?aff=AFF123`}),{kind:'affiliate',productId:id})).rejects.toThrow();
  await expect(loadTrackedShare(vi.fn().mockRejectedValue(new Error('Sản phẩm không hỗ trợ Affiliate')),{kind:'affiliate',productId:id})).rejects.toThrow('Sản phẩm không hỗ trợ Affiliate');
});
