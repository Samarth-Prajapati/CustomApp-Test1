# TC-CU0004 — Rider reports a delivery issue and operations receives and responds

**Story:** US-002  
**Type:** E2E  
**Priority:** High  
**Tags:** E2E, SMOKE, REGRESSION  
**Folder:** Rider App — Support  
**Status:** Ready

## Preconditions

- Rider **"Arjun Patil"** (login: `rider-1` / test credentials for rider-1) has order **`ORD-4821`** assigned and in **En Route** status.
- An operations user account is available (`ops@quickplate.com` / test credentials).
- Run the rider app and admin console in **two separate browser tabs** (or devices) to test both sides independently.

## Steps

| # | Actor | Action | Test data | Expected result |
|---|-------|--------|-----------|----------------|
| 1 | Rider | Log in to the rider app as `rider-1`. | Rider credentials for `rider-1` | Rider deliveries screen is shown. Active order `ORD-4821` is listed. |
| 2 | Rider | Tap the **Support** tab in the bottom navigation bar. | Order in context: `ORD-4821` | Support chat screen opens. Header shows "Order #ORD-4821". |
| 3 | Rider | Type the message in the textarea. | Message: `Package was damaged during transit` | Message text appears in the input field. |
| 4 | Rider | Tap **Send**. | — | The message appears as a right-aligned orange bubble in the rider chat. No error is shown. |
| 5 | Operations | In the second browser tab, log in to the admin console as `ops@quickplate.com`. Open **Support** in the left sidebar. | Ops credentials | Within 5 seconds the conversation from "Arjun Patil" appears at the top of the conversation list with an orange unread badge and preview text "Package was damaged during transit". |
| 6 | Operations | Click the conversation row for "Arjun Patil". | — | The right pane opens. The thread header shows "Arjun Patil" and "Order #ORD-4821". The rider message "Package was damaged during transit" appears as a left-aligned white bubble. |
| 7 | Operations | Type a reply in the reply textarea and click **Reply**. | Reply text: `We've noted the damage. Please complete the delivery and report to the depot.` | The reply appears as a right-aligned orange bubble in the ops message thread. The conversation's last-message preview updates. |
| 8 | Rider | Switch back to the rider browser tab. | — | Within 5 seconds the ops reply appears as a left-aligned grey bubble labelled **"Ops"** in the rider Support screen. |

## Overall expected result

The rider's message is visible in the operations console within 5 seconds, with the correct rider name ("Arjun Patil") and order ID (`ORD-4821`). The operations reply appears in the rider's Support screen within 5 seconds. Both directions of the conversation are confirmed.

## Notes

- Rider-side implementation: `src/pages/rider/Support.tsx`. Rider messages are dispatched with `senderRole: 'rider'` and appear right-aligned (orange).
- Operations-side implementation: `src/pages/admin/Support.tsx`. Ops messages are dispatched with `senderRole: 'ops'` and appear left-aligned (grey) in the rider view.
- The state is managed in `src/features/support/supportSlice.ts`. Optimistic updates via `addMessage` mean the reply is visible immediately in the same browser session; cross-tab / cross-device delivery depends on the real-time backend (WebSocket / push).
- In the current frontend-only prototype both tabs share Redux state only if running in the same browser session. For true cross-device testing, the backend real-time channel must be active.
- Separate test cases (not covered here) should address: network loss mid-send (message queued and delivered on reconnect), empty message rejected by the Send button (disabled when textarea is blank), and message exceeding maximum length.
