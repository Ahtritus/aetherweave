extends RefCounted
## An 80 m square of half-metre cells, shared by the terrain and vegetation materials.
const SIZE := 160
const CELLS_PER_METRE := 2.0
var _cells := {}
var _image := Image.create_empty(SIZE, SIZE, false, Image.FORMAT_RGB8)
var _texture := ImageTexture.create_from_image(_image)
var _elapsed := 0.0

func bind() -> void:
	RenderingServer.global_shader_parameter_set(&"field_surface", _texture)

func clear() -> void:
	_cells.clear()
	_image.fill(Color.BLACK)
	_texture.update(_image)
	_elapsed = 0.0

func deposit(point: Vector3, outer: float, inner: float, heat: float, water: float) -> void:
	var center := Vector2(point.x, point.z) * CELLS_PER_METRE + Vector2.ONE * (SIZE * 0.5)
	var limit := outer * CELLS_PER_METRE
	for y in range(maxi(0, floori(center.y - limit)), mini(SIZE, ceili(center.y + limit))):
		for x in range(maxi(0, floori(center.x - limit)), mini(SIZE, ceili(center.x + limit))):
			var position := Vector2i(x, y)
			var distance := center.distance_to(Vector2(position) + Vector2.ONE * 0.5) / CELLS_PER_METRE
			if distance > outer or distance < inner:
				continue
			var strength := 1.0 - 0.55 * smoothstep(maxf(inner, outer * 0.45), outer, distance)
			var state: Vector3 = _cells.get(position, Vector3.ZERO)
			state.x = minf(1.0, state.x + water * strength)
			state.y = maxf(0.0, minf(1.0, state.y + heat * strength * (1.0 - state.x)) - water * 1.45)
			_cells[position] = state

func advance(delta: float) -> void:
	if _cells.is_empty():
		return
	_elapsed += delta
	if _elapsed < 0.10:
		return
	var tick := _elapsed
	_elapsed = 0.0
	for cell: Vector2i in _cells.keys():
		var state: Vector3 = _cells[cell]
		state.z = minf(1.0, state.z + maxf(0.0, state.y - 0.16) * tick * 0.94)
		state.x = maxf(0.0, state.x - tick * (0.105 + state.y * 0.46))
		state.y = maxf(0.0, state.y - tick * (0.14 + state.x * 0.65 + state.z * 0.13))
		_image.set_pixelv(cell, Color(state.x, state.y, state.z))
		if state.length_squared() < 0.00001:
			_cells.erase(cell)
		else:
			_cells[cell] = state
	_texture.update(_image)
