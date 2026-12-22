"""Load the site's passages from the snapshot that ``scripts/sync_corpus.sh`` generates from the site build."""

from __future__ import annotations

import json

from ask_api.data_access.corpus.site_passages_snapshot import PASSAGES_JSON
from ask_api.shared.passages import Passage


def load_passages(snapshot: str = PASSAGES_JSON) -> list[Passage]:
    rows = json.loads(snapshot)
    return [
        Passage(r["text"], r["source"], r["href"], r.get("keys", ""), float(r.get("weight", 1))) for r in rows
    ]
