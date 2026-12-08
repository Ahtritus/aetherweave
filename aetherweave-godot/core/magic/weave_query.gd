extends RefCounted
## Quick Weave only resolves names and expands shortcut words. The compiler authorizes the expression.

const Compiler := preload("res://core/magic/compiler.gd")
const Knowledge := preload("res://core/magic/knowledge.gd")
const EXTENSIONS := {"greater": "Ghar", "ghar": "Ghar", "lesser": "Min", "min": "Min",
	"seek": "Kyren", "kyren": "Kyren"}


static func resolve(query: String, choices: Array[Dictionary], knowledge: Knowledge) -> Dictionary:
	var phrase := query.strip_edges()
	if phrase.is_empty():
		return {}
	var name := phrase.to_lower()
	for choice in choices:
		if choice.name.to_lower() == name:
			return _saved(choice, knowledge)
	var plan := Compiler.authorize_authored(phrase, knowledge.attuned_words())
	if plan.ok or plan.code == "unattuned-word":
		return _draft(phrase, "Improvised working", plan)
	if phrase.contains("+"):
		return _variant(phrase, choices, knowledge)
	for prefix_only in [true, false]:
		for choice in choices:
			if _matches(choice, name, prefix_only):
				var selected := _saved(choice, knowledge)
				selected.suggestion = choice.name
				return selected
	return _draft(phrase, "Improvised working", plan)


static func matches(choice: Dictionary, query: String) -> bool:
	var name := query.strip_edges().to_lower()
	return name.is_empty() or _matches(choice, name, false)


static func _matches(choice: Dictionary, query: String, prefix_only: bool) -> bool:
	var name: String = choice.name.to_lower()
	return name.begins_with(query) if prefix_only else (
		name.contains(query) or (not query.contains(" ") and choice.phrase.to_lower().contains(query)))


static func _saved(choice: Dictionary, knowledge: Knowledge) -> Dictionary:
	return {"choice": choice, "plan": knowledge.working_plan(choice)}


static func _draft(phrase: String, name: String, plan: Dictionary) -> Dictionary:
	return {"choice": {"name": name, "phrase": phrase, "draft": true, "slot": -1}, "plan": plan}


static func _variant(query: String, choices: Array[Dictionary], knowledge: Knowledge) -> Dictionary:
	var parts := query.split("+")
	var name := parts[0].strip_edges().to_lower()
	for choice in choices:
		if choice.name.to_lower() != name:
			continue
		var original := knowledge.working_plan(choice)
		if not original.ok:
			return _saved(choice, knowledge)
		var modifiers := PackedStringArray()
		var seek := false
		for part in parts.slice(1):
			var word: String = EXTENSIONS.get(part.strip_edges().to_lower(), "")
			if word.is_empty():
				return {"plan": {"ok": false, "error": "Add Greater, Lesser or Seek after the working name."}}
			if word == "Kyren":
				if seek or original.get("seek", false) or original.form != "bolt" or original.essence not in ["heat", "water"]:
					return {"plan": {"ok": false, "error": "Use Seek once on a launched Fire or Water bolt."}}
				seek = true
			else:
				modifiers.append(word)
		var terms := Compiler.expression_tokens(choice.phrase)
		for index in modifiers.size():
			terms.insert(index + 1, modifiers[index])
		if seek:
			terms.append("Kyren")
		var phrase := " ".join(terms)
		return _draft(phrase, choice.name + " draft", Compiler.authorize_authored(phrase, knowledge.attuned_words()))
	return {"plan": {"ok": false, "error": "Enter the exact name of a saved working before +."}}
