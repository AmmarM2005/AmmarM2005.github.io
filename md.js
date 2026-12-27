/* md.js — builds the Markdown used by Agent View and by tools/export-md.js */
function toMarkdown(D, repos, C) {
  C = C || { papers: [], articles: [] };
  const L = [];
  const site = (typeof location !== "undefined" && location.protocol.startsWith("http")) ? location.origin + location.pathname : "";
  L.push(`# ${D.name}`, "", `> ${D.headline}`, "");
  D.bio.forEach(p => L.push(p, ""));
  L.push(`- Location: ${D.location} — ${D.status}`);
  if (D.email) L.push(`- Email: ${D.email}`);
  if (D.links.github) L.push(`- GitHub: ${D.links.github}`);
  if (D.links.githubPractice) L.push(`- GitHub (practice): ${D.links.githubPractice}`);
  if (D.links.linkedin) L.push(`- LinkedIn: ${D.links.linkedin}`);
  if (D.links.scholar) L.push(`- Scholar: ${D.links.scholar}`);
  if (D.links.cv) L.push(`- CV: ${D.links.cv}`);
  if (site) L.push(`- Website: ${site}`);
  L.push("", "## Experience", "");
  D.experience.forEach(e => {
    L.push(`### ${e.org} — ${e.role}`, `*${e.date}*`, "");
    if (e.detail) L.push(e.detail, "");
    (e.files || []).forEach(f => L.push(`- ${f.label}: ${f.file}`));
  });
  L.push("## Education", "");
  D.education.forEach(e => L.push(`- **${e.org}** — ${e.role} (${e.date})`));
  L.push("", "## Projects", "");
  Object.entries(D.categories).forEach(([key, label]) => {
    const ps = D.projects.filter(p => p.cat === key);
    if (!ps.length) return;
    L.push(`### ${label}`, "");
    ps.forEach(p => {
      const bits = [p.year, p.status].filter(Boolean).join(", ");
      L.push(`- **${p.title}**${bits ? ` (${bits})` : ""} — ${p.summary}`);
      L.push(`  - Tools: ${p.tags.join(", ")}${p.repo ? ` · Repo: https://github.com/${p.repo}` : ""}${(p.files || []).map(f => ` · ${f.label}: ${f.file}`).join("")}`);
    });
    L.push("");
  });
  if (C.papers.length) {
    L.push("## Research papers", "");
    C.papers.forEach(p => L.push(`- **${p.title}**${p.authors ? ` — ${p.authors}` : ""}${p.venue ? `, ${p.venue}` : ""}${p.year ? ` (${p.year})` : ""}${p.status ? ` [${p.status}]` : ""}${p.pdf ? ` — PDF: ${p.pdf}` : ""}${p.url ? ` — ${p.url}` : ""}${p.abstract ? `\n  - ${p.abstract}` : ""}`));
    L.push("");
  }
  if (C.articles.length) {
    L.push("## Articles & blog", "");
    C.articles.forEach(a => L.push(`- ${a.date} — **${a.title}**${a.summary ? ` — ${a.summary}` : ""}${a.url ? ` (${a.url})` : a.pdf ? ` (${a.pdf})` : ""}`));
    L.push("");
  }
  if (repos && repos.length) {
    L.push("## GitHub repositories", "");
    repos.forEach(r => L.push(`- [${r.owner}/${r.name}](${r.url})${r.desc ? ` — ${r.desc}` : ""}${r.lang ? ` · ${r.lang}` : ""}`));
    L.push("");
  }
  L.push("## Current setup", "", D.setup.intro, "");
  D.setup.readout.forEach(([k, v]) => L.push(`- ${k}: ${v}`));
  L.push("");
  D.setup.groups.forEach(g => L.push(`- **${g.label}:** ${g.items.join(", ")}`));
  L.push("", `Focus: ${D.setup.focus.map((f, i) => `#${i + 1} ${f}`).join(" · ")}`, "");
  return L.join("\n");
}

if (typeof module !== "undefined") module.exports = toMarkdown;
