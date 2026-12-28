# Deployment Guide (`FP-10`)

**Do NOT deploy the Engineering Journey video preloader until `EI-28` produces all `8` real MP4/WebP files.** The website SPA itself safely deploys in static branding fallback mode.

## 1. Local Build & Preview Commands
```powershell
npm ci
npm run lint
npm run typecheck
npm run verify:tokens
npm run build
npm run preview -- --port 4173 --strictPort
```

## 2. SPA Hosting Configuration (Required for Direct Route Refreshes)
All React Router routes (`/projects`, `/projects/:projectId`, `/gallery`, `/visit`, `/style-guide`, redirects `/about`, `/exhibition`, `/programme`) require rewriting unknown non-file paths to `/index.html`:
- **Netlify (`public/_redirects`):** `/* /index.html 200`
- **Vercel (`vercel.json`):** rewrite `/(.*)` → `/index.html`
- **Nginx:** `try_files $uri $uri/ /index.html;`

## 3. Video Delivery Requirements (After `EI-28`)
- Place verified files inside `public/media/engineering-journey/`:
  - `intro-desktop.mp4`, `intro-mobile.mp4`, `film-desktop.mp4`, `film-mobile.mp4`
  - `intro-desktop.webp`, `intro-mobile.webp`, `film-desktop.webp`, `film-mobile.webp`
- Ensure host serves `Content-Type: video/mp4` with **HTTP `Accept-Ranges: bytes`** for Safari/iOS seeking.
- Cache hashed `dist/assets/*` as `public, max-age=31536000, immutable`; keep `index.html` `no-cache`.

## 4. Generating & Enabling the Preloader Media
1. Install **Blender (`3.6 LTS` or `4.x`)** and **FFmpeg/FFprobe**.
2. Build `.blend` scene (`cinematics/engineering-journey/scripts/build_scene.py`), render (`render_production.py`), encode (`encode_final_videos.py`), and validate (`validate_media_outputs.py`).
3. Set `enabled: true`, `hasAvailableMedia: true`, and real URLs in `src/config/engineeringIntro.ts`.
4. Set `experienceMode: 'engineering-journey'` in `src/components/motion/exhibition-entrance/config/entrancePolicy.ts`.
5. Rebuild (`npm run build`) and run full live browser QA on **ASUS Vivobook 16** + **POCO C75**.
