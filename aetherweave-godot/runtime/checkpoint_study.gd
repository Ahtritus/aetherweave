extends RefCounted
## Rehearses the campaign save lifecycle in the existing Stillwater scene.

const Checkpoint = preload("res://core/campaign/checkpoint.gd")
const Store = preload("res://runtime/checkpoint_store.gd")
const PATH := "user://checkpoint_study/stillwater.json"
const TRAIL := "stillwater.trail"
const VICTORY := "stillwater.duskfang_defeated"
const REWARD := "stillwater.duskfang"
const SAVE_RADIUS := 2.25

var game: Node
var state := Checkpoint.new()
var store: Store
var status := "new"
var _token := ""
var _restoring := false


func _init(session: Node, path := PATH) -> void:
	game = session
	store = Store.new(path)


static func requested() -> bool:
	return "--checkpoint-study" in OS.get_cmdline_user_args() or (OS.has_feature("web") \
		and JavaScriptBridge.eval("new URLSearchParams(location.search).has('checkpoint-study')", true))


func start() -> void:
	state.character_id = "weaver_" + Crypto.new().generate_random_bytes(16).hex_encode()
	state.checkpoint_id = TRAIL
	state.knowledge = game.book.knowledge
	game.book.checkpoint_save_requested.connect(save)
	game.book.checkpoint_load_requested.connect(load_saved)
	var existing := store.read()
	if existing.status == "missing":
		_message("new", "Checkpoint study · Open the Grimoire to save at the trail.")
	else:
		_restore(existing)


func save() -> void:
	if game.player.health <= 0.0 or game.player.global_position.distance_to(game.SPAWN) > SAVE_RADIUS:
		_message("unsafe", "Return to the trail while alive to save.")
		return
	state.health = game.player.health
	state.reserve = game.field.reserve
	state.inventory["tonic"] = game.tonic
	state.knowledge = game.book.knowledge
	state.set_loadout(game.book.slots, game.book.current)
	state.reduced = game.book.reduced
	var result := store.save(state, _token)
	if result.status == "saved":
		_token = result.token
		_message("saved", "Checkpoint saved · %d crowns" % state.crowns)
	else:
		_show_problem(result.status)


func load_saved() -> bool:
	return _restore(store.read())


func _restore(result: Dictionary) -> bool:
	if result.status not in ["loaded", "recovered"]:
		_show_problem(result.status)
		return false
	var loaded: Checkpoint = result.state
	if loaded.checkpoint_id != TRAIL or loaded.active_index() < 0 \
			or loaded.health > game.player.max_health or loaded.reserve > game.field.capacity:
		_show_problem("invalid")
		return false
	state = loaded
	_token = result.token
	game.player.release_look()
	game.retry()
	game.book.apply_checkpoint_loadout(state.knowledge, state.prepared_workings(), state.active_index(), state.reduced)
	game.player.health = state.health
	game.field.change_reserve(state.reserve - game.field.reserve)
	game.tonic = state.inventory.get("tonic", 0)
	_restore_victory()
	_message(result.status, "Recovered the backup checkpoint." if result.status == "recovered" else "Checkpoint loaded · %d crowns" % state.crowns)
	return true


func return_to_trail() -> void:
	if load_saved(): return
	game.player.release_look()
	game.retry()
	_restore_victory()
	_message(status, "Returned to the trail with progress from this session.")


func _restore_victory() -> void:
	if state.flags.get(VICTORY, false):
		_restoring = true
		game.enemy.take_damage(game.enemy.health)
		_restoring = false


func record_victory() -> void:
	if _restoring: return
	state.flags[VICTORY] = true
	if state.award_crowns(REWARD, 1):
		_message("victory", "Duskfang defeated · 1 crown. Save at the trail to keep your progress.")


func observation() -> Dictionary:
	return {"status": status, "character_id": state.character_id, "crowns": state.crowns,
		"defeated": state.flags.get(VICTORY, false), "reward_count": state.reward_receipts.size(), "tonics": game.tonic}


func _show_problem(reason: String) -> void:
	var notices := {
		"missing": "Save a checkpoint at the trail first.",
		"incompatible": "This checkpoint uses an unsupported version.",
		"invalid": "The checkpoint and its backup could not be used.",
		"conflict": "The checkpoint changed. Load it before saving again.",
		"unavailable": "Checkpoint storage is unavailable.",
	}
	_message(reason, notices.get(reason, "The checkpoint could not be used."))


func _message(result: String, text: String) -> void:
	status = result
	game.book.checkpoint_status.text = text
	game.book.show_notice(text, 7.0)
