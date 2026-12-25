# PennyLog — standalone expense tracker (with cross-device sync)

A real installable app, backed by a free Firebase project. Your Firebase
config lives in Vercel's environment variables — never in the git repo.


## Step 1 — Create a free Firebase project (~3 minutes)
1. Go to https://console.firebase.google.com and sign in
2. **Add project** → any name → skip Google Analytics if you want
3. Click the **web icon (`</>`)** to register a web app, give it a nickname
4. Copy the six values shown in `firebaseConfig` — you'll need them in Step 4

## Step 2 — Turn on Email/Password sign-in
**Build → Authentication → Get started → Email/Password → Enable → Save**

## Step 3 — Turn on Firestore + set security rules
1. **Build → Firestore Database → Create database → Production mode → Enable**
2. Go to the **Rules** tab, replace everything with the contents of
   [`firebase/firestore.rules`](firebase/firestore.rules), then **Publish**.
   Do this again whenever that file changes; deploying the app does not publish it.
   This is what actually keeps your data private — not the secrecy of the key.
3. Also restrict the key: Google Cloud Console → **APIs & Services → Credentials** →
   your browser key → **Websites** → add your Vercel domain, your `*.firebaseapp.com`
   domain and `localhost`.

## Step 4 — Add your config as Vercel environment variables
This is the part that keeps the real key out of git entirely.
1. Open your project on https://vercel.com → **Settings → Environment Variables**
2. Add these six, one at a time, using the values from Step 1 (apply to
   Production, Preview, and Development):

   | Name | Value |
   |---|---|
   | `FIREBASE_API_KEY` | from `apiKey` |
   | `FIREBASE_AUTH_DOMAIN` | from `authDomain` |
   | `FIREBASE_PROJECT_ID` | from `projectId` |
   | `FIREBASE_STORAGE_BUCKET` | from `storageBucket` |
   | `FIREBASE_MESSAGING_SENDER_ID` | from `messagingSenderId` |
   | `FIREBASE_APP_ID` | from `appId` |

3. Go to **Authentication → Settings → Authorized domains** in Firebase
   console and add your Vercel domain (e.g. `penny-logv2.vercel.app`)

That's it. Vercel runs `scripts/build.js` on every deploy. It copies `public/` into
`dist/` and writes the real config to `dist/js/firebase-init.js`. Only `dist/` is
published, and the real key is never written to git.

Using your own domain for `FIREBASE_AUTH_DOMAIN` (not `*.firebaseapp.com`)? Add it to
`frame-src` in `vercel.json`, or Google sign-in will be blocked.

## Folders
| Path | What it is |
|---|---|
| `public/` | The website: `index.html`, `css/`, `js/`, `icons/`, `manifest.json`, `sw.js` |
| `firebase/` | Config template (placeholders only) and the Firestore security rules |
| `scripts/build.js` | Builds `dist/` |
| `tests/tests.js` | Automated checks: `npm test`, nothing to install |
| `docs/PROJECT_CONTEXT.md` | How the app works, its rules, and the changelog |
| `vercel.json` | Build settings and security headers |

## Running it on your computer
1. Copy `firebase/firebase-init.template.js` to `public/js/firebase-init.js` and fill in
   the real values. That file is gitignored; don't `git add -f` it.
2. Run `npx serve public` and open the address it prints. Opening `index.html` directly won't work.

## Deploying elsewhere (Netlify, GitHub Pages)
Netlify supports the same build-command + env-vars approach (Site settings
→ Environment variables, and set the build command to `npm run build`).
GitHub Pages has **no build step**, so this approach won't work there
directly — you'd need to hardcode the config (acceptable, since the
Firestore rules are the real protection) or use a GitHub Action to inject
secrets before publishing.

## Updating your GitHub repo
Files moved into folders in 4.0, so don't upload them one by one on the GitHub website.
Use `git add -A`, commit and push, so the old files in the root are removed too.
