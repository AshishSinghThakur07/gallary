# Performance Benchmarks (`FP-10`)

**Hardware Reference:** ASUS Vivobook 16 (`i5-13420H`, `15.6 GB RAM`, `Intel(R) UHD Graphics`) · Mobile ref: `POCO C75` class.

## Measured Bundle Output vs Runtime Targets
- **Asset count:** `50` files (`2.91 MB` total, `2.05 MB` JS across lazy chunks).
- **Entry JS (`index`):** `~685 kB` raw / **`~214 kB` gzip**.
- **CSS:** `~133 kB` raw / **`~25.9 kB` gzip**.
- **Lazy 3D:** `react-three-fiber` (`~244.7 kB` gzip), `ExhibitionCanvas` (`~34.8 kB` gzip), `EngineeringIllustrationViewer` (`~27.6 kB` gzip), `FullFilmDialog` (`~1.36 kB` gzip).
- **Shared PBR textures (`HP-03`):** `7` cached `128×128` `NoColorSpace` pairs (~`450 KB` GPU RAM).

| Metric | Target | Actual Measured | Status |
|---|---|---|---|
| `LCP` | `< 2.5s` | Not measured | `UNVERIFIED` |
| `CLS` | `< 0.1` | Not measured | `UNVERIFIED` |
| `INP` | `< 200 ms` | Not measured | `UNVERIFIED` |
| Desktop FPS | `60 FPS` (`16.67 ms`) | Not measured | `UNVERIFIED` |
| Mobile FPS | `>= 30 FPS` (`33.33 ms`) | Not measured | `UNVERIFIED` |

*(No runtime browser benchmark values invented; browser subagent hit `429 RESOURCE_EXHAUSTED` quota.)*
