# shlok081205.github.io

Personal portfolio of **Shlok Patel**, ML engineer working on LLM compression, fine-tuning and evaluation.

Live at **https://shlok081205.github.io**

## How it works

- **React + Vite** single-page site.
- **All text and files live in `public/content/*.json` and `public/uploads/`.** The code reads them at runtime, so you rarely need to touch the code.
- **Admin panel at `/admin`** ([Decap CMS](https://decapcms.org)). Log in with GitHub to edit content and upload PDFs (certificates, a new CV). Each save becomes a commit.
- **GitHub Actions** (`.github/workflows/deploy.yml`) builds and deploys to GitHub Pages on every push to `main`.

## Editing content

| What | Where |
|---|---|
| Headline, intro, links, CV, skills, hero stats | `public/content/profile.json` |
| Mosaic benchmarks | `public/content/mosaic.json` |
| Projects | `public/content/projects.json` |
| Hugging Face models, Kaggle datasets | `public/content/artifacts.json` |
| Experience, education, achievements | `public/content/experience.json` |
| Certifications (with optional PDF) | `public/content/certifications.json` |
| GitHub Wrapped 2026 (`/wrapped/`) | `public/wrapped/index.html`, homepage teaser in `src/sections/Wrapped.jsx` |
| PDFs and images | `public/uploads/` |

Use the admin panel (see [ADMIN_SETUP.md](ADMIN_SETUP.md)), or edit the JSON directly on GitHub.

## Run locally

```bash
npm install
npm run dev
```

To try the admin panel locally without logging in, run `npx decap-server` in a second terminal and open http://localhost:5173/admin/.
