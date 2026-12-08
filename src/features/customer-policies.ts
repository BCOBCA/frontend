import source from '../data/customer-policies.json';
import { readPolicyDocument } from './policy-document';
import { findDirectoryPolicy } from './policy-directory';

export const customerPolicyDocument = readPolicyDocument(source);
const chapterNumbers: Record<string, readonly number[]> = {
  privacy: [16], 'shopping-payment': [4, 5, 7], shipping: [6], 'buyer-protection': [8],
  'returns-refunds': [9], warranty: [10], 'vouchers-promotions': [11], 'membership-points': [12],
  'wallet-rewards': [14], violations: [17, 18], complaints: [19],
};
export function getCustomerPolicy(slug: string) {
  const policy = findDirectoryPolicy(slug);
  if (!policy || slug === 'referral') return undefined;
  const numbers = chapterNumbers[slug];
  if (slug !== 'terms' && !numbers) return undefined;
  const chapters = slug === 'terms' ? customerPolicyDocument.chapters : customerPolicyDocument.chapters.filter(chapter => numbers.includes(chapter.number));
  return { title: policy.title, version: customerPolicyDocument.version, chapters };
}
