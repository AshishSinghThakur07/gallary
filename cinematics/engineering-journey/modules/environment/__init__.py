"""Unified scene setup & EI-18 outdoor terrain, roadway, river & vegetation package."""

from modules.environment.core_scene import (
    configure_color_management,
    get_or_create_project_scene,
    link_exclusively,
    resolve_eevee_engine,
    setup_collections,
    setup_world_and_ground,
)

__all__ = [
    "configure_color_management",
    "get_or_create_project_scene",
    "link_exclusively",
    "resolve_eevee_engine",
    "setup_collections",
    "setup_world_and_ground",
]
