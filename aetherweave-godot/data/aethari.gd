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

const WORD_GLOSSES := {
	"keth": "Force", "vael": "Fire", "nyr": "Water", "luma": "Light",
	"veyra": "Life", "vanyr": "Steam", "aeris": "Air", "dhor": "Earth",
	"nyris": "Ice", "voldhar": "Magma",
	"orbis": "Sphere", "cyr": "Ring", "vard": "Wall",
	"torr": "Push", "draev": "Launch", "velis": "Restore", "kaer": "Bind",
	"roth": "Rotate", "thren": "Revolve", "veyth": "Grow", "kyren": "Seek",
	"min": "Lesser", "ghar": "Greater", "seth": "Hold",
	"locus": "World location", "tov": "Selected object", "sae": "Self", "aev": "Sustain",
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


static func recipe_definition(recipe_id: String, revision: int) -> Dictionary:
	for recipe: Dictionary in STARTERS + SHOWCASE:
		if recipe.id == recipe_id and recipe.revision == revision:
			return recipe.duplicate(true)
	return {}
