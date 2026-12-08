extends RefCounted
## Parse Aethari into an arena profile without reading scene state or spending aether.

const Lexicon = preload("res://data/aethari.gd")
const MAGNITUDE := {"min": 0.5, "ghar": 2.0}
const IMPULSE_COST := {0.25: 2.0, 0.5: 3.0, 1.0: 5.0, 2.0: 9.0, 4.0: 17.0}
const ESSENCE := {"keth": "force", "vael": "heat", "nyr": "water", "nyris": "ice", "luma": "light"}
const BOLT_PROFILE := {"vael": [1.15, 0.5, 2.8], "nyr": [0.65, 3.5, 1.7], "nyris": [1.20, 0.25, 0.35]}
const RING_PROFILES := {
	"vael": {"material": "fire", "strength": 1400.0, "damage": 6.0},
	"nyr": {"material": "water", "strength": 1800.0, "damage": 0.0},
}
const IMPULSE_RECIPIENT := {
	"selection": "aim", "kind": "object", "requiredProperties": ["movable", "mass", "transform"],
}


static func starters() -> Array:
	return Lexicon.STARTERS.duplicate(true)


static func expression_tokens(phrase: String) -> PackedStringArray:
	var comments := RegEx.new()
	comments.compile("#[^\\n]*")
	var words := RegEx.new()
	words.compile("\\([^()]*\\)|\\S+")
	var tokens := PackedStringArray()
	for match_result in words.search_all(comments.sub(phrase, "", true)):
		tokens.append(match_result.get_string())
	return tokens


static func compile(phrase: String, aim_eligible: bool = false, aliases: Dictionary = {}) -> Dictionary:
	if phrase.length() > 512:
		return _error("phrase-limit", "Use at most 512 characters.", 0)
	var tokens: Array[String] = []
	for raw in expression_tokens(phrase):
		var lower := raw.to_lower()
		# Bindings are a property of the author, as in legacy spellSource.
		if not Lexicon.WORD_FAMILIES.has(lower) and raw == raw.to_upper() and aliases.has(raw):
			lower = String(aliases[raw]).to_lower()
		tokens.append(lower)
	if tokens.is_empty():
		return _error("missing-word", "Add an Essence, such as Keth (Force).", 0)
	var essence := tokens[0]
	var first_error := _expect_family(tokens, 0, "essence", "an Essence, such as Keth (Force)")
	if not first_error.is_empty():
		return first_error
	if not ESSENCE.has(essence):
		return _error("unsupported-essence", "%s has no arena profile." % essence.capitalize(), 0)
	var scale := _magnitude(tokens, 1)
	if scale.has("error"):
		return scale
	var index: int = scale.next
	var word_ids := tokens.slice(0, index)
	var result: Dictionary
	var next := _token(tokens, index)
	if essence == "luma":
		result = _light(tokens, index, word_ids, scale.value)
	elif next == "vard":
		result = _wall(tokens, index, word_ids, essence, scale.value)
	elif next in ["cyr", "thren"] or _group_form(next) == "cyr" or (RING_PROFILES.has(essence) and next == "kaer") \
			or (essence == "vael" and next == "orbis" and _token(tokens, index + 1) == "thren"):
		result = _ring(tokens, index, word_ids, essence, scale.value)
	elif essence == "keth":
		result = _push(tokens, index, word_ids, scale.value, aim_eligible)
	else:
		result = _bolt(tokens, index, word_ids, essence, scale.value)
	if result.get("ok", false):
		result["schema_version"] = 1
		result["profile_version"] = 1
		result["essence"] = ESSENCE[essence]
		result["magnitude"] = scale.value
	return result


static func authorize_authored(phrase: String, attuned: Array, aim_eligible: bool = false, aliases: Dictionary = {}) -> Dictionary:
	var plan := compile(phrase, aim_eligible, aliases)
	if not plan.ok:
		return plan
	var known_words: Array[String] = []
	for word in attuned:
		known_words.append(String(word).to_lower())
	var missing := PackedStringArray()
	for word in plan.definition.wordIds + plan.definition.inferredWordIds:
		if not known_words.has(word) and not missing.has(word.to_upper()):
			missing.append(word.to_upper())
	if not missing.is_empty():
		var denial := _error("unattuned-word", "Attune these words first: %s." % ", ".join(missing), -1)
		denial["missing_words"] = missing
		return denial
	return plan


static func authorize_learned(recipe_id: String, learned_ids: Array, revision: int = 1) -> Dictionary:
	if learned_ids.has(recipe_id):
		var recipe := Lexicon.recipe_definition(recipe_id, revision)
		if not recipe.is_empty():
			return compile(recipe.phrase)
	return _error("unlearned-recipe", "Learn this recipe revision first.", -1)


static func _push(tokens: Array[String], index: int, word_ids: Array[String], scale: float, aim_eligible: bool) -> Dictionary:
	var diagnostic := _expect_word(tokens, index, "torr", "behaviour", "Torr (Push)")
	if not diagnostic.is_empty():
		return diagnostic
	word_ids.append("torr")
	index += 1
	var inferred: Array[String] = []
	if index == tokens.size() and aim_eligible:
		inferred.append("tov")
	else:
		diagnostic = _expect_word(tokens, index, "tov", "designation", "Tov (Selected object)")
		if not diagnostic.is_empty():
			return diagnostic
		word_ids.append("tov")
		index += 1
	if index < tokens.size():
		return _extra(tokens, index, "End the working after the designation.")
	var operation := {
		"id": "impulse", "essenceId": "keth", "magnitude": _scope("essence", scale),
		"direction": "away", "origin": "caster",
	}
	var definition := _definition(word_ids, inferred, "Push the selected object away.", operation, null, null, IMPULSE_RECIPIENT.duplicate(true))
	return {
		"ok": true, "error": "", "form": "impulse", "cost": IMPULSE_COST[scale],
		"range": 6.0, "upkeep": 0.0, "impulse": 12.0 * scale, "form_magnitude": 1.0,
		"definition": definition,
	}


static func _bolt(tokens: Array[String], index: int, word_ids: Array[String], essence: String, scale: float) -> Dictionary:
	var shape := "spear" if essence == "nyris" else ""
	var opening := _token(tokens, index)
	if (opening == "orbis" and essence == "vael") or (opening == "roth" and essence == "nyr"):
		shape = "sphere" if opening == "orbis" else "slash"
		word_ids.append(opening)
		index += 1
	var diagnostic := _expect_word(tokens, index, "draev", "behaviour", "Draev (Launch)")
	if not diagnostic.is_empty():
		return diagnostic
	word_ids.append("draev")
	index += 1
	diagnostic = _expect_word(tokens, index, "tov", "designation", "Tov (Selected object)")
	if not diagnostic.is_empty():
		return diagnostic
	word_ids.append("tov")
	index += 1
	var seek := _token(tokens, index) == "kyren"
	if seek:
		word_ids.append("kyren")
		index += 1
	if index < tokens.size():
		return _extra(tokens, index, "After the target, only Kyren (Seek) fits here.")
	var strength := 24.0 * scale
	var profile: Array = BOLT_PROFILE[essence]
	var description: String = {"vael": "fire", "nyr": "water", "nyris": "ice"}[essence]
	var translation := "Launch a short%s bolt of %s." % [" seeking" if seek else "", description]
	var operation := {
		"id": "bolt", "resource": String(ESSENCE[essence]).to_upper(),
		"magnitude": _scope("essence", scale), "seek": seek,
	}
	var definition := _definition(word_ids, [], translation, operation, null, null, {"selection": "aim", "kind": "object"})
	definition.erase("filter")
	definition.erase("form")
	definition.erase("anchor")
	var result := {
		"ok": true, "error": "", "form": "bolt", "cost": strength * 0.105 + (1.8 if seek else 0.0),
		"range": 12.0, "upkeep": 0.0, "duration": 0.35, "speed": 12.0 / 0.65,
		"damage": strength * profile[0], "push": profile[1] * strength / 18.0,
		"strength": strength, "radius": profile[2], "seek": seek, "form_magnitude": 1.0,
		"definition": definition,
	}
	match shape:
		"sphere":
			result.merge({"shape": shape, "radius": 3.2, "speed": 14.0, "cost": result.cost + 2.2}, true)
		"slash":
			result.merge({"shape": shape, "sweep_half_width": 0.72 * sqrt(scale), "damage": strength * 0.83,
				"speed": 20.0, "cost": result.cost + 1.6}, true)
		"spear":
			result.merge({"shape": shape, "speed": 26.0, "range": 16.0}, true)
	if not shape.is_empty():
		operation["shape"] = shape
	return result


static func _wall(tokens: Array[String], index: int, word_ids: Array[String], essence: String, scale: float) -> Dictionary:
	if essence != "nyr":
		return _error("unsupported-form", "This wall working binds Nyr (Water).", index)
	for word: String in ["vard", "seth", "locus"]:
		var diagnostic := _expect_word(tokens, index, word, Lexicon.WORD_FAMILIES[word], word.capitalize())
		if not diagnostic.is_empty():
			return diagnostic
		word_ids.append(word)
		index += 1
	if index < tokens.size():
		return _extra(tokens, index, "End the wall after Locus.")
	var operation := {"id": "barrier", "resource": "WATER", "magnitude": _scope("essence", scale)}
	return {"ok": true, "error": "", "form": "wall", "cost": 4.5 + 2.0 * scale,
		"range": 7.0, "upkeep": 0.0, "duration": 3.5, "width": 2.7 * scale, "height": 1.75,
		"definition": _definition(word_ids, [], "Raise a temporary wall of water perpendicular to your aim.",
			operation, {"id": "vard"}, "cast-point", null)}


static func _light(tokens: Array[String], index: int, word_ids: Array[String], scale: float) -> Dictionary:
	var form_scale := 1.0
	var opening := _token(tokens, index)
	if opening.begins_with("("):
		var group := _group_words(opening)
		var parsed := _magnitude(Array(group), 0)
		if parsed.has("error"):
			return _error("conflicting-magnitude", parsed.error, index)
		if parsed.next == 0 or parsed.next != group.size() - 1 or group[-1] != "orbis":
			return _error("invalid-form", "Use Orbis, or group its modifier as (Ghar Orbis).", index)
		form_scale = parsed.value
		word_ids.append_array(Array(group))
	else:
		var diagnostic := _expect_word(tokens, index, "orbis", "form", "Orbis (Sphere)")
		if not diagnostic.is_empty():
			return diagnostic
		word_ids.append("orbis")
	index += 1
	if index < tokens.size():
		var diagnostic := _expect_word(tokens, index, "kaer", "behaviour", "Kaer (Bind)")
		if not diagnostic.is_empty():
			return diagnostic
		diagnostic = _expect_word(tokens, index + 1, "sae", "designation", "Sae (Self)")
		if not diagnostic.is_empty():
			return diagnostic
		word_ids.append_array(["kaer", "sae"])
		index += 2
	var sustained := index < tokens.size()
	if sustained:
		var diagnostic := _expect_word(tokens, index, "aev", "upkeep", "Aev (Sustain)")
		if not diagnostic.is_empty():
			return diagnostic
		word_ids.append("aev")
		index += 1
	if index < tokens.size():
		return _extra(tokens, index, "End the light after its anchor and upkeep.")
	var strength := 90.0 * scale
	var radius := 2.4 * form_scale
	var duration := 8.0
	var operation := {"id": "illuminate", "essenceId": "luma",
		"magnitude": _scope("essence", scale), "sustained": sustained}
	return {"ok": true, "error": "", "form": "light",
		"cost": 2.0 * scale + radius * 0.25 if sustained else strength * duration * 0.009 + radius * 0.5,
		"range": 0.0, "upkeep": 0.65 * scale if sustained else 0.0, "duration": duration,
		"strength": strength, "radius": radius, "form_magnitude": form_scale, "bound": true,
		"definition": _definition(word_ids, [], "Create a sphere of light that follows you.", operation,
			{"id": "orbis", "magnitude": _scope("form", form_scale)}, "self", null)}


static func _ring(tokens: Array[String], index: int, word_ids: Array[String], essence: String, scale: float) -> Dictionary:
	if not RING_PROFILES.has(essence):
		return _error("unsupported-form", "This ring accepts Vael (Fire) or Nyr (Water).", index)
	var profile: Dictionary = RING_PROFILES[essence]
	var next := _token(tokens, index)
	var filled := next == "orbis"
	var form_scale := 1.0
	var inferred: Array[String] = []
	if next == "cyr" or filled:
		word_ids.append(next)
		index += 1
	elif next.begins_with("("):
		var group := _group_words(next)
		var parsed := _magnitude(Array(group), 0)
		if parsed.has("error"):
			return _error("conflicting-magnitude", parsed.error, index)
		if parsed.next == 0 or parsed.next != group.size() - 1 or group[-1] != "cyr":
			return _error("invalid-form", "Use Cyr, or group its modifier as (Ghar Cyr).", index)
		form_scale = parsed.value
		word_ids.append_array(Array(group))
		index += 1
	else:
		inferred.append("cyr")
	var revolved := false
	var bound := false
	for _step in range(2):
		next = _token(tokens, index)
		if next == "thren" and not revolved:
			revolved = true
			word_ids.append("thren")
			index += 1
		elif next == "kaer" and not bound:
			var diagnostic := _expect_word(tokens, index + 1, "sae", "designation", "Sae (Self)")
			if not diagnostic.is_empty():
				return diagnostic
			bound = true
			word_ids.append_array(["kaer", "sae"])
			index += 2
		else:
			break
	if not revolved:
		if not _token(tokens, index).is_empty() and not Lexicon.WORD_FAMILIES.has(tokens[index]):
			return _extra(tokens, index, "Add Thren (Revolve) after the form.")
		return _error("missing-word", "Add Thren (Revolve) to set the ring in motion.", index)
	var sustained := _token(tokens, index) == "aev"
	if sustained:
		if not bound:
			return _error("incompatible-word", "Add Kaer Sae before Aev to sustain a bound ring.", index)
		word_ids.append("aev")
		index += 1
	if index < tokens.size():
		return _extra(tokens, index, "End the ring after its motion, anchor and upkeep.", "incompatible-word")
	var radius := 2.6 * form_scale
	var operation := {
		"id": "revolve", "essenceId": essence, "resource": String(ESSENCE[essence]).to_upper(),
		"magnitude": _scope("essence", scale), "sustained": sustained,
	}
	var location := "that follows you" if bound else "around your casting position"
	var translation := "Revolve a ring of %s %s." % [profile.material, location]
	if filled:
		translation = "Sustain fire across a filled disc %s." % ("that follows you" if bound else "at your casting position")
	var definition := _definition(word_ids, inferred, translation, operation,
		{"id": "orbis" if filled else "cyr", "magnitude": _scope("form", form_scale)}, "self" if bound else "cast-point", null)
	return {
		"ok": true, "error": "", "form": "ring", "cost": 4.0 + scale * 2.0 + form_scale + (1.0 if bound else 0.0) + (3.0 if filled else 0.0),
		"range": 0.0, "upkeep": 0.55 + scale * 0.35 + form_scale * 0.15 if sustained else 0.0,
		"duration": 6.0, "radius": radius, "inner_radius": 0.0 if filled else radius - 0.29, "outer_radius": radius + 0.29,
		"height": 1.6, "bound": bound, "strength": profile.strength * scale, "damage": profile.damage * scale,
		"form_magnitude": form_scale, "definition": definition,
	}


static func _definition(word_ids: Array, inferred: Array, translation: String, operation: Dictionary,
		form: Variant, anchor: Variant, recipient: Variant) -> Dictionary:
	return {
		"schemaVersion": 1, "wordIds": word_ids, "inferredWordIds": inferred,
		"translation": translation, "form": form, "anchor": anchor, "recipient": recipient,
		"filter": null, "operations": [operation], "children": [],
	}


static func _scope(scope: String, multiplier: float) -> Dictionary:
	return {"scope": scope, "multiplier": multiplier}


static func _group_words(token: String) -> PackedStringArray:
	return token.substr(1, token.length() - 2).strip_edges().replace("\t", " ").replace("\n", " ").replace("\r", " ").split(" ", false)


static func _group_form(token: String) -> String:
	if not (token.begins_with("(") and token.ends_with(")")):
		return ""
	var group := _group_words(token)
	return group[-1] if not group.is_empty() else ""


static func _magnitude(tokens: Array, index: int) -> Dictionary:
	var first := ""
	var count := 0
	while index < tokens.size() and MAGNITUDE.has(tokens[index]):
		var word: String = tokens[index]
		if count >= 2 or (count > 0 and first != word):
			return _error("conflicting-magnitude", "Use Min or Ghar at most twice in the same scope.", index)
		first = word
		count += 1
		index += 1
	return {"value": pow(MAGNITUDE.get(first, 1.0), count), "next": index}


static func _expect_family(tokens: Array[String], index: int, family: String, label: String) -> Dictionary:
	var word := _token(tokens, index)
	if word.is_empty():
		return _error("missing-word", "Add %s." % label, index)
	if not Lexicon.WORD_FAMILIES.has(word):
		return _error("unknown-word", "Unknown Aethari word %s." % word, index)
	if Lexicon.WORD_FAMILIES[word] != family:
		return _error("misplaced-word", "Expected %s here. Move %s to its %s slot." % [label, word.capitalize(), Lexicon.WORD_FAMILIES[word]], index)
	return {}


static func _expect_word(tokens: Array[String], index: int, expected: String, family: String, label: String) -> Dictionary:
	var diagnostic := _expect_family(tokens, index, family, label)
	if diagnostic.is_empty() and tokens[index] != expected:
		return _error("incompatible-word", "Use %s here." % label, index)
	return diagnostic


static func _extra(tokens: Array[String], index: int, message: String, code: String = "misplaced-word") -> Dictionary:
	if not Lexicon.WORD_FAMILIES.has(tokens[index]):
		return _error("unknown-word", "Unknown Aethari word %s." % tokens[index], index)
	return _error(code, message, index)


static func _token(tokens: Array[String], index: int) -> String:
	return tokens[index] if index < tokens.size() else ""


static func _error(code: String, message: String, index: int) -> Dictionary:
	return {"ok": false, "error": message, "code": code, "word_index": index}
