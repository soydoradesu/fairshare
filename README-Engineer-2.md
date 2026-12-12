# FairShare | Engineer 2 review and refinement

**Your assignment is to verify the numbers, test the demo from a fresh browser, and fix anything that could mislead a viewer or interrupt the presentation.** Keep the interface in Indonesian. Open one focused pull request with test results and screenshots.

[Private repository](https://github.com/soydoradesu/fairshare) · [AWS demo](https://fhf9n06rxb.execute-api.us-east-1.amazonaws.com/) · Video deadline **20 December 2026**

FairShare summarizes activity across public GitHub repositories. A guest workspace stores analysis history and self-reported non-code work. Commit counts describe activity. They cannot establish hours worked, quality, or individual grades.

## 1. Start from a clean checkout

Use Node.js 24 or later and an account with access to the private repository. Local testing uses SQLite and requires no AWS credentials.

```bash
git clone https://github.com/soydoradesu/fairshare.git
cd fairshare
git switch -c review/engineer-2
git log -3 --oneline
npm ci
npx playwright install chromium
npm run lint
npm run typecheck
npm test
npm run dev
```

Open http://127.0.0.1:4173. Restart the dev command after edits because it builds once. Leave TABLE_NAME unset locally. If needed, copy .env.example to .env and set a dedicated DB_PATH for testing.

The last documented local commit was `f86039c` (AWS evidence). Check whether it reached your checkout with `git log --oneline --all --grep="record verified AWS deployment"`. If missing, tell the owner before editing reports or screenshots. Continue reviewing the code. Do not recreate the repository or run scripts/publish.sh.

In a second terminal, from the repository root, run the deterministic checks first.

```bash
FIXTURE=1 node scripts/smoke.mjs
FIXTURE=1 npm run e2e
```

Then exercise the live GitHub integration locally. Keep the server running.

```bash
node scripts/smoke.mjs
npm run e2e
```

The browser suite writes screenshots under deliverables/screenshots. Review git status afterward and stage only intentional changes. Report rate limits separately from application failures. Never substitute simulated results for live evidence.

## 2. Verify the demo before polishing the UI

Start with a fresh browser profile. Leave **Data simulasi** off and click **Analisis keduanya**. Record the date range, repository counts, unique SHA count, and any warnings.

| Priority | Check | Pass condition |
|---|---|---|
| P0 | Compare BaKet and baket-mobile individually and together using identical UTC dates | Combined total equals the union of both SHA sets. A repeated SHA counts once. Verify with an overlapping fixture even if live data has no overlap. |
| P0 | Inspect the sample limit | A truncated result is visibly labeled beside the count. The previous run returned 300 BaKet commits at the cap and 142 mobile commits, yielding 442 unique SHAs. This was a sample, not a lifetime total. |
| P0 | Test workspace isolation | In profile A, add a non-code entry, edit it, reload, then restart the local server. The edit persists. In a separate browser profile B, neither the entry nor A’s history appears. Delete the entry in A and reload to confirm removal. |
| P0 | Simulate one unavailable repo and a GitHub rate limit in tests | Successful data remains usable, missing data is identified, and the UI offers a recovery step. No false zero or endless spinner. |
| P1 | Check date and identity edge cases | Include both UTC boundary dates. Verify bots, unlinked authors, and merges follow the UI explanation. Empty ranges show a useful message. |
| P1 | Test the AWS demo in a fresh browser | Confirm HTTPS loads, live analysis completes, and history survives reload. Note the time and any discrepancy with local behavior. Recheck before recording. |

## 3. Refine the screens viewers will see

- **Landing** — Make the live demo action easy to find. Clearly distinguish simulated data. Check invalid URLs and repeated clicks during loading.
- **Dashboard** — Keep the selected dates, repository names, sample limits, and chart denominators visible. Check that users can find contributor details on mobile.
- **Non-code and history** — Keep self-reported hours separate from commits. Check form validation, cancel, edit, delete confirmation, and empty states.
- **Accessibility** — Test keyboard navigation, visible focus, readable labels, and charts without relying on color alone. Inspect 1440 × 960 and 390 × 844, then check 320 px manually for clipping.

Fix reproducible P0 issues first. Add regression coverage for each logic fix. Keep visual changes focused and capture before/after screenshots. Defer OAuth, new infrastructure, and broad redesigns.

## 4. Where to work

| Area | Files |
|---|---|
| Landing and dashboard | src/Landing.tsx, src/Hero.tsx, src/Dashboard.tsx, src/Shared.tsx |
| Forms, navigation, layout | src/Entries.tsx, src/main.tsx, src/style.css |
| GitHub pagination and calculations | server/github.ts, server/analytics.ts, contract.ts |
| Sessions, persistence, API | server/api.ts, server/storage.ts, runtime/app.ts |
| Local and AWS entry points | runtime/local.ts, runtime/lambda.ts, infra/stack.yml |
| Verification | server/*.test.ts, tests/, scripts/smoke.mjs, scripts/browser.mjs |

The owner handles AWS deployment and final submission. Do not redeploy, delete resources, share credentials, or overwrite cloud evidence during review. If a fix changes a documented result, flag the affected report section or slide for regeneration after deployment.

## 5. Hand off the result

Run lint, typecheck, tests, build, and both browser modes again after fixes. Commit each verified fix separately, push your branch with `git push -u origin review/engineer-2`, and open a pull request against main. Leave any blocked check marked **Blocked** with the exact reason.

Copy this into the pull request.

```text
Reviewed commit:
Changes and why:
Local checks (pass / fail / blocked):
Live GitHub counts, dates, and sample limits:
AWS URL, check time, and result:
Desktop and mobile screenshots:
Remaining issues, reproduction steps, and owner:
Report or slide updates needed:
Ready for recording (yes / no) and reason:
```
