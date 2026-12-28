# Final Production Release Checklist (`FP-10`)

**Decision:** **`RELEASE BLOCKED`** *(pending Blender/FFmpeg exports & post-build live browser QA)*

## Completed & Verified
- [x] `16 / 16` Python offline validators pass (`278` `.py` files compiled)
- [x] `npm run lint` (`LINT=0`), `npm run typecheck` (`TYPECHECK=0`), `npm run verify:tokens` (`TOKENS=0`)
- [x] `npm run build` (`BUILD=0`, `vite v8.4.6`, `3165` modules, `20.14s`)
- [x] `public/robots.txt` added & copied into `dist/robots.txt` (`ROBOTS_DIST=True`)
- [x] `index.html`, `manifesto.ts`, `visit.ts` stale `"six themed zones"` copy aligned to **`seven engineering disciplines`**
- [x] `EngineeringJourneyPreloader.tsx` upgraded with `h-[100dvh]` + `duration-150` pressed/hover transitions
- [x] `EI-02` Architectural View preserved completely separate in `#about`
- [x] Safe static fallback prevents 404 video requests while `hasAvailableMedia: false`
- [x] All `7` `FP-10` production reports written under `docs/production/`
- [x] Zero unrequested Git pushes or deployments

## Required Before Launch
- [ ] Install **Blender (`3.6 LTS` or `4.x`)** and **FFmpeg/FFprobe**
- [ ] Render & encode `8 / 8` MP4/WebP files into `public/media/engineering-journey/` & pass `validate_media_outputs.py`
- [ ] Visually inspect rendered frames & resolve any `AR-01`–`AR-14` defects
- [ ] Flip `enabled: true`, `hasAvailableMedia: true` (`engineeringIntro.ts`) + `experienceMode: 'engineering-journey'` (`entrancePolicy.ts`)
- [ ] Rebuild & test live on **ASUS Vivobook 16** (Chrome/Edge/Firefox) + **POCO C75** (Android Chrome) + iOS Safari
- [ ] Add SPA rewrite rules (`public/_redirects` / `vercel.json` / Nginx) per `DEPLOYMENT-GUIDE.md`
- [ ] Confirm official tagline choice (`"Where bold ideas step off the page and into the room."` vs Chapter 02 label)
- [ ] Measure real `LCP`, `CLS`, `INP`, desktop/mobile FPS
