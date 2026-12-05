extends SceneTree

const Compiler = preload("res://core/magic/compiler.gd")
const FIXTURES := "res://tests/magic_legacy.json"


func _initialize() -> void:
	var failures := run()
	for failure in failures:
		printerr(failure)
	if failures.is_empty():
		print("Aethari compiler and permissions match the legacy fixtures.")
	quit(0 if failures.is_empty() else 1)


static func run() -> Array[String]:
	var failures: Array[String] = []
	var fixture: Variant = JSON.parse_string(FileAccess.get_file_as_string(FIXTURES))
	if typeof(fixture) != TYPE_DICTIONARY or fixture.get("schema_version") != 1:
		return ["Could not read version 1 legacy magic fixtures."]
	var epsilon: float = fixture.epsilon
	for item in fixture.plans:
		var actual := Compiler.compile(item.phrase, item.aim_eligible)
		var label: String = item.id
		if not actual.ok:
			failures.append("%s failed to compile: %s" % [label, actual.error])
			continue
		for key in item.expected:
			_check(failures, "%s.%s" % [label, key], actual.get(key), item.expected[key], epsilon)
	for item in fixture.invalid_plans:
		var actual := Compiler.compile(item.phrase)
		_check(failures, "%s accepted" % item.phrase, actual.ok, false, epsilon)
		_check(failures, "%s diagnostic" % item.phrase, actual.get("code"), item.code, epsilon)
		_check(failures, "%s word index" % item.phrase, actual.get("word_index"), item.word_index, epsilon)
	_test_knowledge(failures, fixture.knowledge, epsilon)
	var sphere := Compiler.compile("Vael Orbis Draev Tov")
	_check(failures, "Sphere feeds the bolt profile", sphere.get("shape"), "sphere", epsilon)
	var slash := Compiler.compile("Nyr Roth Draev Tov")
	_check(failures, "Rotating Water has a sweep", slash.get("shape"), "slash", epsilon)
	var wall := Compiler.compile("Nyr Vard Seth Locus")
	_check(failures, "Water wall operation", wall.get("form"), "wall", epsilon)
	_check(failures, "Greater Water wall width", Compiler.compile("Nyr Ghar Vard Seth Locus").get("width"), 5.4, epsilon)
	_check(failures, "Ice projectile Essence", Compiler.compile("Nyris Draev Tov").get("essence"), "ice", epsilon)
	return failures


static func _test_knowledge(failures: Array[String], knowledge: Dictionary, epsilon: float) -> void:
	var name_ids: Array = [knowledge.recipe]
	var attuned: Array = knowledge.attuned
	var phrase: String = knowledge.phrase
	var learned := Compiler.authorize_learned(knowledge.recipe, name_ids)
	var authored := Compiler.authorize_authored(phrase, attuned)
	var aliases := {"KET": "keth", "TOR": "torr"}
	var via_aliases := Compiler.authorize_authored("KET TOR TOV", attuned, false, aliases)
	_check(failures, "learned authorization", learned.ok, true, epsilon)
	_check(failures, "authored authorization", authored.ok, true, epsilon)
	_check(failures, "learned and authored plan equality", learned == authored, knowledge.identical_plans, epsilon)
	_check(failures, "fixture alias plan equality", via_aliases == authored, true, epsilon)
	_check(failures, "whitespace and case normalization", Compiler.compile("  KETH\nTorr\tTOV  # beam") == authored, true, epsilon)
	var no_attunement := Compiler.authorize_authored(phrase, [])
	_check(failures, "no author permission from recipe", no_attunement.get("code"), "unattuned-word", epsilon)
	var implied := Compiler.authorize_authored("Keth Torr", ["keth", "torr"], true)
	_check(failures, "inferred designation still needs attunement", implied.get("code"), "unattuned-word", epsilon)
	var implied_form := Compiler.authorize_authored("Vael Thren", ["vael", "thren"])
	_check(failures, "inferred ring still needs attunement", implied_form.get("code"), "unattuned-word", epsilon)
	var unknown_revision := Compiler.authorize_learned(knowledge.recipe, name_ids, 2)
	_check(failures, "unlearned revision", unknown_revision.get("code"), "unlearned-recipe", epsilon)
	var missing_recipe := Compiler.authorize_learned(knowledge.recipe, [])
	_check(failures, "unlearned recipe", missing_recipe.get("code"), "unlearned-recipe", epsilon)
	var display_copy := Compiler.starters()
	display_copy[0].name = "Shift the Beam"
	display_copy[0].phrase = "Keth Ghar Torr Tov"
	_check(failures, "editing a display copy preserves the learned recipe", Compiler.authorize_learned(knowledge.recipe, name_ids) == learned, true, epsilon)


static func _check(failures: Array[String], label: String, actual: Variant, expected: Variant, epsilon: float) -> void:
	if not _same(actual, expected, epsilon):
		failures.append("%s expected %s, got %s" % [label, str(expected), str(actual)])


static func _same(actual: Variant, expected: Variant, epsilon: float) -> bool:
	if typeof(expected) in [TYPE_INT, TYPE_FLOAT]:
		return typeof(actual) in [TYPE_INT, TYPE_FLOAT] and absf(float(actual) - float(expected)) <= epsilon
	if typeof(actual) != typeof(expected):
		return false
	if typeof(expected) == TYPE_DICTIONARY:
		if actual.size() != expected.size():
			return false
		for key in expected:
			if not actual.has(key) or not _same(actual[key], expected[key], epsilon):
				return false
		return true
	if typeof(expected) == TYPE_ARRAY:
		if actual.size() != expected.size():
			return false
		for index in range(expected.size()):
			if not _same(actual[index], expected[index], epsilon):
				return false
		return true
	return actual == expected
