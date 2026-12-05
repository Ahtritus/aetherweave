extends SceneTree
const SUITES := ["magic_tests","actor_tests","field_tests","book_tests","encounter_tests","palette_tests"]

func _initialize() -> void:
	var failed := false
	for suite in SUITES:
		var output := []
		var result := OS.execute(OS.get_executable_path(),["--headless","--path",ProjectSettings.globalize_path("res://"),"--fixed-fps","60","--script","res://tests/"+suite+".gd"],output,true)
		var transcript := "\n".join(output)
		print(suite," · exit ",result,"\n",transcript.strip_edges())
		if result!=0 or transcript.contains("SCRIPT ERROR") or transcript.contains("ERROR:"):
			failed=true
	quit(1 if failed else 0)

