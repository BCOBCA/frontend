import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { ReferralLeaderboard } from '../src/components/referral/ReferralLeaderboard';
import type { ReferralEntry } from '../src/components/referral/program';

vi.mock('react-native', () => ({
  View: ({ children, role, accessibilityLabel }: React.PropsWithChildren<{ role?: string; accessibilityLabel?: string }>) => <div role={role} aria-label={accessibilityLabel}>{children}</div>,
  Text: ({ children, role }: React.PropsWithChildren<{ role?: string }>) => <span role={role}>{children}</span>,
  StyleSheet: { create: (value: unknown) => value },
}));
vi.mock('expo-image', () => ({ Image: () => null }));
vi.mock('lucide-react-native', () => ({ UserRound: () => null }));
vi.mock('../src/components/referral/ReferralRankBadge', () => ({ ReferralRankBadge: ({ rank }: { rank: number }) => <i data-rank={rank} /> }));
const entries = [
  { userId: 'first', displayName: 'Nguyễn An', avatarUrl: '', position: 1, successfulReferrals: 150, rank: 3, rankName: 'Vàng', rankIcon: 'star', rankColor: '#AA7700', topReward: null },
  { userId: 'mine', displayName: 'Trần Bình', avatarUrl: '', position: 2, successfulReferrals: 2, rank: 0, rankName: 'Chưa được xếp hạng', rankIcon: 'medal', rankColor: '#777985', topReward: null },
] satisfies ReferralEntry[];

it('shows annual members with their assigned Rank, counts and actual positions', () => {
  const html = renderToStaticMarkup(<ReferralLeaderboard entries={entries} userId="mine" annual />);
  for (const text of ['Xếp hạng giới thiệu theo năm', 'Vị trí', 'Nguyễn An', 'Trần Bình', '(Bạn)', '150', 'Vàng', 'Chưa có hạng']) expect(html).toContain(text);
  expect(html.match(/role="columnheader"/g)).toHaveLength(4);
  expect(html).toContain('data-rank="3"');
  expect(html).not.toContain('Điều kiện');
});
it('keeps the first three monthly members visible as table rows', () => {
  const html = renderToStaticMarkup(<ReferralLeaderboard entries={entries} />);
  expect(html).toContain('Nguyễn An'); expect(html).toContain('Trần Bình');
  expect(html.match(/role="columnheader"/g)).toHaveLength(3);
  expect(html).not.toContain('data-rank');
});
