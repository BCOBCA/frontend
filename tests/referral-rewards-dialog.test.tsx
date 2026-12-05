import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import { ReferralRewardsDialog } from '../src/components/referral/ReferralRewardsDialog';
import type { ReferralProgram } from '../src/components/referral/program';
const state = vi.hoisted(() => ({ width: 1200, actions: {} as Record<string, () => void> }));
vi.mock('react-native', () => ({
  View: ({ children }: React.PropsWithChildren) => <div>{children}</div>, Text: ({ children }: React.PropsWithChildren) => <span>{children}</span>,
  Modal: ({ children }: React.PropsWithChildren) => <div>{children}</div>, ScrollView: ({ children }: React.PropsWithChildren) => <div>{children}</div>, StyleSheet: { create: (value: unknown) => value }, useWindowDimensions: () => ({ width: state.width }),
  Pressable: ({ children, accessibilityLabel, onPress }: React.PropsWithChildren<{ accessibilityLabel: string; onPress: () => void }>) => { state.actions[accessibilityLabel] = onPress; return <button aria-label={accessibilityLabel}>{children}</button>; },
}));
vi.mock('lucide-react-native', () => ({ X: () => null }));
vi.mock('../src/components/referral/ReferralRewards', () => ({ ReferralRewards: ({ program, fitAnnualTable }: { program: ReferralProgram; fitAnnualTable: boolean }) => <div data-period={program.periodType} data-fit={fitAnnualTable} /> }));
beforeEach(() => { state.width = 1200; state.actions = {}; });
it.each(['MONTHLY_TOP', 'ANNUAL_RANK'])('closes %s using the top close control or backdrop without a bottom button', periodType => {
  const onClose = vi.fn(); const program = { periodType } as ReferralProgram;
  const html = renderToStaticMarkup(<ReferralRewardsDialog title="Voucher" program={program} onClose={onClose} />);
  expect(html).not.toContain('Đóng phần thưởng');
  expect(html).toContain(`data-period="${periodType}"`);
  state.actions['Đóng chi tiết phần thưởng'](); state.actions['Đóng popup bằng nền']();
  expect(onClose).toHaveBeenCalledTimes(2);
});
it.each([[1200, true], [800, true], [375, false]])('fits the annual table to the dialog at %ipx', (width, fit) => {
  state.width = width as number;
  const html = renderToStaticMarkup(<ReferralRewardsDialog title="Voucher Rank" program={{ periodType: 'ANNUAL_RANK' } as ReferralProgram} onClose={vi.fn()} />);
  expect(html).toContain(`data-fit="${fit}"`);
});
