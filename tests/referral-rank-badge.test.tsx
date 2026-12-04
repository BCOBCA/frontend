import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { ReferralRankBadge } from '../src/components/referral/ReferralRankBadge';
vi.mock('react-native', () => ({ View: ({ children, accessibilityLabel }: React.PropsWithChildren<{ accessibilityLabel?: string }>) => <div aria-label={accessibilityLabel}>{children}</div>, Text: ({ children }: React.PropsWithChildren) => <span>{children}</span>, StyleSheet: { create: (value: unknown) => value } }));
vi.mock('lucide-react-native', () => Object.fromEntries(['Medal', 'Award', 'Star', 'Crown', 'Gem', 'Diamond'].map(name => [name, ({ size, color }: { size: number; color: string }) => <svg data-icon={name} width={size} stroke={color} />])));
vi.mock('../src/components/affiliate/AffiliateRankIcon', () => ({ AffiliateRankIcon: ({ level }: { level: number }) => <svg data-legacy-level={level} /> }));
it.each(['medal', 'award', 'star', 'crown', 'gem', 'diamond'])('honors configured %s icon and color', icon => {
  const html = renderToStaticMarkup(<ReferralRankBadge icon={icon} color="#245D72" rank={3} size={40} />);
  expect(html).toContain(`data-icon="${icon[0].toUpperCase()}${icon.slice(1)}"`); expect(html).toContain('stroke="#245D72"'); expect(html).toContain('width="40"');
});
it('falls back to established rank art for legacy or unknown names', () => {
  expect(renderToStaticMarkup(<ReferralRankBadge icon="old-custom-icon" rank={4} />)).toContain('data-legacy-level="3"');
  expect(renderToStaticMarkup(<ReferralRankBadge rank={1} />)).toContain('data-legacy-level="0"');
});
it('never displays a bronze badge before the first configured rank is reached', () => {
  const html = renderToStaticMarkup(<ReferralRankBadge rank={0} />); expect(html).toContain('Chưa đạt hạng'); expect(html).not.toContain('data-legacy-level'); expect(html).not.toContain('data-icon');
});
