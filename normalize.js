/* normalize.js — turns the raw content/*.json files into the DATA / CONTENT objects the page uses.
   Shared by the browser (loader.js) and by tools/build.js, so both always agree. */
(function (root) {
  function path(p) { return typeof p === "string" ? p.trim().replace(/^\/+/, "") : ""; }       // "/uploads/a.png" -> "uploads/a.png"
  function arr(a) { return Array.isArray(a) ? a : []; }
  function str(s) { return typeof s === "string" ? s : (s == null ? "" : String(s)); }
  function images(l) {
    return arr(l).map(function (i) { return typeof i === "string" ? { src: path(i), caption: "" } : { src: path(i && i.src), caption: str(i && i.caption) }; })
      .filter(function (i) { return i.src; });
  }
  function files(l) {
    return arr(l).map(function (f) { return { label: str(f && f.label) || "File", file: path(f && f.file) }; }).filter(function (f) { return f.file; });
  }
  function links(l) {
    return arr(l).map(function (x) { return { label: str(x && x.label) || "Link", url: str(x && x.url).trim() }; }).filter(function (x) { return x.url; });
  }
  function slug(s) { return str(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "post"; }
  function row(e) {
    return { org: str(e.org), role: str(e.role), date: str(e.date), detail: str(e.detail), images: images(e.images), files: files(e.files), links: links(e.links) };
  }
  function build(B) {
    var s = B.site || {}, ex = B.experience || {}, pr = B.projects || {}, wr = B.writing || {}, st = s.setup || {}, gh = s.github || {}, ln = s.links || {};
    var cats = B.categories && Object.keys(B.categories).length ? B.categories : { silicon: "Silicon", devices: "Devices", ml: "ML", tools: "Tools" };
    var DATA = {
      name: str(s.name), headline: str(s.headline), email: str(s.email), location: str(s.location), status: str(s.status),
      bio: arr(s.bio).map(str).filter(Boolean),
      card: { role: str(s.card && s.card.role), intro: str(s.card && s.card.intro), photo: path(s.card && s.card.photo) },
      links: { github: str(ln.github), githubPractice: str(ln.githubPractice), linkedin: str(ln.linkedin), scholar: str(ln.scholar), cv: path(ln.cv) || str(ln.cv) },
      experience: arr(ex.experience).map(row),
      education: arr(ex.education).map(row),
      categories: cats,
      projects: arr(pr.projects).map(function (p) {
        return { title: str(p.title), cat: str(p.cat), status: str(p.status), year: str(p.year), summary: str(p.summary), tags: arr(p.tags).map(str).filter(Boolean),
          repo: str(p.repo).replace(/^https?:\/\/github\.com\//, ""), links: links(p.links), images: images(p.images), files: files(p.files) };
      }),
      setup: {
        intro: str(st.intro), host: str(st.host) || "user@host",
        readout: arr(st.readout).map(function (r) { return Array.isArray(r) ? [str(r[0]), str(r[1])] : [str(r && r.k), str(r && r.v)]; }),
        groups: arr(st.groups).map(function (g) { return { label: str(g.label), items: arr(g.items).map(str) }; }),
        focus: arr(st.focus).map(str)
      },
      github: { accounts: arr(gh.accounts), hide: arr(gh.hide), fallback: arr(gh.fallback) }
    };
    var CONTENT = {
      papers: arr(wr.papers).map(function (p) { return { title: str(p.title), authors: str(p.authors), venue: str(p.venue), year: str(p.year), status: str(p.status), url: str(p.url), pdf: path(p.pdf), abstract: str(p.abstract), images: images(p.images) }; }),
      articles: arr(wr.articles).map(function (a) { return { slug: str(a.slug) || slug(a.title), title: str(a.title), date: str(a.date), summary: str(a.summary), tags: arr(a.tags).map(str).filter(Boolean), url: str(a.url), pdf: path(a.pdf), body: str(a.body), images: images(a.images) }; })
    };
    return { DATA: DATA, CONTENT: CONTENT };
  }
  var api = { build: build, slug: slug };
  if (typeof module !== "undefined") module.exports = api; else root.Normalize = api;
})(typeof window !== "undefined" ? window : this);
