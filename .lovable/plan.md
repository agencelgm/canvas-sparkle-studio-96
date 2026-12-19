# Fix the "Testez le système" form: failed submission and manual submit button

## What I found

1. The form posts to a server function called `lead-systeme`. That function exists in the project code but is not online: the two attempts made today at 11:40 and 11:41 UTC both got a "not found" (404) answer, and a direct check of its address also returns 404. The other form function (`ghl-webhook`) answers normally. This is what produces "L'envoi n'a pas abouti".
2. Once online, it would still fail: the function needs the address of the GoHighLevel workflow for this page (secret `GHL_WEBHOOK_URL_SYSTEME`), and that secret is not set. Without it the function deliberately answers with an error so that nobody believes their request went through.
3. The form currently submits by itself as soon as the last question (the 100 000 FCFA question) is answered. A button only appears after a failure ("Réessayer").

## Steps

1. Ask you for the GoHighLevel inbound webhook address of the "Pub 2027 / système" workflow and store it as the secret `GHL_WEBHOOK_URL_SYSTEME`. It must be the workflow dedicated to this page, not the one used for qualified agency leads, because this page sends everyone (qualified and non-qualified).
2. Put the `lead-systeme` function online.
3. Change the last question so that answering Oui / Non only selects the answer. A visible button "Recevoir le système à tester" then sends the form. Earlier questions keep moving forward on their own as today.
   - The button is disabled until an answer is chosen, and shows "Envoi en cours…" while sending.
   - After a failure the same button stays available to try again, with the existing error message.
4. Update the existing form test so it covers the rule "the last answer never sends the form by itself".
5. Check in the running page: complete the form, confirm nothing is sent before the button is clicked, then click and confirm arrival on the thank-you page. The check uses a simulated server answer so no fake contact lands in GoHighLevel or Facebook; one real call to the online function confirms it now answers.

## Unchanged

- Questions, texts, design of the page, the thank-you page.
- Qualification rule (Oui at 100 000 FCFA), tags and fields sent to GoHighLevel.
- Facebook "Lead" sent only for qualified contacts.
- Every other page and form.

## Technical details

- `src/components/lead/SystemeTestForm.tsx`: in `choose`, drop the `isLast` branch that schedules `send`; render a submit button when `isLast` (label by state: idle / loading / error), disabled while `canPaySalary` is empty or loading. `submit` already calls `send(f)` on the last step.
- `src/lib/leadSystemeSteps.test.ts`: adjust or extend the last-step case.
- `supabase/functions/lead-systeme/index.ts`: no code change; deploy only. `supabase/config.toml` already lists it with `verify_jwt = false`.
- Secret requested with the secrets form; value never written in code.

## Optional ideas

- Save each submission of this page in the database before calling GoHighLevel, so a contact is never lost if GoHighLevel is briefly unreachable, and so they appear in the admin list like the other leads.
