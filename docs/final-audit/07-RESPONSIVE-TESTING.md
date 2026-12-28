# 07 — Responsive & Device Testing Matrix

- **Preloader Responsive Code (`FP-05`):** `h-[100dvh] w-full`, safe-area insets on label & `Skip intro` (`min-h-[44px] min-w-[44px]`), single-source MP4 selector (`innerWidth < 768 && innerHeight >= innerWidth`).
- **Matrix Status:**
  - Mobile (`320×568`, `360×800`, `375×812`, `390×844`, `412×915`, `430×932`): Post-build live run **`UNVERIFIED`** (`429` browser quota); earlier `#programme` passed at `500px`.
  - Tablet (`768×1024`, `820×1180`, `1024×1366`): Post-build live run **`UNVERIFIED`**; earlier `#programme` passed at `860px`.
  - Desktop (`1280×720`, `1366×768`, `1440×900`, `1536×864`, `1920×1080`, `2560×1440`): Post-build live run **`UNVERIFIED`**; earlier `#programme` passed at `1440px` & `EI-02` verified live.
  - Physical devices (`ASUS Vivobook 16` Chrome/Edge/Firefox, `POCO C75` Android Chrome, iOS Safari): **`NOT TESTED`**.
