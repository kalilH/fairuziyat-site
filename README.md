# Roseyal Home – Fairuz website

A static website built from `videos.json` by `build.js` (Node 18+, no packages to install). The generated site goes into `site/`.

## New videos are added automatically
`.github/workflows/update.yml` runs on GitHub every 6 hours. It reads your channel's RSS feed, and any new video with "فيروز" in its title gets its own page, appears on the home page and the matching mood page, and is added to the sitemap. The job saves it in `videos.json` and publishes the site again. You don't need to do anything.
- To publish right away instead of waiting up to 6 hours: GitHub repo → **Actions** → *Update site* → **Run workflow**.
- Mood pages are chosen by words in the title and description (شتاء, خريف, طبيعة, نهر, ألمانيا…). Use those words in titles and new videos land on the right page.
- To build locally: `$env:SITE_URL="https://your-domain.com"; node build.js` (the output goes into `site/`).

## Before going live (one time)
1. **Domain.** Register `fairuziyat.com`, for example at Cloudflare Registrar.
2. **Impressum and Datenschutz.** A website run from Germany must have both. Generate the texts (for example at e-recht24.de), then replace the TODO in the `legal(...)` part of `build.js`.
3. **GitHub (free).** Create a repo and push this folder. Then in the repo:
   - **Settings → Pages → Source: GitHub Actions**
   - **Settings → Secrets and variables → Actions → Variables → New:** `SITE_URL` = `https://fairuziyat.com`
   - **Settings → Pages → Custom domain:** `fairuziyat.com`. Add the DNS records GitHub shows you at your registrar, then tick *Enforce HTTPS*.
4. **Google Search Console.** Add the domain, verify it, then submit `https://fairuziyat.com/sitemap.xml`. Do the same in Bing Webmaster Tools, which sends you Bing and MSN traffic.
5. **Link the site from YouTube.** Put the website link in the channel's About section and in every video description.

## What is on the site
- `/`: most-viewed videos, mood links, and all Fairuz videos
- `/fairuz-morning-songs/`: guide article aimed at the search phrase "أجمل أغاني فيروز الصباحية"
- `/winter/ /autumn/ /nature/ /germany/`: mood pages with original intro text
- `/v/<id>/`: one page per video with a fast player (YouTube loads only when the visitor clicks play), the description, related videos, and "watch on YouTube" and subscribe buttons
- `sitemap.xml` with video entries, `robots.txt`, VideoObject/Breadcrumb structured data, and Open Graph tags for WhatsApp and Facebook previews

To add a mood page, add an entry to `TOPICS` in `build.js`.
