// Tells people when a newer version is online, and shows what changed after they update.
// The build writes the same id into index.html and version.json. If they differ, this copy is old.

const UPDATE = { ready: false, checkedAt: 0, hidden: false };
const NEWS_KEY = "pennylog-news-seen";
function buildId() { const m = document.querySelector && document.querySelector('meta[name="build"]'); return (m && m.content) || "dev"; }
// Returns true (newer version online), false (up to date) or null (couldn't check)
async function checkForUpdate() {
  if (buildId() === "dev") return null; // running from the source folder
  UPDATE.checkedAt = Date.now();
  try {
    const res = await fetch("version.json", { cache: "no-store" });
    if (!res.ok) return null;
    const { build } = await res.json();
    if (typeof build !== "string" || !build) return null;
    const was = UPDATE.ready; UPDATE.ready = build !== buildId();
    if (UPDATE.ready && !was) UPDATE.hidden = false;
    drawUpdateBar();
    return UPDATE.ready;
  } catch (e) { return null; } // offline
}
function drawUpdateBar() {
  const el = document.getElementById("updateBar"); if (!el) return;
  const show = UPDATE.ready && !UPDATE.hidden;
  el.className = show ? "update-bar show" : "update-bar";
  el.innerHTML = show ? `<span><strong>New version available.</strong> Update to get the latest features and fixes.</span><span class="update-btns"><button class="later" data-click="updateLater()">Later</button><button data-click="updateNow()">Update now</button></span>` : "";
}
function updateLater() { UPDATE.hidden = true; drawUpdateBar(); } // asks again the next time the app is opened
function updateNow() {
  if (isEditing() && !LOCK.mode && !confirm("Update now? Anything typed but not saved will be lost.")) return;
  location.reload(); // saved entries, and changes still waiting to sync, are kept on the device
}
async function checkUpdateTapped() {
  const el = document.getElementById("updateMsg"); if (el) el.textContent = "Checking\u2026";
  const r = await checkForUpdate();
  if (r) { UPDATE.hidden = false; drawUpdateBar(); }
  const now = document.getElementById("updateMsg");
  if (now) now.textContent = r === null ? "Couldn't check. Try again when you're online." : r ? "A new version is available." : "You have the latest version.";
}
// An installed app can stay open in the background for days, so check each time someone comes back to it
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible") return;
  if (UPDATE.ready) { UPDATE.hidden = false; drawUpdateBar(); }
  if (Date.now() - UPDATE.checkedAt > 60000) checkForUpdate();
});
if (window.addEventListener) {
  window.addEventListener("load", () => { checkForUpdate(); setInterval(checkForUpdate, 3600000); });
  window.addEventListener("online", () => checkForUpdate());
}

// ---- what's new ---- Shown on Home once per device and version. Change this list with APP_VERSION.
const NEWS = [
  ["Quick add", "Type \u201cchai 20 yesterday\u201d or paste a bank message. The box is on this page.", "openQuickAdd()", "Try it"],
  ["Balance check", "Compare an account with your real balance and log what's missing.", "openAccounts()", "Open"],
  ["Splits", "Share a bill with friends, or split one purchase across categories. Both are at the bottom of the expense form.", "openForm('expense')", "Open"],
  ["Total budget and auto-logging", "Set one budget for the whole month, and let recurring bills log themselves.", "setTab('goals')", "Goals"],
];
function newsSeen() { try { return localStorage.getItem(NEWS_KEY) === APP_VERSION; } catch (e) { return true; } }
function closeNews() { try { localStorage.setItem(NEWS_KEY, APP_VERSION); } catch (e) { /* ignore */ } render(); }
function newsCard() {
  if (newsSeen() || !DB.txns.length) return ""; // a brand-new user has nothing to compare with
  return `<div class="card" style="border-color:var(--brass)">
    ${sectionLabel("What's new in " + APP_VERSION)}
    ${NEWS.map(([title, text, action, label]) => `<div class="row" style="cursor:default;gap:12px"><div style="min-width:0"><p style="font-size:13.5px;font-weight:600;margin:0">${title}</p><p style="font-size:12px;color:var(--ink-soft);margin:2px 0 0">${text}</p></div>
      <button class="btn-ghost" style="flex-shrink:0;padding:8px 12px;font-size:12.5px" data-click="${action}" aria-label="${label}: ${title}">${label}</button></div>`).join("")}
    <button class="btn-primary" style="margin-top:12px" data-click="closeNews()">Got it</button></div>`;
}
function openQuickAdd() { openForm("expense"); const el = document.getElementById("quickText"); if (el && el.focus) el.focus(); }
