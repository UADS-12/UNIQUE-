'use strict';
const minorToMajor = value => Number.isSafeInteger(value) && value >= 0 ? Number((value / 100).toFixed(2)) : null;
const majorToMinor = value => {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0 || n > 100000000) return null;
  const minor = Math.round(n * 100);
  return Number.isSafeInteger(minor) ? minor : null;
};
const domainMatches = (domain, mode) => {
  const d = String(domain || '').toLowerCase();
  const m = String(mode || '').toLowerCase();
  return (d === 'live' || d === 'test') && (m === 'live' || m === 'test') && d === m;
};
function validateSettlement(s, mode) {
  if (!s || typeof s !== 'object') return { ok: false, reason: 'Settlement record is missing.' };
  const id = String(s.id ?? '');
  if (!/^\d{1,24}$/.test(id)) return { ok: false, reason: 'Settlement ID is invalid.' };
  const currency = String(s.currency || '').toUpperCase();
  const domain = String(s.domain || '').toLowerCase();
  const status = String(s.status || '').toLowerCase();
  const amounts = ['total_amount', 'effective_amount', 'total_fees', 'total_processed'];
  for (const k of amounts) if (s[k] != null && (!Number.isSafeInteger(Number(s[k])) || Number(s[k]) < 0)) return { ok: false, reason: `Settlement ${k} is not a valid minor-unit amount.` };
  return { ok: true, id, currency, domain, status, domainMatches: domainMatches(domain, mode), eligible: currency === 'GHS' && domainMatches(domain, mode) && status === 'success' };
}
function matchSettlementTransaction(tx, payment, mode) {
  if (!tx || typeof tx !== 'object' || !String(tx.reference || '').trim()) return { status: 'INVALID_REFERENCE', matched: false };
  if (String(tx.status || '').toLowerCase() !== 'success') return { status: 'PROVIDER_TRANSACTION_NOT_SUCCESSFUL', matched: false };
  if (String(tx.currency || '').toUpperCase() !== 'GHS') return { status: 'CURRENCY_MISMATCH', matched: false };
  if (!domainMatches(tx.domain, mode)) return { status: 'DOMAIN_MISMATCH', matched: false };
  if (!payment) return { status: 'LOCAL_PAYMENT_NOT_FOUND', matched: false };
  if (String(payment.status || '').toLowerCase() !== 'paid') return { status: 'LOCAL_PAYMENT_NOT_CONFIRMED', matched: false };
  const expected = majorToMinor(payment.amount);
  if (!Number.isSafeInteger(Number(tx.amount)) || expected == null || Number(tx.amount) !== expected) return { status: 'AMOUNT_MISMATCH', matched: false };
  return { status: 'MATCHED', matched: true };
}
module.exports = { minorToMajor, majorToMinor, domainMatches, validateSettlement, matchSettlementTransaction };
