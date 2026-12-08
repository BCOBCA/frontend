import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import AffiliateDashboardScreen from '../src/screens/AffiliateDashboardScreen';

const state = vi.hoisted(() => ({ open: undefined as boolean | undefined, user: { id: 'member' } as { id: string } | null, transfer: undefined as (() => void) | undefined, dialog: undefined as { visible: boolean; userId: string; onClose: () => void } | undefined, push: vi.fn() }));
vi.mock('react', async original => ({ ...await original<typeof import('react')>(), useState: (initial: boolean) => { state.open ??= initial; return [state.open, (value: boolean) => { state.open = value; }]; } }));
vi.mock('react-native', () => ({ Text: 'span', View: 'div', StyleSheet: { create: (value: unknown) => value }, useWindowDimensions: () => ({ width: 1200 }) }));
vi.mock('expo-router', () => ({ router: { push: state.push } }));
vi.mock('@tanstack/react-query', () => ({ useQuery: () => ({ data: { availableBalance: 950000, debtBalance: 0 }, refetch: vi.fn() }) }));
vi.mock('../src/stores/auth', () => ({ useAuth: (select: (value: { user: typeof state.user }) => unknown) => select({ user: state.user }) }));
vi.mock('../src/services/api', () => ({ request: vi.fn() }));
vi.mock('../src/components/common/ui', () => ({ Page: ({ children }: { children: React.ReactNode }) => <main>{children}</main>, Status: () => null, LoginNotice: () => <p>Login required</p> }));
vi.mock('../src/components/affiliate/AffiliateDashboardView', () => ({ AffiliateWalletCard: ({ onTransfer }: { onTransfer: () => void }) => { state.transfer = onTransfer; return null; }, AffiliateDashboardLinks: () => null }));
vi.mock('../src/components/affiliate/AffiliateTransferDialog', () => ({ AffiliateTransferDialog: (props: NonNullable<typeof state.dialog>) => { state.dialog = props; return null; } }));
beforeEach(() => { state.open = undefined; state.dialog = undefined; state.transfer = undefined; state.user = { id: 'member' }; state.push.mockReset(); });
it('opens and closes an inline popup without changing the current route', () => {
  renderToStaticMarkup(<AffiliateDashboardScreen />); expect(state.dialog?.visible).toBe(false);
  state.transfer!(); renderToStaticMarkup(<AffiliateDashboardScreen />);
  expect(state.dialog?.visible).toBe(true); expect(state.dialog?.userId).toBe('member'); expect(state.push).not.toHaveBeenCalled();
  state.dialog!.onClose(); renderToStaticMarkup(<AffiliateDashboardScreen />); expect(state.dialog?.visible).toBe(false);
});
it('supports the old transfer URL by opening the same popup on the dashboard', () => {
  renderToStaticMarkup(<AffiliateDashboardScreen initialTransferOpen />); expect(state.dialog?.visible).toBe(true);
});
it('does not mount a transfer controller for guests', () => {
  state.user = null; expect(renderToStaticMarkup(<AffiliateDashboardScreen />)).toContain('Login required'); expect(state.dialog).toBeUndefined();
});
