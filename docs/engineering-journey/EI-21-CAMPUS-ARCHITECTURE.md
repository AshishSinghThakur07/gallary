# EI-21 — Institutional Architecture & Research Facility

**Project:** RRGI EXHIBITION 2026  
**Status:** Source architecture & offline checks **`IMPLEMENTED`** · Preview **`BLOCKED`** (Blender unavailable).

## Reference Policy & Design
- Verified no authorized campus photo/blueprint reference exists in the repository (`IS_LITERAL_CAMPUS_REPLICA = False`). Built an **original conceptual 3-floor educational research building** (`20 × 14 × 8.8 m`), Warm Ivory facade, Deep Navy columns/parapet, transmissive window ribbons, Signature Orange canopy fascia accent, zero fabricated seals/logos.
- Reserved fascia location strictly for `RRGI EXHIBITION 2026` (full wordmark held for `EI-26`).

## Created Modules
- `config/architecture_config.py` (`10` `CAMPUS_ANCHORS`, RHD exit `(1.35, 50.75, 0.0)`, `BUILDING_ENTRANCE (0.0, 54.0, 0.02)`, `LABORATORY_WORKBENCH (0.0, 57.6, 1.02)`)
- `modules/architecture/{__init__,campus_root,building_structure,floor_system,building_facade,architectural_windows,entrance_gateway,campus_landscape,pedestrian_path,architectural_details}.py`
- `animation/{building_assembly,campus_reveal}.py` (`360–440` provisional extended working window; `config/animation_config.py` left untouched for `EI-27` reconciliation).

## Readiness
- **`EI-22` Readiness:** **READY** (`DRIVER_EXIT_POSITION`, `ARCH_Pedestrian_Walkway`, and doorway opening aligned).
