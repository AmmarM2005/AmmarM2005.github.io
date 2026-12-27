# Ammar's portfolio

A plain HTML/CSS/JS website. **You never edit code to change your content** — use the online editor.

## One-time setup (about 10 minutes)

1. **Create the repo.** On GitHub, signed in as `AmmarM2005`: New repository → name it exactly `AmmarM2005.github.io` → Public.
2. **Upload the site.** Unzip `portfolio.zip` and upload everything inside the `portfolio` folder into the repo (Add file → Upload files). `index.html` must be at the top level.
   - The hidden folder `.github` (it holds an optional helper) may not upload by drag-and-drop. If it's missing, skip it; the site works without it.
3. **Turn on hosting.** Repo → Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)` → Save. Your site appears at `https://ammarm2005.github.io` in about a minute.
4. **Make an editing key (token).** GitHub → your avatar → Settings → Developer settings → Personal access tokens → *Fine-grained tokens* → Generate new token.
   - Repository access: *Only select repositories* → `AmmarM2005.github.io`
   - Permissions → Repository permissions → **Contents: Read and write**
   - Copy the token and keep it somewhere safe (a password manager).

If your repo has a different name, open `admin/config.yml` and change the `repo:` line.

## Everyday editing

1. Go to `https://ammarm2005.github.io/admin/`
2. Sign in with GitHub using your token (choose the *token* option on the login screen).
3. Pick what to edit:
   - **Intro, links & setup** — name, headline, intro text, email, social links, CV, the "Current setup" section, GitHub repo list
   - **Experience & education** — add roles/internships/degrees, with photos and PDFs (e.g. internship report)
   - **Projects** — add projects with a category, tags, repo link, photos and PDFs (report/README)
   - **Papers, articles & blog** — add papers, write posts, or upload a PDF as an article
4. Click **Save**. The website updates in about a minute. Everything — sections, filters, the die-map blocks, search for Agent View — updates by itself.

Tips: new items go to the top of their list; drag items to reorder. Uploaded photos and PDFs are stored in the `uploads/` folder of your repo.

## What's where

| Folder / file | What it is |
|---|---|
| `content/*.json` | All your text (the editor changes these) |
| `uploads/` | Photos and PDFs you upload |
| `admin/` | The online editor (`/admin/`) |
| `index.html`, `styles.css`, `*.js` | The design — leave as is |
| `index.md`, `llms.txt`, `content/bundle.js` | Generated automatically (optional helper in `.github/workflows`) |

## Editing without the online editor

`content/*.json` can also be edited by hand (any text editor). Run `node tools/build.js` afterwards to refresh the generated files.
To preview on your own computer, open a terminal in the folder and run `python3 -m http.server`, then visit http://localhost:8000 (double-clicking `index.html` also works, using the generated `content/bundle.js`).

## Command-line shortcut (optional)

    node tools/add.js article my-post.pdf     # add a PDF as an article
    node tools/add.js paper                   # add a research paper
    node tools/add.js push                    # commit and push

The falling 0/1 background is switched with the `01` button (or the menu on phones).
