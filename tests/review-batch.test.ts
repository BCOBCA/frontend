import { expect, it, vi } from 'vitest';
import { saveReviewBatch } from '../src/services/review-batch';

it('validates every draft before starting any write', async () => {
  const save = vi.fn();
  await expect(saveReviewBatch([{ prepare: async () => ({ save }) }, { prepare: async () => { throw new Error('invalid rating'); } }])).rejects.toThrow('invalid rating');
  expect(save).not.toHaveBeenCalled();
});
it('submits started drafts together, skips untouched/existing reviews and reports partial failure', async () => {
  let release!: () => void;
  const first = vi.fn(() => new Promise<void>(resolve => { release = resolve; }));
  const second = vi.fn(async () => { release(); throw new Error('offline'); });
  expect(await saveReviewBatch([{ prepare: async () => ({ save: first }) }, { prepare: async () => null }, { prepare: async () => ({ save: second }) }])).toEqual({ saved: 1, failed: 1, attempted: 2 });
  expect(first).toHaveBeenCalledOnce(); expect(second).toHaveBeenCalledOnce();
});
it('does not invent reviews when all drafts are untouched or already saved', async () => {
  expect(await saveReviewBatch([{ prepare: async () => null }])).toEqual({ saved: 0, failed: 0, attempted: 0 });
});
