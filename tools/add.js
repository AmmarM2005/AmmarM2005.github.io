#!/usr/bin/env node
/* One-command publishing:
     node tools/add.js paper      add a research paper (optionally copy its PDF into /papers)
     node tools/add.js article [file.pdf]   add a blog post / article from a PDF, a .md file, or an external link
     node tools/add.js push       commit everything and push to GitHub
   Then it rebuilds index.md / llms.txt and (if you say yes) commits and pushes. */
const fs = require("fs"), path = require("path"), readline = require("readline"), cp = require("child_process");
const ROOT = path.join(__dirname, ".."), CFILE = path.join(ROOT, "content", "writing.json");
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q, d) => new Promise(r => rl.question(q + (d ? ` [${d}]` : "") + ": ", a => r(a.trim() || d || "")));
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "post";
const clean = p => p.replace(/^["']|["']$/g, "").replace(/^~/, process.env.HOME || "~");
const load = () => JSON.parse(fs.readFileSync(CFILE, "utf8"));
const save = c => fs.writeFileSync(CFILE, JSON.stringify(c, null, 2) + "\n");
const git = (...a) => cp.spawnSync("git", a, { cwd: ROOT, stdio: "inherit" }).status === 0;

async function push(msg) {
  cp.execSync("node tools/build.js", { cwd: ROOT, stdio: "inherit" });
  if (!fs.existsSync(path.join(ROOT, ".git"))) { console.log("\nThis folder isn't a git repo yet. Run once:  git init && git remote add origin <your-repo-url>"); return; }
  if ((await ask("Commit and push to GitHub now? (y/n)", "y")).toLowerCase().startsWith("y"))
    git("add", "-A") && git("commit", "-m", msg) && git("push") && console.log("\nPushed ✔  — GitHub Pages updates in about a minute.");
}

(async () => {
  const kind = (process.argv[2] || "").toLowerCase();
  if (kind === "push") { await push(await ask("Commit message", "Update portfolio")); return rl.close(); }
  if (!["paper", "article"].includes(kind)) { console.log("Usage: node tools/add.js paper | article | push"); return rl.close(); }
  const c = load();
  if (kind === "paper") {
    const title = await ask("Title");
    const p = { title, authors: await ask("Authors (optional)"), venue: await ask("Venue / journal / conference"), year: await ask("Year", String(new Date().getFullYear())),
      status: await ask("Status (Published / Accepted / Under review / Preprint / Presented)", "Published"), url: await ask("DOI or link (optional)"), pdf: "", abstract: await ask("Abstract (one line, optional)") };
    const pdf = clean(await ask("Path to PDF (optional, drag the file here)"));
    if (pdf && fs.existsSync(pdf)) { fs.mkdirSync(path.join(ROOT, "papers"), { recursive: true }); const f = slug(title) + ".pdf"; fs.copyFileSync(pdf, path.join(ROOT, "papers", f)); p.pdf = "papers/" + f; }
    else if (pdf) console.log("  (PDF not found — skipped)");
    c.papers.unshift(p); save(c); console.log(`\nAdded paper: ${title}`); await push("Add paper: " + title);
  } else {
    const given = clean(process.argv[3] || "");
    const title = await ask("Title", given && fs.existsSync(given) ? path.basename(given).replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ") : "");
    const a = { slug: slug(title), title, date: await ask("Date", new Date().toISOString().slice(0, 10)), summary: await ask("One-line summary"),
      tags: (await ask("Tags (comma-separated)")).split(",").map(s => s.trim()).filter(Boolean), url: "", pdf: "", body: "" };
    const src = given || clean(await ask("Path to a PDF or .md file (drag it here), or a https:// link"));
    if (/^https?:\/\//.test(src)) a.url = src;
    else if (src && /\.pdf$/i.test(src) && fs.existsSync(src)) { fs.mkdirSync(path.join(ROOT, "posts"), { recursive: true }); const f = a.slug + ".pdf"; fs.copyFileSync(src, path.join(ROOT, "posts", f)); a.pdf = "posts/" + f; }
    else if (src && fs.existsSync(src)) { a.body = fs.readFileSync(src, "utf8").replace(/^# .*\n+/, ""); fs.mkdirSync(path.join(ROOT, "posts"), { recursive: true }); fs.writeFileSync(path.join(ROOT, "posts", a.slug + ".md"), a.body); }
    else { console.log("No valid source given — nothing added."); return rl.close(); }
    c.articles = c.articles.filter(x => x.slug !== a.slug); c.articles.unshift(a); save(c); console.log(`\nAdded article: ${title}`); await push("Add article: " + title);
  }
  rl.close();
})();
