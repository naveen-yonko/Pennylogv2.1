// Sets light or dark before the first paint, so the page never flashes. A separate file because the
// security policy (vercel.json) blocks scripts written inside the page.
try {
  var m = localStorage.getItem("pennylog-theme");
  var d = m === "dark" || (m !== "light" && window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.setAttribute("data-theme", d ? "dark" : "light");
} catch (e) {}
