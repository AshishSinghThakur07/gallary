# 10-Second Industrial Robotics Upgrade — RRGI EXHIBITION 2026

## Storyboard (0.00–10.00s)
- `0.00–0.90s` — Wide establishing shot of pre-built, lit exhibition (`FOV 46° → 43°`).
- `0.90–2.00s` — Perspective dolly-in toward workstation; arm leaves `ready` at `1.00s` (`FOV 43° → 35°`).
- `2.00–3.25s` — Precision CPU pickup close-up; flush clamp attaches `carried = 1` at `3.25s` (`FOV 31°`).
- `3.25–5.20s` — Vertical lift (`0.840` clearance) and unwrapped transfer arc (`1.189` apex, `FOV 34° → 36°`).
- `5.20–6.65s` — Align, slow descent onto Booth D PCB socket, `carried = 2` at `6.30s`, symmetrical release (`FOV 32° → 35°`).
- `6.65–8.15s` — Safe retract (`0.28` hover clearance) and return to `rest`; dolly-out reveal (`FOV 45°`).
- `8.15–9.40s` — Editorial `RRGI EXHIBITION 2026` reveal + verified tagline (`FOV 44°`).
- `9.40–10.00s` — Sliding-gateway handoff (`canvasConcealPointSec: 0.26`) to Warm Ivory hero (`FOV 42°`).

## Verified Mechanical Math
- CPU dimensions: `0.202 × 0.049 × 0.202`.
- Finger width: `0.036`. `gripperClosedSpread = 0.119` → inner face gap `0.202` (**`0.000` clipping per side**).
- Finger jaw bottom in `GripperRoot`: `0.1815` vs tray top `0.1845` (**`+0.003` clearance**).
- Contact pad span: `[0.098, 0.180]` across CPU span `[0.1355, 0.1845]`.
- Reach (`maxReach = 1.958`): all 11 IK poses unclamped (`posErr ≤ 0.00009`).
- Camera spline (`101` samples): `boothCollisions = 0`, `gatewayCollisions = 0`, `minY = 2.08`.
