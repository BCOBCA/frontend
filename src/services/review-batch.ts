export type ReviewSubmission = { save: () => Promise<unknown> };
export type ReviewDraftHandle = { prepare: () => Promise<ReviewSubmission | null> };

export async function saveReviewBatch(forms: ReviewDraftHandle[]) {
  const drafts = await Promise.allSettled(forms.map(form => form.prepare()));
  const invalid = drafts.find(result => result.status === 'rejected');
  if (invalid?.status === 'rejected') throw invalid.reason;
  const submissions = drafts.flatMap(result => result.status === 'fulfilled' && result.value ? [result.value] : []);
  const results = await Promise.allSettled(submissions.map(draft => draft.save()));
  const saved = results.filter(result => result.status === 'fulfilled').length;
  return { saved, failed: results.length - saved, attempted: results.length };
}
