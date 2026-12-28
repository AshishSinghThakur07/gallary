# 11 — Deployment Guide (Consolidated)

See also [DEPLOYMENT-GUIDE.md](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/docs/production/DEPLOYMENT-GUIDE.md).

1. **Build & Verify Locally:**
   `npm ci` → `npm run lint` → `npm run typecheck` → `npm run verify:tokens` → `npm run build` → `npm run preview -- --port 4173 --strictPort`.
2. **SPA Rewrites:** Configure Netlify (`/* /index.html 200`), Vercel (`/(.*)` → `/index.html`), or Nginx (`try_files $uri $uri/ /index.html;`).
3. **Video Delivery (once `EI-28` completes):** Serve `Content-Type: video/mp4` with HTTP `Accept-Ranges: bytes`; cache hashed `dist/assets/*` immutably (`max-age=31536000`) and keep `index.html` `no-cache`.
4. **Rollout Activation Flags:** Only after `validate_media_outputs.py` reports `missing_count: 0`, set `enabled: true` / `hasAvailableMedia: true` + real URLs in `src/config/engineeringIntro.ts`, and `experienceMode: 'engineering-journey'` in `src/components/motion/exhibition-entrance/config/entrancePolicy.ts`.
5. **No automatic Git push or deployment was executed.**
