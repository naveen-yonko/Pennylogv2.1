# PennyLog project notes

**Read this first.** Keep it updated at the end of every piece of work (changelog + any new rule).

## Where we are right now (handoff summary, update every session)
- **Current: v5.1** (Dec 2026): security and sync overhaul, new folders, and the features in the changelog.
- **Checked in desktop Chrome** with the production headers and a fake Firebase. Not checked: real Firebase, a real phone, Safari.

## Quick start (every session)
```
git clone https://github.com/naveen-yonko/Pennylogv2.1 && cd Pennylogv2.1
node tests/tests.js   # 833 checks, no install needed; must end with "0 failed"
```

## What it is
PennyLog is a personal expense / income / savings / loan tracker for one person: installable PWA, INR (₹), DD/MM/YYYY style dates, 80C tax logic for PPF/ELSS. It is NOT a framework app: plain HTML + CSS + vanilla JS, no build tooling except one tiny script for secrets.

- Repo (public): github.com/naveen-yonko/Pennylogv2.1
- Live: pennylogv21.vercel.app (Vercel auto-deploys on every commit to the repo)
- Backend: Firebase free tier. Email/password auth + one Firestore doc per user: `pennylog/{uid}`. Rules only allow `request.auth.uid == userId`.
- Secrets: Firebase config is NOT in git. Vercel env vars `FIREBASE_API_KEY, FIREBASE_AUTH_DOMAIN, FIREBASE_PROJECT_ID, FIREBASE_STORAGE_BUCKET, FIREBASE_MESSAGING_SENDER_ID, FIREBASE_APP_ID`. `scripts/build.js` (run by `vercel.json` → `npm run build`) fills `firebase/firebase-init.template.js` and writes `dist/js/firebase-init.js`. Never commit keys.

## Files
| Path | Purpose |
|---|---|
| `public/index.html` | markup and script tags, in load order |
| `public/js/theme.js` | sets the theme before first paint |
| `public/js/core.js, data.js, sync.js` | helpers and constants; state, `sanitizeDB`, `normalizeDB`; cloud sync |
| `public/js/ledger.js, loans.js, insights.js` | money calculations |
| `public/js/pages.js, sheets.js, charts.js, review.js, auth.js, device.js` | views; `device.js` also has the PIN and theme |
| `public/js/extras.js` | split with people, frequent entries, total budget, forecast |
| `public/js/quick-add.js, split-category.js, balance-check.js` | one feature each |
| `public/js/entry-form.js` | sums in the amount box, category tiles, details line, first-run card, "close without saving?" |
| `public/js/navigation.js` | the phone's Back button (`NAV`, `PARENT` pages) |
| `public/js/updates.js` | new-version message and the What's new card |
| `public/js/statement-import.js`, `public/vendor/pdfjs/` | PhonePe PDF statements; Mozilla's PDF reader (Apache 2.0) |
| `public/js/csv-import.js, a11y.js, actions.js` | bank import; focus and keyboard; what buttons do |
| `public/js/main.js` | `render()`, the `ACTIONS` allowlist, start-up. Loaded last |
| `public/sw.js` | service worker, network-first; its `JS` list must match the page (tested). Raise the cache name when files change |
| `firebase/` | config template and `firestore.rules` |
| `scripts/build.js` | copies `public/` to `dist/` and writes the config |
| `tests/tests.js` | regression suite; stubs the DOM, today = 2026-10-12 |

## Rules added in 4.0
- **Scripts share one global scope** (classic scripts, no modules). A new file goes in `index.html` and in `sw.js`.
- **No inline handlers.** The security policy blocks them. Use `data-click` / `data-change` / `data-input` / `data-submit="fn('id', 1, this.value)"` and add `fn` to `ACTIONS` in `main.js`. `data-click=""` stops the click going further.
- **Every stored field must pass `sanitizeDB()`**: ids, numbers, dates and lists from the cloud or a backup are cleaned there. Add new fields to it.
- **Sync:** changes save locally first, then `mergeDB(base, local, cloud)` runs in a Firestore transaction, so two devices (or offline edits) are merged entry by entry. Nothing is uploaded before the first cloud copy arrives. Unsent changes are kept in `pennylog-sync-v1`. `renderSoon()` waits while someone is typing.
- **Self-saving fields** (budgets, balances, names) must call `renderSettled()`, not `render()`: `change` fires while the finger is already on the next button, and a redraw there swallows the tap.
- **Every save shows a toast** with Undo: `takeSnap()` before, `showToast(text, snap)` after.
- **The category** lives in a hidden `<select id="fCategory">`; tiles set it (`pickCategory`). Read the amount with `readAmount()`, never `Number(...)`.
- **Passing user text to an action:** put it in `data-cat="${esc(x)}"` and pass `this`.
- **`ownsStorage()`** guards every local save: a tab left over from another login must not write.
- **New top-level fields** next to `txns/goals/recurring` are refused by `firestore.rules` until the rules are changed and published.
- **New sheets** need `role="dialog" aria-modal="true" aria-labelledby tabindex="-1"`, a labelled input, and `data-enter` if Enter should press the main button. Blocks can be nested; Enter uses the nearest one.
- `once("name", fn)` shares a result within one render. Use it for anything that loops over all entries.

## How the app works (architecture rules)
- State: `DB = { txns[], goals{}, recurring[] }`, `UI` (screen state), `AUTH`. Persisted to `localStorage["pennylog-db-v1"]` and merged into `pennylog/{uid}` after every `saveDB()` (see Sync above). **Everything lives in one Firestore doc** (limit 1 MiB ≈ 6k+ transactions; split by year if it ever gets close).
- New settings go inside `DB.goals` (the snapshot handler only copies `txns/goals/recurring`). `normalizeDB()` fills defaults/migrations and runs on load and on every snapshot. Use **fixed ids** for default items so two devices migrating don't diverge.
- Rendering: `render()` rebuilds `#root.innerHTML` from state. Sheets (add entry, withdraw, transfer, accounts, loan form, loan pay) are overlays with **uncontrolled inputs**: read values in the submit handler. Never call `render()` on keystroke; for in-sheet changes mutate the DOM (see `setSheetType`, `refreshSheetExtras`, `togglePwVisible`).
- `data-*` handlers must not embed user text in strings (an apostrophe breaks them). Pass **ids or list indexes** (`onBudgetChange(index, v)`, `renameCategory(type, idx, v)`).
- **Dates are local time**: use `todayIso()/localIso()/monthKeyOffset()`. Never `toISOString()` for dates (UTC put IST entries on the wrong day).
- Pages (`UI.tab`): home, expenses ("Spending"), history, income, savings, loans ("Lend & borrow"), bills, goals ("Budgets & goals"), settings, and categories / shortcuts / review, which open from another page. The phone's bottom menu has Home, Spending, add, History, More; More lists the rest. The desktop sidebar shows all.

## Data model
Transaction (`DB.txns`, newest first): `{ id, type, amount, category, date "YYYY-MM-DD", note, account?, source?, from?, to?, loanId?, kind?, recurringId?, recurringMonth?, splitId?, groupId?, ref? }`
- `splitId` links your share of a bill to the loans it created. `groupId` links the parts of one purchase split across categories; each part is an ordinary expense.
- Accounts may carry `lastChecked` (date of the last balance check). `goals.overallBudget` is the total monthly budget.
- `income` (+cash), `expense` (−cash), `saving` (−cash if `source!=="external"`; `external` = side-hustle money that never sat in your accounts), `withdrawal` (savings → cash, `category` = which saving), `transfer` (between accounts, net 0), `borrow` (+cash, loan received), `repay` (−cash, loan principal), plus loan **interest** = an `expense` with `category "Loan interest"` and `loanId`.
- Lending mirrors borrowing: a loan has `dir` (`"borrow"` = you owe, the default for older loans; `"lend"` = owed to you) and `lender` always holds the other person's name. `lend` (−cash when you hand money over), `collect` (+cash, principal coming back), and **interest you receive** = an `income` with `category "Interest"` and `loanId`. Interest owed *to* you never reduces safe-to-spend.
- `account` = account id; entries without one use `goals.defaultAccount` (migrated old data → "Bank / UPI").
- Entries with `loanId` are read-only in lists; manage them on the Loans tab.

`DB.goals`: `monthlyBudgets{cat:amt}`, `monthlySalary`, `custom[]` savings goals `{id,name,target,date "YYYY-MM"}`, `accounts[] {id,name,opening,credit?}`, `defaultAccount`, `expenseCats[]`, `incomeCats[]`, `presets[] {id,label,amount,type,category}`, `loans[] {id,lender,principal,date,rate(% per month),note,status open|closed,closedDate,waived}`, `migratedV3`, legacy `sportsTarget`.
`DB.recurring[]`: `{id,type,amount,category,day,note,source?,account?,lastLoggedMonth}`.

## Money rules (do not break these)
1. `cashEffect(t)` is the single truth for cash. `cashInHand = openingTotal() + Σ cashEffect`. Sum of account balances must always equal cash in hand (`accountEffects` mirrors `cashEffect`; transfers net 0).
2. **Ledger** (`buildLedger`): per month `closing = opening + income − expense − savedFromCash + withdrawn + borrowed − repaid`; `running` starts at `openingTotal()`. A negative balance carried into a month becomes `clearance` = an automatic expense "Previous balance" (virtual row, flagged `auto`, never stored, counted in "Spent"). A positive carry is a "Balance brought forward" row. `leftover = carry + monthLeftover` and always equals cash in hand.
3. "Saved this month" = gross saved (withdrawals shown as a note). Goal progress = saved − withdrawn per category. 80C = PPF+ELSS this financial year (Apr–Mar) minus withdrawals.
4. Accounts: balances come from entries; "set balance" adjusts `opening` (a plug). "Check balance" logs the difference as a dated "Balance adjustment" entry instead and ignores future-dated entries. Deleting an account moves its entries/opening to the default account. `credit:true` accounts may go negative.
5. **Overdraft guards**: transfers from an account with too little money are **blocked**; expenses / savings / recurring log-now / loan payments **ask to confirm** (`overdrawMessage`). Credit accounts are exempt.
6. Categories: "Other" and "Loan interest" (expense), "Salary" and "Other" (income) are locked. Rename/delete updates past entries, budgets, presets, recurring; delete moves entries to "Other". "Previous balance" is reserved.
7. Sync safety: always send Firestore `cloudCopy()` (JSON round-trip) because Firestore rejects `undefined`. Each sign-in closes the previous listener. The device remembers its owner (`pennylog-owner`), so an account never inherits another person's local data, and Sign out wipes it. Changes are merged, see Sync above.
8. Money is rounded to 2 decimals (`round2`) in balances, closings and left over; `fmtINR` shows whole rupees and never "−₹0".
9. Loans (both directions share `loanStats`, which picks `repay/expense` or `collect/income` by `dir`): simple interest, charged each full month on what you still owed at the start of that month (`loanStats`). Pay interest only, repay principal, or close (principal + interest due; interest can be lowered = waived). Borrowed money is not income; repaid principal is not an expense; interest is an expense. A loan auto-closes at 0 owed and reopens if a payment is undone. Suggestions (`loanSuggestions`): highest interest first, never spend cash on an interest-free loan while a costlier one is out of reach. "Safe to spend" subtracts pending recurring bills + loan interest due.

## Security model: what is public, what is secret
- **Everything the browser downloads is public**: everything in `public/`, and the generated `js/firebase-init.js` (anyone can open it). Vercel env vars keep the Firebase config out of **git**, not out of the browser. That is fine: the Firebase web config is an identifier, not a password.
- **What actually protects the data**: Firestore rules (a user can only touch `pennylog/{their uid}`), Firebase Auth, and the authorized-domains list. Every deployment should also: restrict the web API key by HTTP referrer (`pennylogv21.vercel.app/*`, `localhost`) in Google Cloud Console → APIs & Services → Credentials; optionally App Check; optionally rules that also check the doc shape; optionally stop new sign-ups once your accounts exist.
- **Real secrets, never in the repo or any browser file**: Firebase Admin/service-account JSON, Vercel and GitHub tokens, Supabase `service_role` key, database passwords, paid third-party API keys (AI, SMS, email). They belong only in server-side env vars of a serverless function. A key committed once stays in git history: rotate it.
- Only `dist/` (a copy of `public/`) is served. The repo itself is public, so docs and tests are readable there. `vercel.json` sets the security headers.
- Making the repo private hides code and docs from search, but the deployed JavaScript is still downloadable.

## Architecture decision: no separate backend (yet)
Firebase (Auth + Firestore + rules) already is the backend, and the JavaScript is light (~250 KB, loops over a few thousand entries). Real limits to watch: one Firestore doc ≤ 1 MiB, the whole doc is rewritten on every save (20K writes/day on the free plan), full re-render on each action.
Add a server only for: scheduled jobs (auto-log recurring bills and loan interest, reminders/push), AI features that need a paid key, server-side validation, or when the single doc gets too big.
Free options as of Oct 2026 (from web search; re-check before relying): **Vercel Hobby** serverless functions (no card, personal use only, cron once a day); **Supabase Free** (Postgres 500 MB + auth + row-level security + edge functions; pauses after 7 days idle); **Firebase Cloud Functions need the Blaze plan** (a billing card, even though free quotas still apply); **Azure for Students** ($100 credit, no card, via GitHub Student Pack); the DigitalOcean student credit reportedly ended 31 Jul 2026.
Migration path: keep all storage behind `saveDB / normalizeDB / onAuthChange`, move to per-month docs (`pennylog/{uid}/months/{YYYY-MM}`) first, then add functions only where needed.

## Working on this repo
- Add or update checks in `tests/tests.js` with every change; `npm test` must end with "0 failed".
- Keep this file, its changelog and the to-do list current.
- This repo is public: no secrets, keys, real transactions or personal details in code, notes, commits or screenshots.

## Changelog (newest first)
- **5.1** **PhonePe statement import** (`statement-import.js`): Settings > Import a statement takes the PDF from PhonePe > History > Download Statement. Read on the device with Mozilla's pdf.js (`public/vendor/pdfjs`, legacy build 6.5.438, loaded only when a PDF is picked; worker and module are our own files, so the security policy is unchanged). `parsePhonePe()` works on text positions and knows both layouts (`DEBIT ₹` / `Debit INR`), wrapped names, dates and amounts, and password-protected files. Rows go to the same preview as CSV. Imported entries carry `ref` (PhonePe's transaction number), so importing the same period again adds nothing. The preview can change categories per name, map several bank accounts, and leave today's balance unchanged (`keepByDefault`). Tested with made-up statements only: check against a real one.
- **5.0** **Easier to use**, from a first-time-user test on a phone-sized screen and published research: add form is amount, category tiles, note, with the rest folded away; sums like `120+45`; a note picks its usual category; first-run balance card; no below-zero warnings until a balance or income is known; every save is confirmed with Undo; shorter Home; Settings page; Monthly bills page; History filters fold away; tap a category or a calendar day to see its entries; the Back button works; asks before a half-filled form is lost; ask a friend for money through the share menu; safe-to-spend never exceeds what is left of the total budget. **Fixed:** self-saving fields swallowed the next tap. **Security:** something deleted before the cloud answered came back (also "Erase all"); a tab left from another login could write into the new person's data; amounts are hidden in the app switcher when a PIN is set; PIN tries are shared by all tabs; a hostile CSV could freeze the app; new email accounts get a confirmation link.
- **4.2 (sharing)** Search description, link preview tags, `robots.txt`, `sitemap.xml` and `icons/share.jpg` (1200x630, demo data). They hold the live address in full. A line on the phone login page says what the app is.
- **4.2 (build only)** The build id is now a hash of the files in `dist/`, so the update message appears only when the app itself changes, not after README, test or notes commits.
- **4.2** **New look.** Phone: full-width pages, menu fixed at the bottom (Home, Spend, + , History, More), short header with the page name; the big header is only on Home and shows safe-to-spend. Computer: cards in two columns (`.wide` spans both), forms open in the middle. `catLook()` / `txnLook()` in `core.js` pick a category's icon and colour (your own categories match by words in the name); charts use the same colours. Expense amounts in lists are neutral, money in is coloured. Amounts use the system font, Georgia is for titles. The add form's buttons stay in view. Animations run only when a page or sheet opens (`.enter`), never on a redraw.
- **4.1** **Update message** (`updates.js`): `scripts/build.js` writes one build id into `index.html` and `version.json`; the app compares them when opened, when you return to it and hourly, then offers "Update now". **What's new** card on Home, once per device and version: edit `NEWS` whenever `APP_VERSION` changes. "Check for updates" on About. Quick add button on Home.
- **4.0** **Features:** quick add and pasted bank messages (`parseQuick`; only fills the form, the text is never stored), home-screen shortcuts (`#add-expense`, `#quick-add`, `#add-income`), split a bill with people, split a purchase across categories, balance check, frequent entries, total monthly budget, month-end forecast, automatic recurring entries, skip a month, edit withdrawals, delete account. **Sync:** three-way merge replaces last-write-wins. **Security:** input cleaning, strict content policy, PBKDF2 PIN, account isolation, CSV formula protection, stricter rules file. **Money fixes:** paise rounding, waived interest, year-in-review savings rate, stale fields after a type change. **Speed:** History with 6,000 entries went from 673 to 17 ms. **Folders:** `public/`, `firebase/`, `scripts/`, `tests/`, `docs/`; `app.js` split into the files above.
- **3.2** **Needs vs wants**: an expense can carry `kind: "need" | "want"` (anything else = untagged; cleared edits store `""`). Add/edit sheet has a Need/Want toggle (`kindBlock`, `UI.formKind`, `UI.kindTouched`) pre-filled by `suggestKind()` from the last tagged expense in that category, else `KIND_DEFAULTS` (Rent/Utilities/Health/Transport = need, Shopping/Entertainment = want) until the user picks. Presets and recurring expenses can carry a tag (logging a recurring item copies it). Rows show a Need/Want pill. Spend page: "Needs vs wants" card (stacked bar, rupee + % per group, comparison with income against the 50/30 rule of thumb), "Tag your spending" helper (biggest untagged first, one-tap Need/Want via `setKind`), and a 6-month stacked chart; Year in review has the card too. Auto "Previous balance" rows are excluded from these totals. CSV export gets a trailing `kind` column and the importer reads it (own export round-trips).
- **3.1** **People view** (Loans > "People" chip): `loanPeople()` groups loans by `personKey(lender)` (case/space-insensitive), shows owed-to-you / you-owe totals, a net status per person, and expands (`UI.personOpen`) to that person's open loan cards and closed loans. **CSV bank-statement import** (Goals > "Import bank statement (CSV)"): `parseCsv` (quotes, BOM, `, ; tab |`), header-row and column guessing, three amount modes (one signed column / debit+credit / amount+type, incl. PennyLog's own export), date formats d/m/y or m/d/y, optional keyword category guessing (`CSV_KEYWORDS`), choice of account, preview with per-row tick boxes, one-to-one duplicate detection (same date + type + amount as an existing entry; ticked off by default), 3 MB file cap and a guard against the ~1 MiB Firestore document limit, whole import is one Undo. Only income/expense rows import; transfers and loan rows are skipped with a reason. State lives in the global `CSV`, the sheet in `viewCsvSheet()`. **Year in review** (History > "Year in review", `UI.tab = "review"`, not in the nav): totals, savings rate, 12-month bars, best / toughest / highest-spend month, average spend, biggest income, category donut, top 5 expenses, year chips. `groupedBars` bar width now adapts to the number of months.
- **3.0** **Quick presets are editable** (pencil button on each preset opens the same form pre-filled, "Save changes" updates in place; `UI.editingPresetId`). **Recurring income**: the recurring form has an Income tab ("Goes into" account), it shows in Due this month and logs as income; pending income is not counted as a bill in safe-to-spend. **Recurring items are editable** too (`UI.editingRecId`; changing the type drops fields the new type does not use; `lastLoggedMonth` is kept). New `edit` (pencil) icon.
- **2.9** **Undo after delete**: entries, transfers, loan entries, recurring items and goals are deleted without a confirm prompt and show an "Undo" toast for 8 s (`takeSnap()` before the change, `showToast(msg, snap)` after `saveDB()`, `doUndo()` restores the snapshot). Accounts, categories and loans keep their confirm prompt and also get Undo. The Undo is retired by any later save and by a remote change from another device (otherwise it would overwrite it). **Budget alerts**: Home "Budget alerts" card for categories at 80%+ of their monthly budget (amber, red when over) and a toast when an expense you save crosses 80% / 100%. Toast lives in `#toast` (index.html), outside `#root`.
- **2.8** **Dark mode** (About > Appearance: Auto / Light / Dark, per device in `localStorage["pennylog-theme"]`; `:root[data-theme="dark"]` in `style.css` overrides every colour variable; an inline script in `index.html` sets `data-theme` before first paint so there is no flash). Rule from now on: **never hard-code colours in CSS or app.js, use the variables** (`--ink`, `--card`, `--line`, `--track`, `--tint-neutral`, ...). Surfaces that stay dark in both themes (cover, login brand panel, lock screen) use `--cover-bg` / `--on-dark`, not `--ink` / `--paper`. `tests/tests.js` fails if the dark block misses a variable.
- **2.7** History **search + filters** (text, category, account, date range; typing redraws only `#histResults`, never the whole page) with a money in/out summary and **Print / save PDF statement** (fills `#printArea`, browser print dialog; `@media print` hides the app); **PIN lock** (4-digit, SHA-256 + salt in localStorage on this device only, 5 wrong tries then timed lockout that survives reload, auto-lock setting, removed on sign out / account switch, About > App lock; it is a privacy lock, not encryption); **charts**: Home "Income vs spending" grouped bars (6 months) and Spend page "Where your money went" donut (follows This month / All time); new app icon (gold rupee in coin ring).
- **2.6** Lending ("Owed to me" view on the Loans tab, interest you receive counts as income, net position card); Google sign-in; About page "Account & device" card with Sign out, **Reset this device** (signs out, clears localStorage, Firestore offline copy, caches, service worker, IndexedDB, reloads: like Android "clear app data", cloud data kept) and Erase all my data (cloud + all devices); loan code generalised to both directions.
- **2.5** "Clear all data" (typed DELETE) + Download/Restore backup (JSON); fixed cloud sync breaking on empty fields (older recurring bills/loans), data leaking between accounts on one device, duplicate sync listeners, fragile own-save detection; sign-out wipes local data; rounding (no "−₹0", 0.1+0.2); FY check uses local dates; safe-to-spend wording; savings rate counts only savings out of income.
- **2.4** Loans tab (interest, repay, close, suggestions); overdraft guards; credit-card account flag; "Saved this month" now gross (was confusing/negative); About page fixed (repo link, contact email, version); `PROJECT_CONTEXT.md` + `tests/tests.js` added.
- **2.3** Payment accounts + Transfer; quick presets; custom expense/income categories.
- **2.2** Customizable savings goals (old Hyrox/IRONMAN fund migrated); "Previous balance" as an automatic expense; safe-to-spend card.
- **2.1** Balance carry-over, History tab, Add buttons on every page, local-time dates, network-first service worker, delete confirmations.
- Earlier: password-eye fix, mobile drawer, sidebar, Firebase env-var setup, withdraw from savings, "outside income" savings, recurring bills, 80C tracker, CSV export, About page, redesigned login.

## Known limitations / gotchas
- CSV import assumes bank-style CSV (not Excel/PDF). Amounts use `.` as the decimal point. Duplicate detection ignores the description on purpose (manual entries rarely match bank text).
- PIN lock is per device and casual: someone with browser dev tools on an unlocked device can bypass it. "Forgot PIN" = sign out (PIN is removed), cloud data is untouched.
- Printable statement relies on the browser's Print dialog (choose "Save as PDF"); it lists real entries only, not the automatic "Previous balance" rows.
- Two deficit months in a row: the older shortfall shows in both months' "Spent" (cash figures stay correct).
- Account "set balance" shifts the opening balance, so older month-end balances shift too.
- Future-dated entries count in cash in hand immediately.
- CSV export lists real entries only (not the automatic "Previous balance" rows).
- Two devices changing the *same* entry at the same time: one version wins. Different entries are merged.
- Google sign-in uses a popup. The redirect fallback may fail on the Vercel domain unless `/__/auth` is proxied there and `FIREBASE_AUTH_DOMAIN` is changed to match.
- Bank messages vary; quick add is tested on ICICI, HDFC and SBI style wording. Always check the filled form.
- Email confirmation is asked for but not required (requiring it in the rules would lock out older accounts). No idle lock while a desktop tab stays open.
- Open sign-up means a stranger could use up the shared free Firebase quota. App Check, or turning sign-up off, prevents it.

## To-do list (keep current)
**Done:** per-person lending view; CSV import; year in review; editable presets; recurring income + editing; dark mode; search + filters + printable statement; PIN lock; income-vs-spend and category charts; accounts + transfers; presets; custom categories; goals; previous-balance expense; loans with interest + close suggestions; lending (owed to me); Google sign-in; overdraft guards; History; backup/restore/clear data; Reset this device; About fixes; project context + tests.
**Open, by priority:**
2. (done: search/filters/statement, PIN lock, charts, dark mode, budget alerts, undo, per-person lending, CSV import, year in review)
4. Interest reminders / due-date nudges on loans (needs a server or push; see Architecture decision).
6. Split Firestore data into per-month docs (needed only when near 1 MiB, or before adding a backend).
7. Backend only if a trigger in "Architecture decision" appears (reminders, AI, scheduled jobs).
