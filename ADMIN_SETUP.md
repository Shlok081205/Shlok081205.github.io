# Setting up the /admin panel

The admin panel (Decap CMS) is already built into the site. It only needs a way to log you in with GitHub.
GitHub Pages can't do that by itself, so you set up a tiny free "OAuth helper" once.

## 1. Turn on GitHub Pages (once)

Repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## 2. Deploy the OAuth helper (free, about 10 minutes)

The simplest option is a Cloudflare Worker. Search GitHub for "decap cms oauth cloudflare worker"; several ready-made ones exist, with one-click deploy buttons and their own setup steps.

1. Create a free Cloudflare account and deploy the worker. You'll get a URL like `https://decap-oauth.<you>.workers.dev`.
2. On GitHub, go to **Settings → Developer settings → OAuth Apps → New OAuth App**:
   - Homepage URL: `https://shlok081205.github.io`
   - Authorization callback URL: `https://decap-oauth.<you>.workers.dev/callback` (use the path the worker's README says)
3. Copy the app's **Client ID**, generate a **Client secret**, and add both to the worker's settings as the worker's README describes.

## 3. Point the admin panel at the helper

In `public/admin/config.yml`, replace:

```yaml
base_url: https://REPLACE-WITH-YOUR-OAUTH-WORKER.workers.dev
```

with your worker URL, then commit.

## 4. Use it

Open **https://shlok081205.github.io/admin/** and choose **Login with GitHub**. Then:

- **Certifications:** add an entry and upload the certificate PDF in "Certificate PDF or image".
- **Profile, CV & links:** upload a new CV PDF.
- Edit anything else: projects, Mosaic benchmarks, education.

Choose **Publish**. That commits to `main`, and the site updates in about a minute.
