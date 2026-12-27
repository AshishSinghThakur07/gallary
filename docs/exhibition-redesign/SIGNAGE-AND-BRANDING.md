# Physical 3D Signage & Institutional Branding

Centralized inside `src/components/motion/exhibition-entrance/branding/ExhibitionBranding.ts`.

## Verified Booth Mapping (from `exhibitConfig.ts`)
| Booth | Stall ID | Model | Header Title | Plate Title |
|---|---|---|---|---|
| `booth-a` | `A01` | `RoboticsExhibit` | ROBOTICS | ROBOTIC MANIPULATOR |
| `booth-b` | `B01` | `RenewableEnergyExhibit` | RENEWABLE ENERGY | SOLAR & WIND ARRAY |
| `booth-c` | `C01` | `SatelliteExhibit` | SPACE TECHNOLOGY | ORBITAL SATELLITE |
| `booth-d` | `D01` | `CircuitBoardExhibit` | ELECTRONICS | MICROPROCESSOR ASSEMBLY |
| `booth-e` | `E01` | `SmartInfrastructureExhibit` | INFRASTRUCTURE | URBAN BRIDGE SYSTEM |
| `booth-f` | `F01` | `ComputingExhibit` | COMPUTING | COMPUTE CLUSTER |

## Surfaces & Rendering Rules
- Uses bundled `Space Grotesk Variable` and `Manrope Variable` fonts via ref-counted `CanvasTexture` (zero external CDN fetches).
- Main entrance gate uses multi-layer extruded relief + contact shadow + exact emblem from `public/favicon.svg`.
- Front-row booths (`D–F`) carry outward-facing header twins so the establishing shot stays legible.
- Floor wayfinding (`ENTRY` at `z = 0.36`, `A01–F01` at `z = ±1.22`, `y = 0.491`) avoids overlaps and z-fighting via `polygonOffset`.
- Robotic arm carries `RRGI / ROBOTICS LAB / AN-08` forearm decals plus taper-aligned (`-0.22 rad`) turret collar tag.
