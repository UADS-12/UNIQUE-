'use strict';
// Translate Paystack provider states without falsely treating an action-needed
// refund as a final failure or a completed payout.
function manualRefundStatus(value) {
  const status = String(value || '').trim().toLowerCase().replace(/[_ ]/g, '-');
  if (status === 'processed') return 'Completed';
  if (status === 'failed') return 'Failed';
  if (status === 'needs-attention') return 'Under review';
  if (['pending', 'processing', 'queued'].includes(status)) return 'Processing';
  return null;
}
module.exports = { manualRefundStatus };
