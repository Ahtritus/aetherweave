extends RefCounted
## Stable word IDs from legacy compiler.js. Only the arena subset has executable profiles.

const WORD_FAMILIES := {
	"keth": "essence", "vael": "essence", "nyr": "essence", "luma": "essence",
	"veyra": "essence", "vanyr": "essence", "aeris": "essence", "dhor": "essence",
	"nyris": "essence", "voldhar": "essence",
	"orbis": "form", "cyr": "form", "vard": "form",
	"torr": "behaviour", "draev": "behaviour", "velis": "behaviour", "kaer": "behaviour",
	"roth": "behaviour", "thren": "behaviour", "veyth": "behaviour", "kyren": "behaviour",
	"min": "modifier", "ghar": "modifier",
	"seth": "behaviour", "locus": "designation",
	"tov": "designation", "sae": "designation", "aev": "upkeep",
}

const STARTERS := [
	{"id": "bridge_push", "name": "Push", "phrase": "Keth Torr Tov", "revision": 1},
	{"id": "firebolt", "name": "Firebolt", "phrase": "Vael Draev Tov", "revision": 1},
	{"id": "quench", "name": "Waterbolt", "phrase": "Nyr Draev Tov", "revision": 1},
	{"id": "fire_ring", "name": "Fire Ring", "phrase": "Vael Cyr Thren", "revision": 1},
]

const SHOWCASE := [
	{"id": "showcase_sphere", "name": "Fireball", "phrase": "Vael Orbis Draev Tov", "revision": 1},
	{"id": "showcase_slash", "name": "Water Slash", "phrase": "Nyr Roth Draev Tov", "revision": 1},
	{"id": "fire_ring", "name": "Fire Circle", "phrase": "Vael Cyr Thren", "revision": 1},
	{"id": "showcase_wall", "name": "Water Wall", "phrase": "Nyr Vard Seth Locus", "revision": 1},
	{"id": "bridge_push", "name": "Force Push", "phrase": "Keth Torr Tov", "revision": 1},
	{"id": "showcase_ice", "name": "Ice Spear", "phrase": "Nyris Draev Tov", "revision": 1},
	{"id": "showcase_disc", "name": "Fire Disc", "phrase": "Vael Orbis Thren", "revision": 1},
]
