# VR-22 — Contact Shadows & Physical Object Grounding

**Project:** RRGI EXHIBITION 2026

## 12-Pair Contact Audit (`CONTACT_SHADOW_RELATIONSHIPS` in `realism/vr_batch3_presets.py`)

| Contact Pair | Status | Gap Tolerance (`mm`) | Method |
|---|---|---:|---|
| `processor_to_socket` | `IMPLEMENTED_CONFIG` | `0.5` | Local AO + area key |
| `pcb_components` | `IMPLEMENTED_CONFIG` | `0.3` | Local AO |
| `robot_mounting_base` | `IMPLEMENTED_CONFIG` | `1.0` | Rail-bolted contact shadow |
| `robot_joint_connections` | `IMPLEMENTED_CONFIG` | `0.8` | Mechanical clevis shadow |
| `gripper_to_object` | `IMPLEMENTED_CONFIG` | `1.0` | Dynamic `CHILD_OF` shadow |
| `engine_to_workstation` | `IMPLEMENTED_CONFIG` | `1.5` | Dynamic key shadow |
| `piston_and_connecting_rod` | `IMPLEMENTED_CONFIG` | `0.2` | Exact `EI-09` slider-crank |
| `battery_installation` | `PREPARED_FOR_EI_14_15` | `1.5` | Dynamic shadow |
| `vehicle_tires_to_road` | `PREPARED_FOR_EI_11` | `1.0` | Underbody & wheel contact |
| `bridge_supports` | `PREPARED_FOR_EI_18_19` | `2.0` | Pier AO + sun shadow |
| `student_feet_to_floor` | `PREPARED_FOR_EI_22_23` | `1.0` | Dynamic key shadow |
| `beaker_to_workbench` | `PREPARED_FOR_EI_24_25` | `0.5` | Soft refractive shadow |

## Homepage Three.js Grounding
- **HP-03 (`StudioLighting.tsx` + `StudioEnvironment.tsx`):** Single baked `<ContactShadows frames={1} resolution={256} />` + real shadow receiver plane (`shadowMaterial opacity={0.28}`), zero extra per-frame shadow passes.
- **EI-02 (`#about`):** Preserved grounded shadow plane at `1024` shadow map tier.

## Verification
- Moving-object shadow detachment check & live grounding inspection: `BLOCKED` (Blender unavailable).
