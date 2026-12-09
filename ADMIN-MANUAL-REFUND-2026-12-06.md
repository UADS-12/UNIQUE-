# Administrator-initiated full refund

Owner administrators can initiate a full refund immediately for a verified paid order, without waiting for the automatic 13-hour refund threshold. The action is available from each eligible order in the Admin > Orders section.

The administrator must enter a reason and explicitly confirm the action. UADS submits the exact order amount in GHS to the original verified Paystack transaction. It creates a refund record and stable provider reference before the external request, prevents duplicate refund requests, notifies the customer, and logs the action. The order's refund is not marked Completed until Paystack confirms processing by webhook or reconciliation.

If Paystack is not ready, the action is blocked before a refund record is created. If the provider response is uncertain after submission, the refund stays Processing with the same reference; reconcile it before any retry. Existing automatic 13-hour eligibility remains unchanged.

This release implements full refunds only. It does not prove Paystack credentials, balance, or production payout readiness, and no live refund has been tested.
