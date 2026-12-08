extends RefCounted
## Version 1 durable state. No scene nodes, collision objects or active spells.

const Knowledge = preload("res://core/magic/knowledge.gd")
const VERSION := 1
const MAX_SLOTS := 8
const MAX_COUNT := 2147483647

var character_id := ""
var checkpoint_id := ""
var knowledge := Knowledge.new()
var slots: Array[Dictionary] = []
var active_slot := ""
var health := 100.0
var reserve := 60.0
var reduced := false
var crowns := 0
var inventory := {}
var flags := {}
var reward_receipts: Array[String] = []


func award_crowns(receipt: String, amount: int) -> bool:
	if not _valid_id(receipt) or reward_receipts.has(receipt) or amount <= 0 or amount > MAX_COUNT - crowns:
		return false
	reward_receipts.append(receipt)
	crowns += amount
	return true


func set_loadout(workings: Array, selected: int) -> void:
	slots.clear()
	for index in workings.size():
		slots.append({"slot_id": _slot_id(index), "working": workings[index].duplicate(true)})
	active_slot = _slot_id(selected) if selected >= 0 and selected < slots.size() else ""


func prepared_workings() -> Array:
	var workings := []
	for slot in slots:
		workings.append(slot.working.duplicate(true))
	return workings


func active_index() -> int:
	for index in slots.size():
		if slots[index].slot_id == active_slot:
			return index
	return -1


func snapshot() -> Dictionary:
	return {"version": VERSION, "character_id": character_id, "checkpoint_id": checkpoint_id,
		"knowledge": knowledge.snapshot(), "slots": slots.duplicate(true), "active_slot": active_slot,
		"health": health, "reserve": reserve, "reduced": reduced, "crowns": crowns,
		"inventory": inventory.duplicate(true), "flags": flags.duplicate(true),
		"reward_receipts": reward_receipts.duplicate()}


func restore(data: Variant) -> bool:
	if not (data is Dictionary and _valid_count(data.get("version")) and int(data.version) == VERSION):
		return false
	if not _valid_id(data.get("character_id")) or not _valid_id(data.get("checkpoint_id")) \
			or not _number_in_range(data.get("health"), 0.001, 1000000.0) \
			or not _number_in_range(data.get("reserve"), 0.0, 1000000.0) \
			or not data.get("reduced") is bool or not _valid_count(data.get("crowns")):
		return false
	var restored_knowledge := Knowledge.new()
	if not restored_knowledge.restore_snapshot(data.get("knowledge")):
		return false
	var restored_slots: Array[Dictionary] = []
	if not (data.get("slots") is Array and data.slots.size() <= MAX_SLOTS and data.get("active_slot") is String):
		return false
	for index in data.slots.size():
		var entry: Variant = data.slots[index]
		if not (entry is Dictionary and entry.get("slot_id") == _slot_id(index)): return false
		var working := restored_knowledge.validated_working(entry.get("working"))
		if working.is_empty() or not _valid_id(working.id) or working.name.strip_edges().is_empty() \
				or working.name.length() > 48:
			return false
		restored_slots.append({"slot_id": entry.slot_id, "working": working})
	if (data.active_slot.is_empty() and not restored_slots.is_empty()) or (not data.active_slot.is_empty() \
			and not restored_slots.any(func(slot: Dictionary): return slot.slot_id == data.active_slot)):
		return false
	var restored_inventory := {}
	if not (data.get("inventory") is Dictionary and data.get("flags") is Dictionary
			and data.get("reward_receipts") is Array):
		return false
	for item_id in data.inventory:
		if not _valid_id(item_id) or not _valid_count(data.inventory[item_id]): return false
		restored_inventory[item_id] = int(data.inventory[item_id])
	var restored_flags := {}
	for flag_id in data.flags:
		var value: Variant = data.flags[flag_id]
		if not _valid_id(flag_id) or not (value is bool or _valid_id(value) or _valid_count(value)): return false
		restored_flags[flag_id] = int(value) if _valid_count(value) else value
	var restored_receipts: Array[String] = []
	for receipt in data.reward_receipts:
		if not _valid_id(receipt) or restored_receipts.has(receipt): return false
		restored_receipts.append(receipt)
	character_id = data.character_id
	checkpoint_id = data.checkpoint_id
	knowledge = restored_knowledge
	slots = restored_slots
	active_slot = data.active_slot
	health = float(data.health)
	reserve = float(data.reserve)
	reduced = data.reduced
	crowns = int(data.crowns)
	inventory = restored_inventory
	flags = restored_flags
	reward_receipts = restored_receipts
	return true


static func _slot_id(index: int) -> String:
	return "slot_%d" % (index + 1)


static func _valid_id(value: Variant) -> bool:
	return value is String and value.length() <= 96 and value.replace(".", "_").replace("-", "_").is_valid_identifier()


static func _valid_count(value: Variant) -> bool:
	return _number_in_range(value, 0.0, float(MAX_COUNT)) and floorf(float(value)) == float(value)


static func _number_in_range(value: Variant, minimum: float, maximum: float) -> bool:
	return (value is int or value is float) and is_finite(float(value)) and value >= minimum and value <= maximum
