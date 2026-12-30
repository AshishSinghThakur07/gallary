# Mobile Responsive Audit (`M01`–`M15`)

**Project:** RRGI TECHEXPO  
**Date:** 2026-12-30  
**Scope:** Batch 01 Foundation (`M01`–`M05`) + Batch 02 Preloader, Hero, Project Tiles, 3D & Scroll (`M06`–`M10`) + Batch 03 Touch, Buttons/Icons, Media, Forms & Footer (`M11`–`M15`).  
**Desktop lock:** All rules at `>= 1024px` (and `>= 768px` heading scale) are strictly preserved.

## 1. Existing Architecture Summary
- **Framework:** React 19, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), GSAP 3, R3F/Three.js.
- **Breakpoints:** Mobile `<768px` (`4 cols`), Tablet `768–1023px` (`8 cols`), Desktop `>= 1024px` (`12 cols`, max `1600px`). Primary nav switches to mobile drawer below `69rem` (`1104px`).
- **Central tokens:** `src/styles/tokens.css`, `src/styles/base.css`, `src/styles/motion.css`, `src/lib/motion.ts`.
- **Fonts:** Self-hosted variable fonts (`Space Grotesk`, `Fraunces`, `Manrope`).

## 2. Measured Findings & Implemented Fixes (`M01`–`M05`)

| Severity | Area | Root Cause / Before Measurement | Implemented Correction | Status |
|---|---|---|---|---|
| **P1** | `M05` Mobile Menu Stagger | `FullscreenMenu` staggered `18` separate `[data-menu-link-inner]` nodes (`0.06s` each), leaving `05 Programme` and `06 Gallery` invisible at `550ms` on `320×568` (`~1.76s` total reveal). | Animated `6` `[data-menu-row]` rows (`0.04s` stagger, `0.28s` duration → `<420ms` complete), added `100dvh` + `overscroll-contain`, tightened close to `0.24s`. | **Fixed & Visually Verified** |
| **P1** | `M03` Hero `<h1>` Oversizing | Mobile `clamp(2.75rem,13vw,5.25rem)` jumped to `78px` at `600×960` and `84px` at `667×375` landscape (dropping abruptly to `57.6px` at `768px`). | Scoped mobile `<768px` `<h1>` to `clamp(2.25rem,0.25rem+9.2vw,3.25rem)` plus compact landscape cap (`2.5rem` at `max-height:460px, max-width:960px`). Desktop `>= 768px` unchanged (`108px` at `1440px`). | **Fixed & Verified** |
| **P1** | `M05` Touch Target Sizes | `11` controls below `40px` height at `390×844`: header brand link (`23px`), `5× 3D Podium` (`36px`), `5× Explore project` (`38px`). | Applied `min-h-[44px] lg:min-h-0` on header brand link and `min-h-[44px] lg:min-h-[36px]/[38px]` on project rail controls. Post-fix `SMALL_TARGETS: []`. | **Fixed & Verified** |
| **P2** | `M02` Safe-Area Insets | `index.html` lacked `viewport-fit=cover`, and `GlobalHeader` lacked `env(safe-area-inset-*)` top/left/right padding. | Added `viewport-fit=cover` (user zoom kept enabled) and safe-area top/horizontal padding + matching header spacer on `<lg`. | **Fixed & Verified** |
| **P2** | `M03` Compact Heading Scale | `.type-section-arch`/`.type-directory` stayed flat at `32px` on `320px` phones. | Scoped mobile `<768px` token to `clamp(1.75rem,0.95rem+4vw,2.125rem)` (`28px` at `320px` → `30.8px` at `390px` → `34px` at `480px`), restoring exact `clamp(2rem,1.35rem+2.4vw,3.5rem)` at `>= 768px`. | **Fixed & Verified** |
| **P2** | `M04` Mobile Gutters | `--grid-margin` stayed `20px` even on `320px` compact phones. | Refined mobile `<768px` `--grid-margin` to `clamp(1rem,0.25rem+3.75vw,1.5rem)` (`16px` at `320px` → `18.6px` at `390px` → `24px` at `600px+`). Tablet/desktop untouched. | **Fixed & Verified** |
| **P2** | `M05` Mobile Navbar Height | Mobile header used `68px` (`60px` scrolled) even on `320×568` and landscape phones. | Tightened mobile tokens to `60px` (`56px` scrolled); desktop locked at `84px` / `68px`. | **Fixed & Verified** |

## 3. 24-Viewport Verification Matrix (`before` → `after`)

Headless Microsoft Edge CDP (`document.documentElement.scrollWidth - clientWidth`, `overflow = 0` on **all 24/24 viewports**, `h2Uniform = true` on **all 24/24 viewports**, `0` console errors):

| Viewport | Overflow | Header (px) | Hero `<h1>` (before → after) | Main `<h2>` (before → after) | Gutter (before → after) |
|---|---:|---:|---|---|---|
| `320×568` | `0px` | `68 → 60` | `44px → 36px` | `32px → 28px` | `20px → 16px` |
| `344×640` | `0px` | `68 → 60` | `44.72px → 36px` | `32px → 28.96px` | `20px → 16.9px` |
| `360×640` | `0px` | `68 → 60` | `46.8px → 37.12px` | `32px → 29.6px` | `20px → 17.5px` |
| `360×800` | `0px` | `68 → 60` | `46.8px → 37.12px` | `32px → 29.6px` | `20px → 17.5px` |
| `375×667` | `0px` | `68 → 60` | `48.75px → 38.5px` | `32px → 30.2px` | `20.01px → 18.06px` |
| `375×812` | `0px` | `68 → 60` | `48.75px → 38.5px` | `32px → 30.2px` | `20.01px → 18.06px` |
| `384×854` | `0px` | `68 → 60` | `49.92px → 39.33px` | `32px → 30.56px` | `20.11px → 18.4px` |
| `390×844` | `0px` | `68 → 60` | `50.7px → 39.88px` | `32px → 30.8px` | `20.17px → 18.63px` |
| `393×852` | `0px` | `68 → 60` | `51.09px → 40.16px` | `32px → 30.92px` | `20.21px → 18.74px` |
| `412×915` | `0px` | `68 → 60` | `53.56px → 41.90px` | `32px → 31.68px` | `20.41px → 19.45px` |
| `414×896` | `0px` | `68 → 60` | `53.82px → 42.09px` | `32px → 31.76px` | `20.43px → 19.53px` |
| `428×926` | `0px` | `68 → 60` | `55.64px → 43.38px` | `32px → 32.32px` | `20.58px → 20.05px` |
| `430×932` | `0px` | `68 → 60` | `55.9px → 43.56px` | `32px → 32.4px` | `20.60px → 20.13px` |
| `480×900` | `0px` | `68 → 60` | `62.4px → 48.16px` | `33.12px → 34px` | `21.14px → 22px` |
| `600×960` | `0px` | `68 → 60` | `78px → 52px` | `36px → 34px` | `22.42px → 24px` |
| `768×1024` | `0px` | `68 → 60` | `57.6px` (locked) | `40.03px` (locked) | `28px` (locked) |
| `820×1180` | `0px` | `68 → 60` | `61.5px` (locked) | `41.28px` (locked) | `30.44px` (locked) |
| `667×375` (land) | `0px` | `68 → 60` | `84px → 40px` | `37.61px → 34px` | `23.14px → 24px` |
| `844×390` (land) | `0px` | `68 → 60` | `63.3px → 40px` | `41.86px` (locked) | `31.56px` (locked) |
| `915×412` (land) | `0px` | `68 → 60` | `68.63px → 40px` | `43.56px` (locked) | `34.89px` (locked) |
| `1280×720` | `0px` | `84` (locked)* | `96px` (locked) | `52.32px` (locked) | `58.08px` (locked) |
| `1366×768` | `0px` | `84` (locked) | `102.45px` (locked) | `54.38px` (locked) | `61.52px` (locked) |
| `1440×900` | `0px` | `84` (locked) | `108px` (locked) | `56px` (locked) | `64.48px` (locked) |
| `1920×1080` | `0px` | `84` (locked) | `124px` (locked) | `56px` (locked) | `80px` (locked) |

*\*Measured `60px` mid-transition at `110ms` immediately after resizing from `915×412`; settles at `84px` (`300ms` CSS height transition).*

## 4. Batch 02 Refinements & Visual Verification (`M06`–`M10`)

| Module | Issue Found | Mobile-Scoped Fix Implemented | Verified Result |
|---|---|---|---|
| **M06** Preloader | Portrait `320×568` & `390×844` clipped left/right white edges of the 3D exhibition hall (`portraitDistanceScale: 1.38` / `1.52`); badge vs `Skip intro` gap was tight (`~4px`) on `320px`. | Switched portrait `aspect < 0.85` camera pull-back in [PerspectiveCameraRig.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/components/motion/exhibition-entrance/camera/PerspectiveCameraRig.tsx) & [cinematicCameraConfig.ts](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/components/motion/exhibition-entrance/camera/cinematicCameraConfig.ts) to aspect-proportional scaling (`1.04 / aspect`, clamped `1.38–2.35`, `FOV +8°` max `58°`); narrowed badge max-width to `calc(100vw - 12.5rem)` (`sm:max-w-none`); added `active:scale-[0.985]` to `SkipEntranceButton`. | All 4 corners visible with clean margins on `320×568`, `390×844`, `430×932`, `768×1024`, and `844×390`; badge-to-skip gap `50px` (`320px`), `120px` (`390px`), `352px` (`844×390`); `overflowX: 0`. |
| **M07** Hero | Background wave sculpture drifted right on narrow portrait phones (`x = +1.65`); `44×44` Pause button sat close to bottom-right CTA zone on `320×568`. | Added mobile `<768px` centering (`[0.35, -0.62, -0.35]`, `scale={0.92}`), mobile DPR cap (`1.2`), and `512×512` shadow map in [ResonanceFieldScene.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/components/motion/resonance-field/ResonanceFieldScene.tsx); added `max-sm:pb-[4.75rem]` and `mb-5 sm:mb-7` in [HeroSection.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/components/hero/HeroSection.tsx); tucked Pause button to `bottom-3 right-3` on `<640px`. | Wave pistons centered behind headline across `320–430px`; `pauseCtaOverlap: false` on all 11 tested viewports; desktop `1366/1440/1920` unchanged. |
| **M08** Project Tiles | Mobile card descriptions clamped tightly at 3 lines; tile reveal inherited desktop `680ms` / active `130ms`. | Set `line-clamp-4 sm:line-clamp-3` in [FeaturedProjects.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/components/projects/FeaturedProjects.tsx); tightened `@media (max-width: 767px)` reveal to `560ms` and `:active` press to `100ms` in [motion.css](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/styles/motion.css). | Horizontal carousel peeks cleanly at `320px` & `390px`; `/projects` renders `6` cards with `overflowX: 0`; `touchTargets390: []`. |
| **M09** Mobile 3D | Phone GPUs under `BALANCED` ran `1024×1024` shadows & `128px` env maps; `01–07` annotation markers were `22px` without expanded touch zones; `Explore All Disciplines` button was `30px`. | Added mobile `<768px` override (`shadowMapSize: 512`, `envResolution: 64`) and `min-h-[44px] sm:min-h-[30px]` in [EngineeringIllustrationViewer.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/components/engineering-illustrations/components/EngineeringIllustrationViewer.tsx); added invisible `36×36px` touch hit area (`max-sm:after:-inset-[7px]`) on `01–07` dots in [OverviewAnnotations.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/components/engineering-illustrations/overview/OverviewAnnotations.tsx). | Crisp Computing & AI scene framed cleanly on `390×844` with zero console errors; desktop quality untouched. |
| **M10** Mobile Scroll | `data-mf-reveal` used desktop `y: 24, duration: 0.7` on phones. | Scoped mobile `<768px` reveals in [ManifestoSection.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/components/manifesto/ManifestoSection.tsx) to `y: 14, duration: 0.56` (image parallax already `>= 1024px` only); aligned mobile tile reveal duration to `560ms`. | `stuckHeadings: 0`; native scrolling preserved; zero horizontal overflow across all viewports. |

## 5. Batch 03 Refinements & Verification (`M11`–`M15`)

| Module | Issue Found | Mobile-Scoped Fix Implemented | Verified Result |
|---|---|---|---|
| **M11** Touch & Gestures | Committee social links sat at `opacity: 0.72` on touch-only devices; LinkedIn/portfolio buttons were `32px`; filter tabs were `38px`; active press inherited `130ms`. | Added `@media (hover: none) and (pointer: coarse)` full opacity in [team.css](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/components/team/team.css) + `100ms` mobile press; raised social links to `w-11 h-11 lg:w-8 lg:h-8` in [TeamMemberCard.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/components/team/TeamMemberCard.tsx) & filter tabs to `min-h-[44px] lg:min-h-[38px]` in [TeamSection.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/components/team/TeamSection.tsx); added tactile press in [SponsorsSection.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/components/sponsors/SponsorsSection.tsx). | Full touch accessibility without changing desktop sizes or hover reveals. |
| **M12** Buttons & Icons | `sm` Primary/Secondary buttons were `40px`; `VisitButton` shifted `translate-y-px`; FAQ `<Plus>` lacked rotation transition; copy timers in Lightbox & Partner modal lacked cleanup. | Raised `sm` buttons to `min-h-[44px] lg:min-h-[40px]` and added `active:duration-[90ms]` on [PrimaryButton.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/components/buttons/PrimaryButton.tsx), [SecondaryButton.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/components/buttons/SecondaryButton.tsx), [IconButton.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/components/buttons/IconButton.tsx), and [VisitButton.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/components/navigation/VisitButton.tsx); added `Check` + `copyTimerRef` cleanup in [GalleryLightbox.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/components/gallery/GalleryLightbox.tsx) and [PartnerEnquiryDialog.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/components/sponsors/PartnerEnquiryDialog.tsx); added `260ms` FAQ rotation transition and `min-h-[44px]` links in [VisitPage.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/pages/VisitPage.tsx). | FAQ accordion `svgTransition: "0.26s"`; Lightbox `copyBtnH: 44`; tactile press immediate. |
| **M13** Media & SVGs | `ProjectDetailPage` lacked `decoding="async"` on primary image and `min-h-[44px]` on Prev/Next links. | Added `decoding="async"` and `min-h-[44px]` nav links in [ProjectDetailPage.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/pages/ProjectDetailPage.tsx). | `totalImgs: 13`, `brokenEagerImgs: []`, `svgsNoViewBox: 0`; Gallery Bento sharp on `390×844`. |
| **M14** Forms & Keyboard | `PartnerEnquiryDialog` used `15px` inputs without `autoComplete`/`inputMode`/`enterKeyHint`; `/projects` `.editorial-input` stayed `15px` on mobile; `catalogue.css` forced `14px` select `<370px`; `AccessibleDialog` used `88svh`. | Updated [PartnerEnquiryDialog.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/components/sponsors/PartnerEnquiryDialog.tsx) (`16px`, `48px` height, `autoComplete`, `inputMode="email"`, `enterKeyHint="next"`, `120px` textarea, `aria-invalid`, double-submit guard, shortened placeholder); added mobile `font-size: 1rem` rule in [base.css](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/styles/base.css) & [catalogue.css](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/pages/catalogue.css); added `enterKeyHint="search"` in [ProjectsPage.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/pages/ProjectsPage.tsx); switched dialog to `max-h-[88dvh]` + bottom safe area in [AccessibleDialog.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/components/utility/AccessibleDialog.tsx). | All `PartnerEnquiryDialog` fields verified at `16px` / `48px` (`dlgOverflowX: 0`); `/projects` search & selects verified `16px` floor on mobile. |
| **M15** Footer & Safe Areas | Footer lacked `env(safe-area-inset-*)`; Back-to-top was `36px`; nav/CTA/contact targets were `40px`; brand link lacked `44px`. | Added safe-area horizontal & bottom insets, `w-11 h-11 lg:w-9 lg:h-9` Back-to-top, `min-h-[44px]` mobile nav/CTA/brand/contact links, and `break-words` venue wrap in [Footer.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/components/footer/Footer.tsx). | `footerTargets390: { small: [], gapBelow: 0, overflowEnd: 0 }`; clean across `320/390/844×390/1440`. |

## 6. Desktop Regression & Verification Matrix (`M01`–`M15`)
- **Desktop regression:** `1366×768` (`hdr=84, h1=102.45px, h2=54.384px, gutter=61.52`), `1440×900` (`hdr=84, h1=108px, h2=56px, gutter=64.48`), and `1920×1080` (`hdr=84, h1=124px, h2=56px, gutter=80`) matched baseline with `0px` overflow and `h2Uniform: true`.
- **Batch 03 CDP matrix (`11/11` viewports):** `320×568`, `360×800`, `375×812`, `390×844`, `412×915`, `430×932`, `768×1024`, `844×390`, `1366×768`, `1440×900`, `1920×1080` — all `overflowPx: 0`, `h2Uniform: true`, `errors: []`.
- **Pending final batch:** `M16`–`M20` (Transitions & zero-flicker, GPU/FPS/battery profiling, Android Chrome & iOS Safari compatibility, accessibility/text scaling, final mobile production audit).
- **Untested environments:** Physical iOS Safari (notch, auto-zoom, home indicator, on-screen keyboard), Android Chrome (dynamic URL bar / `POCO C75`), Firefox Mobile, real hardware 60 Hz frame pacing, and field Core Web Vitals (LCP/INP/CLS) remain unverified (headless Edge Chromium CDP with SwiftShader only).
