// The phone's Back button closes what is open, then goes back a page, then to Home, and only then leaves the app.
// Each open layer adds one step to the browser's history. NAV.depth = how many of our steps are there now.

const NAV = { depth: 0, busy: false };
const PARENT = { categories: "settings", shortcuts: "settings", review: "history" }; // pages opened from another page
function navWanted() { return (UI.tab === "home" ? 0 : PARENT[UI.tab] ? 2 : 1) + (topSheet() || UI.mobileMenuOpen ? 1 : 0); }
function navReady() { return typeof history !== "undefined" && !!history.pushState && !!AUTH.user && !LOCK.mode; }
function syncHistory() {
  if (!navReady() || NAV.busy) return;
  const want = navWanted();
  while (NAV.depth < want) history.pushState({ depth: ++NAV.depth }, "");
  if (NAV.depth > want) { NAV.busy = true; history.go(want - NAV.depth); } // finishes in onBack
}
function onBack(e) {
  const asked = !NAV.busy; NAV.busy = false;
  NAV.depth = (e.state && e.state.depth) || 0;
  if (!navReady()) return;
  if (asked && navWanted() > NAV.depth) goBack();
  syncHistory(); // also puts the step back if you chose to keep a half-filled form
}
function goBack() {
  const top = topSheet();
  if (UI.mobileMenuOpen) return closeMobileMenu();
  if (top) { PRESS = { down: null, up: null }; return top.parentElement.click(); } // same as tapping outside the sheet
  setTab(PARENT[UI.tab] || "home");
}
if (window.addEventListener && typeof history !== "undefined" && history.replaceState) {
  window.addEventListener("popstate", onBack);
  history.replaceState({ depth: 0 }, "");
}
