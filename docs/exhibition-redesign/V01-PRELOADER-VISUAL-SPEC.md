# V01 — Preloader Visual Spec & Read-Only Protection

The finalized preloader (`src/components/motion/exhibition-entrance/**`, `BrandedEntrance.tsx`, `useEntranceAnimation.ts`) was SHA-256 locked across **124 files** prior to internal section work.

## Verified Integrity Result
- Files checked: `124`
- Bytes modified during V01–V10: **`0`**

## Reverse-Engineered Visual Tokens
- **Palette:** Deep Navy `#101B35`, Navy Plate `#1A2847`, Industrial Navy `#243354`, Warm Ivory `#F7F4EC`, Ivory Subtle `#EFEAE0`, Signature Orange `#FF8500`, Editorial Red `#C93632`, Brushed Metal `#9BA4B0`, Charcoal `#171A20`.
- **Lighting:** ACES Filmic exposure `1.22`, warm key `[11, 16, 10]`, cool rim `[-10, 8, -9]`, procedural `<Environment>` softboxes (`frames={1}`, zero external HDRI), grounded `<ContactShadows>`.
- **Materials:** Matte architectural ivory (`roughness 0.78–0.86`), anodized navy (`0.48–0.56`), brushed metal (`roughness 0.24, metalness 0.88`), satin clearcoat orange (`roughness 0.34`).
- **Isolation:** Internal scenes import exclusively from `src/components/internal-exhibition/` with read-only copied constants.
