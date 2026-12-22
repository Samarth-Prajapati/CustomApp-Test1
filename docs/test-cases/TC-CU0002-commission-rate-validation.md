# TC-CU0002 — Commission rate above 30% is rejected with error

**Story:** US-001  
**Type:** Functional  
**Priority:** High  
**Tags:** REGRESSION, VALIDATION  
**Folder:** Commission & Monetization  
**Status:** Ready

## Preconditions

- Operations user is logged into the admin console.
- Restaurant "Saffron Delight" exists in the system with a current commission rate of **20%**.

## Steps

| # | Action | Test data | Expected result |
|---|--------|-----------|----------------|
| 1 | Navigate to Restaurants → locate "Saffron Delight" → click **Edit Commission**. | — | The Edit Commission Rate modal opens. The commission rate field is pre-filled with `20`. |
| 2 | Clear the field, type the value below, then click **Save Rate**. | Commission rate: `30` | The modal stays open. An inline field error and a red alert both display: **"Commission rate must be below 30% to remain competitive with large aggregators."** |
| 3 | Close the modal by clicking **Cancel**. | — | Modal closes. The restaurant list is shown. |
| 4 | Reopen the Edit Commission modal for "Saffron Delight". | — | Commission rate field shows `20`. The previous rate is unchanged — no partial save occurred. |

## Overall expected result

An inline error and alert read: "Commission rate must be below 30% to remain competitive with large aggregators." The modal stays open and the previous rate of 20% is confirmed unchanged after closure.

## Boundary / data-driven rows

Run step 2 independently for each row:

| Rate entered | Expected outcome | Error message |
|---|---|---|
| `29.9` | Accepted — modal closes, rate saved | — |
| `30` | Rejected — modal stays open | "Commission rate must be below 30% to remain competitive with large aggregators." |
| `30.01` | Rejected (enter via keyboard; UI `max` prop caps at 29.9) | Same as above |
| `-1` | Rejected | "Commission rate cannot be negative." |
| `abc` | Rejected | "Please enter a valid commission rate." |
| _(empty)_ | Rejected | "Please enter a valid commission rate." |

## Notes

- Error string sourced from `src/pages/admin/components/CommissionModal.tsx:43`. If the message changes in code this test data must be updated.
- The UI `NumberInput` has `max={29.9}`, which prevents values ≥ 30 via the stepper. The 30 / 30.01 boundary rows must be entered by typing directly in the field to bypass the UI cap.
- A separate Security test case should cover submitting `rate=30` directly via the API endpoint, bypassing the modal.
