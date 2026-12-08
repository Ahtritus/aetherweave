extends RefCounted

const Checkpoint = preload("res://core/campaign/checkpoint.gd")
const Store = preload("res://runtime/checkpoint_store.gd")
const SAVE_PATH := "user://journey.json"
const CHARACTER_ID := "first_weaver"
const CLIMB_REWARD := "trained_on_witch_hill"
const LEGACY_CHECKPOINTS := {
	"village_home": "home_with_family", "village_errand": "siblings_deliver_bread",
	"village_meeting": "bread_for_home", "village_observation": "bread_for_home",
	"village_lesson": "bread_for_home", "village_return": "bread_for_home",
	"village_evening": "bread_for_home", "sister_falls_ill": "bread_for_home",
}
const WISP_ENCOUNTER := [
	["Sister", "I bet I can reach the fallen tree before you."],
	["Boy", "Wait. There's a light between the trees. Can't you see it?"],
	["Sister", "What light? I… I don't feel right."],
	["Boy", "Hold on to me. Aunt said the woman by the old stone knows remedies. I'll take you there."],
]
const CURE := [
	["Witch", "Easy. Put her here, beside me. Can you hold this cup while I steady her hands?"],
	["Sister", "It's bitter. Can I have my bread now?"],
	["Witch", "That's a better question than the ones I was about to ask. In a moment. Tell me how it began."],
	["Boy", "There was a green light with gold inside it. I thought it was floating away, then it turned and went right into her."],
	["Sister", "I never saw a thing. I thought he'd made it up so I'd stop running."],
	["Witch", "Green at the edges, gold when it turned? That's the part I needed. Most people would have seen an empty patch of woods."],
	["Boy", "Is it gone? I could come back with firewood, if that would help."],
	["Witch", "She's warm again. Take her home when she's ready. As for the firewood, come tomorrow. I could use an attendant who notices things. Before you go, look at the old stone and tell me what you see."],
]
const STEPS := [
	{"id": "home_with_family", "target": "aunt", "objective": "Speak to your aunt by the house.",
		"line": "Aunt · Go to the miller for a loaf. If you play near the woods, stay together. The woman by the old stone can help if either of you gets hurt."},
	{"id": "ask_sister_along", "target": "sister", "objective": "Ask your sister to come with you.",
		"line": "Sister · Race you to the mill. I'll jump the low wall after you."},
	{"id": "siblings_deliver_bread", "target": "miller", "objective": "Collect a loaf at the mill. Jump the low wall with Space.",
		"line": "Miller · One loaf for your aunt. It's still warm, so tuck it under your arm."},
	{"id": "bread_for_home", "target": "aunt", "objective": "Bring the loaf home to your aunt.",
		"line": "Aunt · I'll save you both a slice. You can play until supper."},
	{"id": "sisters_game", "target": "sister", "objective": "Ask your sister where she wants to play.",
		"line": "Sister · Come to the fallen tree at the edge of the woods. I found a place to hide."},
	{"id": "forest_wisp", "target": "forest", "objective": "Explore the forest edge with your sister.",
		"pages": WISP_ENCOUNTER},
	{"id": "help_sister_across", "target": "hill_bend", "objective": "Carry your sister up the winding path. Use WASD to move and the mouse to look.",
		"line": "Sister · I'm still here. I can see the cottage from this bend."},
	{"id": "bring_sister_to_witch", "target": "witch", "objective": "Follow the path to the witch's cottage. Press F when you reach her.",
		"pages": CURE},
	{"id": "attendants_first_lesson", "target": "stone", "objective": "Look for the thread of light around the old stone.",
		"line": "The light moves with the wind, but one end stays fixed in a crack in the stone."},
	{"id": "report_the_current", "target": "witch", "objective": "Tell the witch what held the light in place.",
		"line": "Witch · You noticed what stayed. Most people only watch what moves. Tomorrow we'll see what else you can find."},
	{"id": "family_home_again", "target": "aunt", "objective": "Walk your sister home and tell your aunt she's well.",
		"line": "Sister · You can tell her about the lights after supper. Right now I want my half of the bread."},
	{"id": "attendants_evening", "target": "", "objective": "Return to the old stone tomorrow for your first day as attendant."},
]

var _store: Store
var _checkpoint := Checkpoint.new()
var _token := ""
var _step := 0


func _init(path := SAVE_PATH) -> void:
	_store = Store.new(path)


func open(resume: bool) -> bool:
	var record := _store.read()
	if record.status not in ["loaded", "recovered", "missing"]:
		return false
	_token = record.get("token", "")
	if not resume:
		_checkpoint = Checkpoint.new()
		_checkpoint.character_id = CHARACTER_ID
		_checkpoint.reserve = 0.0
		return _commit(0)
	if record.status == "missing" or record.state.character_id != CHARACTER_ID:
		return false
	_checkpoint = record.state
	var step_id: String = LEGACY_CHECKPOINTS.get(_checkpoint.checkpoint_id, _checkpoint.checkpoint_id)
	for index in STEPS.size():
		if STEPS[index].id == step_id:
			_step = index
			return true
	return false


func target_id() -> String:
	return STEPS[_step].target


func objective() -> String:
	return STEPS[_step].objective


func current_line() -> String:
	return STEPS[_step].get("line", "")


func step_id() -> String:
	return STEPS[_step].id


func scene_pages() -> Array:
	return STEPS[_step].get("pages", [])


func advance(target: String) -> bool:
	return not target.is_empty() and target == target_id() and _commit(_step + 1)


func climb_reward_earned() -> bool:
	return CLIMB_REWARD in _checkpoint.reward_receipts


func training_bonus(attribute: String) -> int:
	return int(_checkpoint.flags.get(attribute, 0))


func _commit(index: int) -> bool:
	var previous_id := _checkpoint.checkpoint_id
	var previous_flags := _checkpoint.flags.duplicate()
	var grant_climb: bool = STEPS[index].id == "attendants_first_lesson" and not climb_reward_earned()
	if grant_climb:
		_checkpoint.flags["strength"] = training_bonus("strength") + 1
		_checkpoint.flags["stamina"] = training_bonus("stamina") + 1
		_checkpoint.reward_receipts.append(CLIMB_REWARD)
	_checkpoint.checkpoint_id = STEPS[index].id
	var result := _store.save(_checkpoint, _token)
	if result.status != "saved":
		_checkpoint.checkpoint_id = previous_id
		if grant_climb:
			_checkpoint.flags = previous_flags
			_checkpoint.reward_receipts.pop_back()
		return false
	_step = index
	_token = result.token
	return true
