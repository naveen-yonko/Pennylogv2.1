// Runs automatically on Vercel before deploy (see "buildCommand" in vercel.json).
// 1. Copies public/ into dist/, so notes, tests and scripts are never published.
// 2. Writes dist/js/firebase-init.js with the Firebase config from environment variables, so it never touches git.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = path.join(__dirname, "..");
const KEYS = ["FIREBASE_API_KEY", "FIREBASE_AUTH_DOMAIN", "FIREBASE_PROJECT_ID", "FIREBASE_STORAGE_BUCKET", "FIREBASE_MESSAGING_SENDER_ID", "FIREBASE_APP_ID"];

const missing = KEYS.filter((k) => !process.env[k]);
if (missing.length) {
  console.error("Missing required environment variables:", missing.join(", "));
  console.error("Set these in Vercel: Project Settings -> Environment Variables");
  process.exit(1);
}

const out = path.join(ROOT, "dist");
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(ROOT, "public"), out, { recursive: true });

let config = fs.readFileSync(path.join(ROOT, "firebase", "firebase-init.template.js"), "utf8");
KEYS.forEach((k) => { config = config.replace(`"__${k}__"`, () => JSON.stringify(process.env[k].trim())); });
if (/"__FIREBASE_\w+__"/.test(config)) { console.error("firebase-init.template.js still has an unfilled placeholder."); process.exit(1); }
fs.writeFileSync(path.join(out, "js", "firebase-init.js"), config);

// The same id in the page and in version.json lets an open app notice that a newer version is online.
// It is made from the app's own files, so a change to the README, tests or notes doesn't show the update message.
const filesIn = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((f) => f.isDirectory() ? filesIn(path.join(dir, f.name)) : [path.join(dir, f.name)]);
const hash = crypto.createHash("sha256");
filesIn(out).map((f) => [path.relative(out, f).split(path.sep).join("/"), f]).sort((a, b) => (a[0] < b[0] ? -1 : 1))
  .forEach(([name, f]) => { const data = fs.readFileSync(f); hash.update(name + "\0" + data.length + "\0").update(data); });
const build = hash.digest("hex").slice(0, 16);
const page = path.join(out, "index.html"), html = fs.readFileSync(page, "utf8"), stamped = html.replace('<meta name="build" content="dev" />', `<meta name="build" content="${build}" />`);
if (stamped === html) { console.error("index.html has no build tag to fill in."); process.exit(1); }
fs.writeFileSync(page, stamped);
fs.writeFileSync(path.join(out, "version.json"), JSON.stringify({ build }));
console.log("dist/ is ready.");
