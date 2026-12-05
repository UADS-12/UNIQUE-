# UADS — Business establishment and operating control pack

**Business:** UNIQUE AND AUTHORISED DATA SHOP (UADS)  
**Country and currency:** Ghana; Ghana cedi (GHS)  
**Status:** Working checklist and draft operating framework. This document is not proof of registration, supplier authorization, payment-provider approval, tax compliance or legal review.

## 1. Establishment checklist — complete before public commercial launch

- [ ] Confirm the legal owner(s), business structure and authorized decision-makers.
- [ ] Check with a qualified Ghanaian adviser the current Office of the Registrar of Companies registration requirements and complete the appropriate registration if proceeding.
- [ ] Confirm applicable Ghana Revenue Authority registration, tax records, filing and invoicing obligations with a qualified tax professional.
- [ ] Confirm whether any sector, telecom, payment or consumer-protection permissions/contract terms apply to the exact services UADS will provide.
- [ ] Open and verify an appropriate business settlement account; separate business money from personal money.
- [ ] Approve a written budget and keep receipts for every business expense.
- [ ] Verify the legal identity, authority, service coverage, wholesale price, settlement terms, refund process and support route of every supplier.
- [ ] Obtain supplier terms in writing. Do not advertise automatic delivery or a network/product that has not been tested and authorized.
- [ ] Review customer terms, privacy notice, refund policy, agent agreement and complaint process with qualified local support before publishing them.
- [ ] Confirm business contact details, support hours and escalation owner.

## 2. Minimum operating controls

### Customer orders
1. Give every order a unique reference.
2. Confirm payment on the provider side before marking an order paid.
3. Check network, bundle, recipient and current price before processing.
4. Record each delivery attempt, operator, timestamp and outcome.
5. Mark delivered only after reliable fulfilment confirmation.
6. Keep disputes and refunds linked to the original order; do not promise a refund is complete until provider confirmation exists.

### Refund handling
- Use the published UADS 13-hour policy only after the policy wording and applicable obligations are reviewed and approved.
- Record the reason, order reference, exact verified payment amount, review owner, provider reference and final evidence.
- Distinguish Requested, Under review, Approved, Processing, Completed, Rejected and Failed.
- Never label a queued request as paid back to the customer.

### Supplier controls
- Keep supplier status as Considering until identity, authority and terms are verified.
- Store agreed prices, product mapping, settlement method, support contact, service hours and escalation route.
- Reconcile supplier charges to paid orders daily.
- Keep a manual contingency procedure until automated supplier delivery has passed controlled tests.

### Agent controls
- Approve agents only after identity/contact checks and acceptance of written terms.
- Publish the Option A earnings calculation: agent selling price less UADS base price, subject to actual costs, successful delivery and refunds.
- Keep agent earnings as accrued until payout is reconciled.
- Review suspicious activity and maintain an auditable approval/suspension history.

## 3. Daily finance close

- [ ] Reconcile Paystack-confirmed payments against UADS orders.
- [ ] Reconcile delivered orders against supplier invoices/charges.
- [ ] Record operating expenses with date, category, amount, payment method and receipt/reference.
- [ ] Review pending payments, failed deliveries, refunds and disputes.
- [ ] Calculate agent earnings and separately record actual settlements.
- [ ] Investigate differences; never change records merely to force totals to match.
- [ ] Export and securely store the daily report; make a protected backup.

The in-app operating expense ledger records and voids expenses with an audit trail. The financial summary is an estimate, not statutory accounts. Missing wholesale costs, fees, tax, refunds timing, liabilities and actual agent payouts can change the result.

## 4. Weekly management review

Review customer complaints, order success, delivery times, supplier reliability, price/margin changes, agent performance, cash needs, marketing results, security alerts and backup/restore evidence. Assign each issue an owner and due date.

## 5. Monthly management review

Prepare reconciled sales, supplier cost, operating expense, refunds, agent payable/paid, cash movement and tax records. Compare results to budget. Have the appropriate qualified professional review statutory accounting and tax treatment.

## 6. Launch gates — do not bypass

UADS should not accept real customer payments or promise automatic fulfilment until all of these are demonstrated in a controlled environment:

1. Production runtime and database tested.
2. Administrator access, role permissions and two-step login verified.
3. Paystack sandbox checkout, webhook signature and server-side transaction verification tested.
4. Refund handling tested against provider sandbox behavior and documented policy.
5. Customer and agent journeys tested on mobile browsers.
6. Supplier authority, product mapping, delivery, failure and reconciliation tested with a supplier that has authorized the integration.
7. Off-server backup and a restore drill against the production database completed.
8. Privacy, terms, support and refund policies reviewed and approved.
9. Production deployment and smoke tests recorded with date, version and responsible operator.

## 7. External facts and credentials still required

This package cannot invent or supply business registration documents, bank accounts, Paystack credentials, supplier agreements/API keys, telecom authorization, verified wholesale costs, tax decisions, owner identity checks or real-world approvals. These must be obtained securely from the relevant organizations and qualified advisers. Never paste passwords, OTPs, secret keys or identity documents into source files or public repositories.
