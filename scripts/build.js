// Runs automatically on Vercel before deploy (see "buildCommand" in vercel.json).
// 1. Copies public/ into dist/, so notes, tests and scripts are never published.
// 2. Writes dist/js/firebase-init.js with the Firebase config from environment variables, so it never touches git.
const fs = require("fs");
const path = require("path");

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
console.log("dist/ is ready.");
