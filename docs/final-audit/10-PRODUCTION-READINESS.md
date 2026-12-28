# 10 — Production Readiness Assessment

**Release Decision:** **`RELEASE BLOCKED`** *(for the Engineering Journey video preloader feature)*  
*(Note: The core React/Vite exhibition SPA itself compiles cleanly and operates safely with static branding fallback + preserved `EI-02` Architectural View.)*

## Release Blockers
1. **Missing Media Toolchain:** Install **Blender (`3.6 LTS` or `4.x`)** and **FFmpeg/FFprobe**.
2. **Missing Video Deliverables (`0 / 8`):** Render & encode `intro`/`film` desktop+mobile MP4s & WebP posters into `public/media/engineering-journey/` and pass `scripts/validate_media_outputs.py`.
3. **Unverified Rendered Frames:** Visual inspection of `EI-06`–`EI-28`, `VR-01`–`VR-30`, and `AR-01`–`AR-14` outputs has not happened yet.
4. **Unverified Post-Build Live Browser QA:** Browser subagent stopped on `429 RESOURCE_EXHAUSTED`; desktop/mobile responsive sweep, `HP-03` PBR capture, Lighthouse, and real CWV/FPS benchmarks remain pending.

## Non-Blocking Confirmations Before Launch
- Confirm official tagline (`"Where bold ideas step off the page and into the room."` in `src/config/navigation.ts:118` vs Chapter 02 label `"Ideas Beyond Boundaries"`).
- Add host SPA rewrite configuration (`public/_redirects`, `vercel.json`, or Nginx).
- Test native Fullscreen API on desktop Chrome/Edge/Firefox & physical `POCO C75`.
