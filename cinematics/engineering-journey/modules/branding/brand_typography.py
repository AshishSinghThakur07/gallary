"""Typography manifest binding sharp vector/HTML wordmark (EI-26, zero blur)."""

from __future__ import annotations

from typing import Dict

from config.brand_reveal_config import APPROVED_SITE_TAGLINE, OFFICIAL_WORDMARK_LINES, TYPOGRAPHY_MOTION


def get_brand_typography_manifest() -> Dict[str, object]:
    return {
        "lines": list(OFFICIAL_WORDMARK_LINES),
        "exact_name": " ".join(OFFICIAL_WORDMARK_LINES),
        "tagline": APPROVED_SITE_TAGLINE,
        "motion": TYPOGRAPHY_MOTION,
        "render_mode": "vector_composited_or_synced_html_overlay",
    }
