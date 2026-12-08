import { expect, it } from 'vitest';
import source from '../src/data/customer-policies.json';
import { customerPolicyDocument, getCustomerPolicy } from '../src/features/customer-policies';
import { parsePolicyBlocks } from '../src/features/policy-document';

it('keeps all 22 chapters and 67 sequential articles from the original document', () => {
  expect(customerPolicyDocument.version).toBe('1.0');
  expect(customerPolicyDocument.chapters).toHaveLength(22);
  const numbers=customerPolicyDocument.chapters.flatMap(chapter=>[...chapter.markdown.matchAll(/^### Điều (\d+)\./gm)].map(match=>Number(match[1])));
  expect(numbers).toEqual(Array.from({length:67},(_,index)=>index+1));
  expect(getCustomerPolicy('terms')?.chapters).toHaveLength(22);
  expect(source).toContain('Điều khoản này có hiệu lực kể từ ngày được Sàn chính thức công bố.');
});
it('keeps the supplied UTF-8 text unchanged', async () => {
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(source));
  expect(Array.from(new Uint8Array(digest),value=>value.toString(16).padStart(2,'0')).join('')).toBe('73c426e28decc14e3d704b1d22be229780bc478fb61c8b200514726b0ec0333c');
});
it('maps every non-referral category to original chapters without rewriting or renumbering', () => {
  const expected:Record<string,number[]>={privacy:[16],'shopping-payment':[4,5,7],shipping:[6],'buyer-protection':[8],'returns-refunds':[9],warranty:[10],'vouchers-promotions':[11],'membership-points':[12],'wallet-rewards':[14],violations:[17,18],complaints:[19]};
  for(const [slug,numbers] of Object.entries(expected)) expect(getCustomerPolicy(slug)?.chapters.map(chapter=>chapter.number)).toEqual(numbers);
  expect(getCustomerPolicy('referral')).toBeUndefined();
  expect(getCustomerPolicy('unknown')).toBeUndefined();
  expect(getCustomerPolicy('privacy')?.chapters[0].markdown).toContain('### Điều 47.');
});
it('preserves all table data and numbered items in rendered blocks', () => {
  const blocks=customerPolicyDocument.chapters.flatMap(chapter=>parsePolicyBlocks(chapter.markdown));
  expect(blocks.filter(block=>block.kind==='table')).toHaveLength(2);
  expect(blocks.filter(block=>block.kind==='heading')).toHaveLength(67);
  expect(blocks.some(block=>block.kind==='item'&&block.marker==='6.')).toBe(true);
});
