import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import { AffiliateTransferDialog } from '../src/components/affiliate/AffiliateTransferDialog';
import type { AffiliateTransferDialogViewProps } from '../src/components/affiliate/AffiliateTransferDialogView';
import type { AffiliateTransferAttempt } from '../src/services/user-wallet';

type Mutation = { mutationFn: (value: AffiliateTransferAttempt) => Promise<unknown>; onError: (error: unknown) => void; onSettled: () => void; onSuccess: (result: unknown, value: AffiliateTransferAttempt) => void };
const state = vi.hoisted(() => ({ slots: [] as unknown[], refs: [] as { current: unknown }[], slot: 0, ref: 0, view: undefined as AffiliateTransferDialogViewProps | undefined, mutation: undefined as Mutation | undefined, mutate: vi.fn(), reset: vi.fn(), request: vi.fn(), invalidate: vi.fn(), close: vi.fn(), refetch: vi.fn(), available: 950000 }));
vi.mock('react', async original => ({ ...await original<typeof import('react')>(), useState: (initial: unknown) => { const index = state.slot++; if (!(index in state.slots)) state.slots[index] = initial; return [state.slots[index], (value: unknown) => { state.slots[index] = value; }]; }, useRef: (initial: unknown) => { const index = state.ref++; state.refs[index] ??= { current: initial }; return state.refs[index]; } }));
vi.mock('expo-router', () => ({ router: { push: vi.fn() } }));
vi.mock('../src/services/api', () => ({ request: state.request }));
vi.mock('../src/components/affiliate/AffiliateTransferDialogView', () => ({ AffiliateTransferDialogView: (props: AffiliateTransferDialogViewProps) => { state.view = props; return null; } }));
vi.mock('@tanstack/react-query', () => ({ useQueryClient: () => ({ invalidateQueries: state.invalidate }), useQuery: () => ({ data: { availableBalance: state.available, debtBalance: 0 }, refetch: state.refetch }), useMutation: (options: Mutation) => { state.mutation = options; return { mutate: state.mutate, reset: state.reset, isPending: false, isSuccess: false }; } }));
function render(visible = true) { state.slot = 0; state.ref = 0; renderToStaticMarkup(<AffiliateTransferDialog visible={visible} userId="member" onClose={state.close} />); }
beforeEach(() => { vi.clearAllMocks(); state.slots = []; state.refs = []; state.available = 950000; });
it('prevents double submit and keeps an uncertain attempt when closing and reopening', async () => {
  render(); state.view!.onText('50000'); render(); state.view!.onSubmit(); state.view!.onSubmit();
  expect(state.mutate).toHaveBeenCalledOnce(); state.view!.onClose(); expect(state.close).not.toHaveBeenCalled();
  const original = state.mutate.mock.calls[0][0] as AffiliateTransferAttempt;
  state.mutation!.onError(new Error('Network interrupted')); state.mutation!.onSettled(); render();
  expect(state.view!.uncertain).toBe(true); state.view!.onClose(); expect(state.close).toHaveBeenCalledOnce();
  render(false); state.available = 0; render(); state.view!.onText('1'); state.view!.onAll(); render();
  expect(state.view!.text).toBe('50000'); expect(state.view!.valid).toBe(false);
  state.view!.onSubmit(); expect(state.mutate.mock.calls[1][0]).toBe(original);
  await state.mutation!.mutationFn(original);
  expect(state.request).toHaveBeenCalledWith('POST', '/wallet/affiliate-transfers', { amount: 50000 }, { 'Idempotency-Key': original.key });
});
it('clears a definitively rejected attempt and resets the form on close', () => {
  render(); state.view!.onAll(); render(); expect(state.view!.text).toBe('950000'); state.view!.onSubmit();
  state.mutation!.onError({ isAxiosError: true, response: { status: 409 } }); state.mutation!.onSettled(); render();
  expect(state.view!.uncertain).toBe(false); state.view!.onClose(); render(); expect(state.view!.text).toBe('');
  expect(state.refetch).toHaveBeenCalledOnce();
});
