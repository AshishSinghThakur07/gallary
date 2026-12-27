# V03 — Section 01: The Grand Entrance (`#home`)

- Merges `HeroSection` and `KineticMarquee` (`variant="ribbon"`) inside one `<section id="home">`.
- Introduces lazy-loaded `HeroPavilionStage` (`4.10 kB` chunk) — a **distinct front-quarter architectural shot** featuring stepped plinth, raised `RRGI EXHIBITION 2026` entrance fascia, vertical `RRGI` / `2026` banners, and three rear stalls.
- Runs a calm 10-second `CatmullRomCurve3` dolly sequence with subtle scroll-linked parallax offset after landing.
- Preserves crisp semantic HTML `<h1>`, verified venue/date metadata, CTAs (`/#exhibition`, `/visit`), and `StaticSceneFallback` under reduced motion or missing WebGL.
