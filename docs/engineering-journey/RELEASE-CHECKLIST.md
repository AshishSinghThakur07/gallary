# EI-30 — Release Checklist

**Release Decision:** **`RELEASE BLOCKED`** *(Engineering Journey video preloader lacks rendered media exports; SPA compiles cleanly in safe static fallback mode).*

## Automated & Offline Verification Results
- [x] `python -m py_compile` (`272` `.py` files under `cinematics/engineering-journey/`): exit `0`
- [x] `animation/brand_reveal.py`: exit `0` (`RRGI EXHIBITION 2026`, zero Innovathon)
- [x] `scripts/validate_master_timeline.py`: exit `0` (`Version A: 750f / 25.0s`, `Version B: 240f / 8.0s`, `errors: []`)
- [x] `scripts/render_production.py --dry-run` & `scripts/encode_final_videos.py --dry-run`: exit `0`
- [x] `scripts/validate_media_outputs.py`: runs cleanly; honestly reports **`missing_count: 8 / 8`**
- [x] Earlier offline suites (`validate_batch03`, `validate_batch05`, `quality_validation`, `validate_camera --dry-run`, `validate_kinematics`, `validate_mechanical_sequence --dry-run`, `liquid_motion`, `vehicle_motion_validation`, `validate_vehicle_continuity`, `validate_bridge_clearance`, `character_contact_validation`): all exit `0`
- [x] `npx eslint` (`EngineeringJourneyPreloader.tsx` fixed) & `npm run lint` (only fixed file re-linted cleanly after final edit; full lint had `0` other errors in `task-4661`)
- [x] `npm run typecheck`: exit `0`
- [x] `npm run verify:tokens`: exit `0` (`13/13` WCAG contrast assertions PASS)
- [x] `npm run build`: exit `0` (`vite v8.4.6`, `3165` modules, `11.18s`, `2.91 MB` assets, `FullFilmDialog` cleanly lazy-split)

## Release Blockers & Pending Checks
- [ ] **Install Blender (`3.6 LTS` or `4.x`) & FFmpeg/FFprobe** (`BLENDER=False FFMPEG=False FFPROBE=False`)
- [ ] **Render & encode `8 / 8` deliverables** into `public/media/engineering-journey/` + verify via `validate_media_outputs.py`
- [ ] **Inspect rendered frames** for `EI-06`–`EI-28` & `VR-01`–`VR-30` (replace `UNVERIFIED` scorecard entries)
- [ ] **Flip rollout flags** (`engineeringIntro.ts`: `enabled: true, hasAvailableMedia: true`, populate URLs; `entrancePolicy.ts`: `experienceMode: 'engineering-journey'`)
- [ ] **Complete live post-build browser QA** (20 preloader scenarios, route matrix, `HP-03` PBR capture, mobile/tablet/desktop viewports — blocked today by browser subagent `429` quota)
- [ ] **Confirm tagline wording** before final `EI-26` text composite (`"Where bold ideas step off the page and into the room."`)
- [ ] **Test physical devices & desktop native Fullscreen API** on `EI-02`
- [x] **No unrequested Git push or deployment performed**
