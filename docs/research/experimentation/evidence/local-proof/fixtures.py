"""Deterministic synthetic shopper schedules; no stored comparison results."""

PRESETS = {
    "cedar": {},
    "elm": {"offset": 3},
    "ash": {"people": 0},
    "birch": {"channels": ("counter",)},
    "fir": {"channels": ()},
    "larch": {"people": 4},
    "maple": {"margin": -80},
    "oak": {"campaign": True},
    "pine": {"people": 4, "link": True, "view_gap": True},
    "rowan": {"allocation": True},
    "spruce": {"view_gap": True},
    "teak": {"loss": True},
    "willow": {"retry": True},
    "yew": {"double": True},
    "beech": {"double": True, "incumbent": True},
    "alder": {"consent": True},
    "poplar": {"version": True},
    "hazel": {"rare": True},
    "cypress": {"switch": True},
}
