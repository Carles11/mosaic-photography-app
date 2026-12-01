# CLAUDE.md — Mosaic Photography App (mobile)

> Agent guide for this repo. Read it first, then `README.md` for the stack, data model and release checklist.
> **State, queue and traps for web and mobile live in the web repo**, `Carles11/mosaic-photography`:
> `docs/STATE.md` (current state) · `docs/NEXT-SESSION.md` (queue) · `docs/GOTCHAS.md` (traps) · `docs/RUNBOOKS.md` routine 6 (mobile release) · `docs/TASKS.md` (history, "Porting to mobile").

## Project at a glance

"Iconic Photography by Mosaic": Expo SDK 54 · React Native 0.81 · expo-router · TypeScript · Supabase · Firebase Analytics · Sentry · EAS Build and Update. Published on Google Play and the App Store. It shares the Supabase database and the image CDN with the website.

Default branch: `master`. Merging to `master` deploys nothing: OTA updates and store builds are separate, deliberate steps.

## Commands

```bash
npm ci                                   # install
npm run start                            # Metro, for a development build
npx expo export --platform android       # bundle check (what CI runs)
npx tsc --noEmit                         # typecheck: broken by config until t03
npm run lint                             # lint: broken by config until t03
```

## Structure (feature-sliced)

```
app/              Expo Router routes: keep them thin
src/1-pages/      Screen composition
src/2-features/   Feature UI and feature API logic
src/3-entities/   Domain models
src/4-shared/     Shared API clients, components, hooks, contexts, theme, utilities
supabase/functions/  Supabase Edge Functions
plugins/          Config plugins (native)
```

Import across layers downwards only (`1-pages` → `2-features` → `3-entities` → `4-shared`), with the `@/` alias.

## Rules

1. **The database is shared with the website and it is production.** There is no development database yet. Never test a destructive write outside a throwaway account, and never test "delete account" with a real one.
2. **Affiliate data:** always filter `is_active` on `affiliate_products` and `affiliate_advertisers`, and never open `affiliate_url` directly: pass it through `src/4-shared/lib/resolveAffiliateUrl.ts` (details in `README.md`).
3. **Nudity is hidden by default** (`nudity: "not-nude"`); `nude` and `all` need the 18+ confirmation. Do not change the default or the age gate without Carles.
4. **OTA safety:** `runtimeVersion` in `app.config.js` is a hand-maintained string. Before any `eas update`, follow "OTA safety" in the web repo's `docs/RUNBOOKS.md` routine 6. A change in `package.json`, `app.config.js`, `plugins/` or native folders is not OTA-safe.
5. **The app does not run in Expo Go** (native modules). Visual checks happen in a development build, on an Expo Simulator or a device.
6. **Do not "fix" `.easignore`** before reading its entry in the web repo's `docs/GOTCHAS.md`: store builds currently depend on how it is written.
7. **Builds cost credit and submissions reach real users.** Never start `eas build` or `eas submit` without Carles's explicit ok. Store listings are his alone.
8. A web task usually has a mobile follow-up, and the other way round: check "Porting to mobile" / "Porting to web" in the web repo's `docs/TASKS.md`.

## Workflow (full-automation pilot, since t00, 2026-12-01)

Carles verifies and approves; the agent does code, tests, commits, PRs and docs against GitHub.

- **Branches:** `tNN-<topic>`, one PR per task. Never push to `master`.
- **Merge levels**
  - `auto`: the agent merges on green CI, only when the diff touches nothing but `docs/**` or `README.md`. Never `CLAUDE.md`, `.github/**`, `.claude/**`, `eas.json`, `app.config.*`, `package.json`, the lockfile, migrations, or published content.
  - `ok` (default): Carles's visual ok.
  - `ok+review`: auth, payments, data migrations, workflows, store submissions. A quality review of the PR comes first, with its result in the PR.
- **Before every merge:** confirm through the GitHub API that all checks are green. Log in the web repo's `docs/STATE.md` every case where a protected `master` would have blocked the merge (red or pending checks, branch behind, direct push).
- **Where a change is accepted:** each task names it (CI output, development build on simulator, physical device). Native purchases, if they ever exist, are never tested in Expo Go or a simulator.
- **Rollback plan:** every `ok+review` task and every store submission states how it is undone (`eas update:republish` to the previous group, `eas update:rollback`, a new store build) and which signal triggers it.
- **Production incident:** revert first, tell Carles, then record cause and lesson in the web repo's `docs/GOTCHAS.md`.
- **Evidence:** every PR shows how it was verified (command + output, or screenshots), including "none".
- **Three failures:** after three failed attempts on the same check, stop and hand it to Carles with what was tried.
- **Tests:** never skip, retry or add sleeps to a flaky test. Flag any assertion that was weakened or removed.
- **Not the agent's:** accounts, plans, billing, store listings, creating tokens or secrets, accepting terms. Agents never hold production credentials.
- **Language:** everything in the repo is in English.
