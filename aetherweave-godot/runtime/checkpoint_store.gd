extends RefCounted
## Commit a validated primary and retain the previous good checkpoint.

const Checkpoint = preload("res://core/campaign/checkpoint.gd")
const MAX_BYTES := 262144

var _path: String


func _init(path: String) -> void:
	_path = path


func read() -> Dictionary:
	if OS.has_feature("web"): return _read_web(_web_text())
	var primary := _read_file(_path)
	if primary.status not in ["missing", "invalid"]: return primary
	return _with_backup(primary, _read_file(_path + ".bak"))


func _with_backup(primary: Dictionary, backup: Dictionary) -> Dictionary:
	if backup.status == "loaded":
		backup.status = "recovered"
		return backup
	return backup if backup.status != "missing" else primary


func save(state: Checkpoint, expected_token: String) -> Dictionary:
	var draft := state.snapshot()
	if not Checkpoint.new().restore(draft): return {"status": "invalid"}
	var text := JSON.stringify(draft, "\t", true, true)
	if text.to_utf8_buffer().size() > MAX_BYTES: return {"status": "invalid"}
	if OS.has_feature("web"): return _save_web(text, expected_token)
	return _save_file(text, expected_token)


func _save_file(text: String, expected_token: String) -> Dictionary:
	if DirAccess.make_dir_recursive_absolute(_path.get_base_dir()) != OK: return {"status": "unavailable"}
	var prior := read()
	if prior.status not in ["loaded", "recovered", "missing"]: return {"status": prior.status}
	if prior.get("token", "") != expected_token: return {"status": "conflict"}

	var suffix := ".tmp-" + Crypto.new().generate_random_bytes(8).hex_encode()
	var staged := _path + suffix
	var token := text.sha256_text()
	if not _write_file(staged, text) or _read_file(staged).get("token") != token:
		_remove_stage(staged)
		return {"status": "unavailable"}
	var latest := read()
	if latest.status != prior.status or latest.get("token", "") != expected_token:
		_remove_stage(staged)
		return {"status": "conflict"}
	if prior.status == "loaded":
		var staged_backup := _path + ".bak" + suffix
		if not _write_file(staged_backup, prior.text) or _read_file(staged_backup).get("token") != expected_token \
				or DirAccess.rename_absolute(staged_backup, _path + ".bak") != OK:
			_remove_stage(staged_backup)
			_remove_stage(staged)
			return {"status": "unavailable"}
	if DirAccess.rename_absolute(staged, _path) != OK:
		_remove_stage(staged)
		return {"status": "unavailable"}
	return {"status": "saved", "token": token}


func _web_text() -> Variant:
	return JavaScriptBridge.eval("""(() => {
		try { return localStorage.getItem(%s) ?? ""; } catch { return null; }
	})()""" % JSON.stringify("aetherweave.checkpoint:" + _path), true)


func _read_web(raw: Variant) -> Dictionary:
	if not raw is String: return {"status": "unavailable"}
	if raw.is_empty(): return {"status": "missing"}
	var records: Variant = JSON.parse_string(raw)
	if not (records is Dictionary and records.has("primary") and records.has("backup")):
		return {"status": "invalid"}
	var primary := _decode(records.primary)
	if primary.status not in ["missing", "invalid"]: return primary
	return _with_backup(primary, _decode(records.backup))


func _save_web(text: String, expected_token: String) -> Dictionary:
	var raw: Variant = _web_text()
	var prior := _read_web(raw)
	if prior.status not in ["loaded", "recovered", "missing"]: return {"status": prior.status}
	if prior.get("token", "") != expected_token: return {"status": "conflict"}
	# Primary and backup are replaced together by one synchronous storage operation.
	var record := JSON.stringify({"primary": text, "backup": prior.get("text", "")})
	var result: Variant = JavaScriptBridge.eval("""(() => {
		try {
			const key = %s;
			if ((localStorage.getItem(key) ?? "") !== %s) return "conflict";
			localStorage.setItem(key, %s);
			return "saved";
		} catch { return "unavailable"; }
	})()""" % [JSON.stringify("aetherweave.checkpoint:" + _path), JSON.stringify(raw), JSON.stringify(record)], true)
	return {"status": "saved", "token": text.sha256_text()} if result == "saved" \
		else {"status": "conflict" if result == "conflict" else "unavailable"}


func _read_file(path: String) -> Dictionary:
	if DirAccess.dir_exists_absolute(path): return {"status": "unavailable"}
	if not FileAccess.file_exists(path): return {"status": "missing"}
	var file := FileAccess.open(path, FileAccess.READ)
	if file == null: return {"status": "unavailable"}
	if file.get_length() > MAX_BYTES: return {"status": "invalid"}
	return _decode(file.get_as_text())


func _decode(text: Variant) -> Dictionary:
	if not text is String or text.to_utf8_buffer().size() > MAX_BYTES: return {"status": "invalid"}
	if text.is_empty(): return {"status": "invalid"}
	var parser := JSON.new()
	if parser.parse(text) != OK or not parser.data is Dictionary: return {"status": "invalid"}
	var version: Variant = parser.data.get("version")
	if not (version is int or version is float) or not is_finite(float(version)) \
			or floorf(float(version)) != float(version):
		return {"status": "invalid"}
	if version != Checkpoint.VERSION: return {"status": "incompatible"}
	var state := Checkpoint.new()
	if not state.restore(parser.data): return {"status": "invalid"}
	return {"status": "loaded", "state": state, "token": text.sha256_text(), "text": text}


func _write_file(path: String, content: String) -> bool:
	var file := FileAccess.open(path, FileAccess.WRITE)
	if file == null: return false
	var wrote := file.store_string(content)
	file.flush()
	var result := file.get_error()
	file.close()
	return wrote and result == OK


func _remove_stage(path: String) -> void:
	if FileAccess.file_exists(path): DirAccess.remove_absolute(path)
