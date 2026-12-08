extends RefCounted
## Player knowledge uses word IDs and recipe revisions from the shared registry.

const Compiler = preload("res://core/magic/compiler.gd")
const Lexicon = preload("res://data/aethari.gd")
const STILLWATER_WORDS := ["vael", "nyr", "keth", "torr", "tov", "draev", "kaer",
	"sae", "thren", "aev", "cyr", "min", "ghar", "kyren"]
const FIELD_WORDS := ["orbis", "roth", "vard", "seth", "locus", "nyris"]

enum WordState { UNKNOWN, DISCOVERED, DECIPHERED, ATTUNED }

var _words: Dictionary[String, int] = {}
var _learned: Dictionary[String, PackedInt32Array] = {}


func seed_practice(showcase: bool, light_practice := true) -> void:
	for word_id: String in STILLWATER_WORDS + (FIELD_WORDS if showcase else []):
		_words[word_id] = WordState.ATTUNED
	if light_practice:
		_words["luma"] = WordState.ATTUNED
		_words["orbis"] = WordState.ATTUNED
	for recipe: Dictionary in (Lexicon.SHOWCASE if showcase else Lexicon.STARTERS):
		learn_recipe(recipe.id, recipe.revision)


func word_state(word_id: String) -> int:
	return _words.get(word_id, WordState.UNKNOWN)


func discover(word_id: String) -> bool:
	return _advance_word(word_id, WordState.DISCOVERED)


func decipher(word_id: String) -> bool:
	return _advance_word(word_id, WordState.DECIPHERED)


func attune(word_id: String) -> bool:
	return _advance_word(word_id, WordState.ATTUNED)


func _advance_word(word_id: String, next_state: int) -> bool:
	var current := word_state(word_id)
	if not Lexicon.WORD_FAMILIES.has(word_id) or current + 1 < next_state:
		return false
	_words[word_id] = maxi(current, next_state)
	return true


func attuned_words() -> Array:
	var attuned: Array[String] = []
	for word_id: String in _words:
		if _words[word_id] == WordState.ATTUNED:
			attuned.append(word_id)
	return attuned


func learn_recipe(recipe_id: String, revision: int) -> bool:
	if Lexicon.recipe_definition(recipe_id, revision).is_empty():
		return false
	var versions: PackedInt32Array = _learned.get(recipe_id, PackedInt32Array())
	if not versions.has(revision):
		versions.append(revision)
		_learned[recipe_id] = versions
	return true


func authorize_recipe(recipe_id: String, revision: int) -> Dictionary:
	var versions: PackedInt32Array = _learned.get(recipe_id, PackedInt32Array())
	return Compiler.authorize_learned(recipe_id, [recipe_id] if versions.has(revision) else [], revision)


func learned_workings() -> Array[Dictionary]:
	var workings: Array[Dictionary] = []
	for recipe_id: String in _learned:
		for revision: int in _learned[recipe_id]:
			workings.append(Lexicon.recipe_definition(recipe_id, revision))
	return workings


func working_plan(row: Dictionary) -> Dictionary:
	if row.has("revision"):
		return authorize_recipe(row.id, row.revision)
	return Compiler.authorize_authored(row.phrase, attuned_words())


func validated_working(value: Variant) -> Dictionary:
	if not (value is Dictionary and value.get("id") is String and value.get("name") is String
			and value.get("phrase") is String):
		return {}
	var row := {"id": value.id, "name": value.name, "phrase": value.phrase}
	if value.has("revision"):
		var revision: Variant = value.revision
		if not _whole_number(revision, 1, 2147483647): return {}
		var recipe := Lexicon.recipe_definition(row.id, int(revision))
		if recipe.is_empty(): return {}
		row.revision = int(revision)
		row.phrase = recipe.phrase
	return row if working_plan(row).ok else {}


func snapshot() -> Dictionary:
	var learned := {}
	for recipe_id: String in _learned:
		learned[recipe_id] = Array(_learned[recipe_id])
	return {"words": _words.duplicate(), "learned": learned}


func restore_snapshot(snapshot_data: Variant) -> bool:
	if not (snapshot_data is Dictionary and snapshot_data.get("words") is Dictionary
			and snapshot_data.get("learned") is Dictionary):
		return false
	var words: Dictionary[String, int] = {}
	var learned: Dictionary[String, PackedInt32Array] = {}
	for word_id in snapshot_data.words:
		var stage: Variant = snapshot_data.words[word_id]
		if not Lexicon.WORD_FAMILIES.has(word_id) or not _whole_number(stage, WordState.DISCOVERED, WordState.ATTUNED):
			return false
		words[word_id] = int(stage)
	for recipe_id in snapshot_data.learned:
		var source: Variant = snapshot_data.learned[recipe_id]
		if not (recipe_id is String and source is Array and not source.is_empty()): return false
		var revisions := PackedInt32Array()
		for revision in source:
			if not _whole_number(revision, 1, 2147483647) or revisions.has(int(revision)) \
					or Lexicon.recipe_definition(recipe_id, int(revision)).is_empty():
				return false
			revisions.append(int(revision))
		learned[recipe_id] = revisions
	_words = words
	_learned = learned
	return true


static func _whole_number(value: Variant, minimum: int, maximum: int) -> bool:
	return (value is int or value is float) and is_finite(float(value)) \
		and value >= minimum and value <= maximum and floorf(float(value)) == float(value)
