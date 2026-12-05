extends Control
## Screen-space ink panels. Labels remain native controls for focus and shaping.

const PAPER := Color("#f2ece0")
const INK := Color("#15191a")
const TONE := Color("#9a978a")
const AETHER := Color("#a9d6cb")
var vitality := 100
var aether := 60
var enemy_width := 0.0
var notice_width := 0.0
var working_width := 300.0
var controls_width := 0.0

func panel(origin: Vector2, width: float, height: float, color: Color, nib := 10.0) -> void:
	draw_colored_polygon(PackedVector2Array([
		origin, origin + Vector2(width,0), origin + Vector2(width-nib,height),
		origin + Vector2(0,height)
	]),color)

func _draw() -> void:
	var aim := size*0.5
	draw_circle(aim,3,INK,true,-1,true)
	draw_circle(aim,1.55,PAPER,true,-1,true)
	for axis: Vector2 in [Vector2.LEFT,Vector2.RIGHT]:
		draw_line(aim+axis*5,aim+axis*9,INK,3,true)
		draw_line(aim+axis*5,aim+axis*9,PAPER,1,true)
	panel(Vector2(24,22),228,57,INK)
	panel(Vector2(20,17),228,57,PAPER)
	draw_rect(Rect2(28,25,2,40),INK)
	for i in 9:
		var x := 191.0 + i*4.0
		draw_line(Vector2(x,17),Vector2(x-5,24),TONE,1,true)
	if enemy_width > 0:
		panel(Vector2(20,84),enemy_width+25,26,INK)
	var baseline := size.y
	panel(Vector2(23,baseline-149),working_width+4,65,PAPER)
	panel(Vector2(20,baseline-152),working_width+4,65,INK)
	draw_rect(Rect2(29,baseline-145,2,47),AETHER)
	for i in 2:
		var position_x := 41.0 + i*134.0
		var bar := Rect2(position_x,baseline-96,112,3)
		draw_rect(bar,Color("#565952"))
		bar.size.x *= clampf(vitality/100.0 if i == 0 else aether/60.0,0,1)
		draw_rect(bar,PAPER if i == 0 else AETHER)
	if notice_width > 0:
		panel(Vector2(20,baseline-77),notice_width+29,27,PAPER)
	panel(Vector2(20,baseline-40),controls_width+27,24,INK)
