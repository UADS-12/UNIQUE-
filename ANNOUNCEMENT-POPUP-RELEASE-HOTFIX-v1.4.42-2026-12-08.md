# UADS Announcement Popup Hotfix — based on v1.4.42

## Change
- Added an accessible, mobile-responsive announcement dialog to the public customer homepage.
- Only active announcements marked **Pin announcement** by an administrator are eligible to appear in the popup.
- The newest pinned announcement is shown first; it appears once per browser until the customer closes it.
- Customers can close the dialog, press Escape, tap the backdrop, or choose **Read announcement** to jump to the News section.
- All announcements remain available in the homepage News section.
- The Daily Word of God popup remains separate and unchanged.
- Clarified the admin checkbox label so administrators know that pinning triggers the homepage popup.

## Verification
- `homepage-privacy-test.js`: 16/16 passed.
- `daily-word-static-test.js`: 16/16 passed.
- `announcement-popup-test.js`: 8/8 passed.
- `node --check server.js`: passed.
- Extracted homepage inline JavaScript `node --check`: passed.
- Existing full static suite: results recorded in the accompanying build session; no runtime browser test performed.

## Not performed
- No browser-based visual or accessibility audit.
- No live customer-site test, API production test, GitHub push, or Render deployment.
- The feature is built into this ZIP only; it will not appear on the live website until the package is deployed.

## Admin usage
Open Admin → More → Announcements. Create an announcement and tick **Pin announcement** before publishing. The pinned announcement will be eligible for the customer homepage popup. Unpinned announcements remain in the News section without opening a popup.
