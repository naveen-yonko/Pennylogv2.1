<p align="center"><img src="public/icons/icon-192.png" width="88" alt="PennyLog logo"></p>
<h1 align="center">PennyLog</h1>
<p align="center">A personal money tracker for India: what you earn, spend, save, lend and owe, in one place.<br>Works on phone and desktop, installs like an app, and works offline.</p>
<p align="center"><a href="https://pennylogv21.vercel.app"><b>Open the app</b></a> · <a href="#run-your-own-copy">Run your own copy</a> · <a href="https://github.com/naveen-yonko/Pennylogv2.1/issues">Report a bug</a></p>

<p align="center">
  <img src="docs/screenshots/home.png" width="30%" alt="Home page with cash in hand, budget alerts and this month's totals">
  <img src="docs/screenshots/quick-add.png" width="30%" alt="Add entry form filled in from a pasted bank message">
  <img src="docs/screenshots/spending-dark.png" width="30%" alt="Spending page in dark mode, comparing needs and wants">
</p>
<p align="center"><sub>Screenshots use made-up data.</sub></p>

## Features

**Add entries quickly**
- Type `chai 20 yesterday`, or paste a bank SMS, and the form fills itself in. You check it before saving.
- Tap a category, or let a note like "chai" pick it. Sums like `120+45` work in the amount box.
- Shortcuts for what you log often, and home-screen shortcuts
- Import a PhonePe statement (PDF) or a bank statement (CSV), with likely duplicates marked

**Know where you stand**
- Separate accounts (cash, bank, credit card) with transfers and a balance check
- A safe-to-spend amount per day, and a month-end forecast
- Budgets per category and for the whole month, with alerts
- A spending calendar, charts, needs vs wants, a year in review, and a statement you can print

**Plan ahead**
- Savings goals, SIPs, and 80C progress for PPF and ELSS
- Recurring bills and income, logged automatically if you want
- Loans in both directions, with interest and repayments
- Split a bill with friends and ask for your share, or split one purchase across categories

**Your data**
- Syncs between devices and merges changes made offline
- PIN lock, dark mode, backup and restore, CSV export
- Delete your data or your whole account at any time

## Privacy and security

- Each account's data is one document in Firebase Firestore. The [security rules](firebase/firestore.rules) let only its owner read or change it.
- Data is encrypted in transit and by Google on its servers, but it is **not end-to-end encrypted**. Whoever runs the Firebase project can technically see it. For full control, [run your own copy](#run-your-own-copy).
- Pasted bank messages and statement files are read on your device and are not uploaded or stored. Only the entries you save are kept.
- There are no ads and no analytics.
- The PIN stops someone casually opening the app on your device. It does not encrypt the data.
- This repo contains no keys. The Firebase web config is added at build time. Browsers can always see that config, and that is normal: the rules protect the data, not the config.

Found a security problem? Please don't open a public issue. Email the contact address on the app's About page (`CONTACT_EMAIL` in [`public/js/core.js`](public/js/core.js)).

## Built with

Plain HTML, CSS and JavaScript with no framework, Firebase (Authentication and Firestore), and Vercel hosting.

## Run your own copy

You need free [Firebase](https://console.firebase.google.com) and [Vercel](https://vercel.com) accounts.

### 1. Set up Firebase
1. Create a project, then register a **web app** (`</>`). Keep the six `firebaseConfig` values it shows.
2. **Authentication → Sign-in method:** turn on **Email/Password**. Turn on **Google** too if you want it.
3. **Firestore Database:** create a database in **production mode**. Open **Rules**, replace everything with [`firebase/firestore.rules`](firebase/firestore.rules), and **Publish**.

Publish the rules again whenever that file changes. Deploying the app doesn't do it.

### 2. Deploy to Vercel
1. Fork this repo and import it into Vercel.
2. Add these under **Settings → Environment Variables**, then deploy:

   | Name | Firebase value |
   |---|---|
   | `FIREBASE_API_KEY` | `apiKey` |
   | `FIREBASE_AUTH_DOMAIN` | `authDomain` |
   | `FIREBASE_PROJECT_ID` | `projectId` |
   | `FIREBASE_STORAGE_BUCKET` | `storageBucket` |
   | `FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` |
   | `FIREBASE_APP_ID` | `appId` |

3. Replace `pennylogv21.vercel.app` with your own address in `public/index.html`, `public/robots.txt` and `public/sitemap.xml`, so search results and link previews point to your copy.

### 3. Lock it down
1. **Firebase → Authentication → Settings → Authorized domains:** add your Vercel domain.
2. **Google Cloud Console → APIs & Services → Credentials:** open the browser key and limit it to your websites: your Vercel domain, your `*.firebaseapp.com` domain, and `localhost` for development.
3. If `FIREBASE_AUTH_DOMAIN` is your own domain and not `*.firebaseapp.com`, add it to `frame-src` in [`vercel.json`](vercel.json), or Google sign-in will be blocked.

## Develop

You need [Node.js](https://nodejs.org). There is nothing to install.

```bash
npm test             # run the checks
npx serve public     # open the app locally
```

To sign in locally, first copy `firebase/firebase-init.template.js` to `public/js/firebase-init.js` and fill in your values. That file is gitignored, so keep it that way.

| Path | What it is |
|---|---|
| `public/` | The app: page, styles, scripts, icons, service worker |
| `firebase/` | Config template and Firestore rules |
| `scripts/build.js` | Copies `public/` to `dist/` and adds the config |
| `tests/tests.js` | Automated checks |
| `docs/PROJECT_CONTEXT.md` | How the app works, its money rules, and the changelog |

Bug reports and suggestions are welcome in [Issues](https://github.com/naveen-yonko/Pennylogv2.1/issues). For code changes, read the project notes first and make sure `npm test` passes.

## Licence

PDF reading uses Mozilla's [pdf.js](https://github.com/mozilla/pdf.js) (Apache 2.0, [licence](public/vendor/pdfjs/LICENSE)).

[MIT](LICENSE) for everything else. You can use, change and share this code, as long as you keep the copyright notice.
