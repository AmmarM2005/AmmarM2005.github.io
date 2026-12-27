// Saves your public GitHub contribution graph to data/heatmap.json (run by .github/workflows/heatmap.yml every few hours).
const fs = require("fs"), user = process.argv[2] || "AmmarM2005";
(async () => {
  const to = new Date(), from = new Date(to.getTime() - 365 * 864e5), f = d => d.toISOString().slice(0, 10);
  const html = await (await fetch(`https://github.com/users/${user}/contributions?from=${f(from)}&to=${f(to)}`, { headers: { "user-agent": "portfolio-heatmap" } })).text();
  const days = [], re = /<td[^>]*data-date="([\d-]+)"[^>]*data-level="(\d)"[^>]*id="([^"]+)"[^>]*>|<td[^>]*data-date="([\d-]+)"[^>]*id="([^"]+)"[^>]*data-level="(\d)"[^>]*>/g;
  const tips = {}; for (const m of html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]*)</g)) tips[m[1]] = m[2];
  let m; while ((m = re.exec(html))) {
    const date = m[1] || m[4], level = +(m[2] || m[6]), id = m[3] || m[5], t = tips[id] || "", n = /^(\d+)/.exec(t);
    days.push({ date, level, count: n ? +n[1] : 0 });
  }
  if (days.length < 200) throw new Error("could not read the contribution graph (" + days.length + " days)");
  days.sort((a, b) => a.date < b.date ? -1 : 1);
  fs.mkdirSync("data", { recursive: true });
  fs.writeFileSync("data/heatmap.json", JSON.stringify({ user, updated: new Date().toISOString(), days }));
  console.log("saved", days.length, "days");
})().catch(e => { console.error(e.message); process.exit(1); });
