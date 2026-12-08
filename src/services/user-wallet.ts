export type AffiliateTransferAttempt = { key: string; amount: number };

export function createAffiliateTransferAttempt(amount: number): AffiliateTransferAttempt {
  return { key: `transfer-${Date.now()}-${Math.random().toString(36).slice(2)}`, amount };
}
export function canTransferAffiliate(text: string, available: number, debt: number) {
  const amount = Number(text);
  return /^\d+(\.\d{1,2})?$/.test(text) && Number.isSafeInteger(Math.round(amount * 100)) && amount > 0 && amount <= available && debt === 0;
}
