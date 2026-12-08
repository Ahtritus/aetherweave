extends Node2D
## The marginal seal changes with the compiled expression in the open Grimoire.

const INK := Color("#343a37")
const FAINT := Color("#9c9b8d")
var form := ""
var essence := ""
var magnitude := 1.0
var sustained := false

func read_plan(plan: Dictionary) -> void:
	form=plan.get("form","")
	essence=plan.get("essence","")
	magnitude=float(plan.get("magnitude",1.0))
	sustained=float(plan.get("upkeep",0.0))>0
	queue_redraw()

func _draw() -> void:
	draw_line(Vector2(-115,0),Vector2(-32,0),FAINT,1,true)
	draw_line(Vector2(-87,4),Vector2(-32,4),FAINT,1,true)
	for i in 5:
		draw_line(Vector2(-125+i*4,0),Vector2(-130+i*4,6),FAINT,1,true)
	draw_arc(Vector2.ZERO,25,0,TAU,72,FAINT,1,true)
	draw_arc(Vector2.ZERO,21,0.16,TAU-0.16,68,INK,1.3,true)
	if form.is_empty(): return
	var pigment: Color={"heat":Color("#ad542f"),"water":Color("#417382"),"force":Color("#6d577c"),
		"light":Color("#957335")}.get(essence,INK)
	for i in 8:
		var direction := Vector2.from_angle(TAU*i/8.0)
		draw_line(direction*22,direction*(28.0 if i%2==0 else 25.0),INK,1.3,true)
	draw_set_transform(Vector2.ZERO,0,Vector2.ONE*clampf(sqrt(magnitude),0.78,1.15))
	match form:
		"bolt":
			draw_colored_polygon(PackedVector2Array([Vector2(-9,14),Vector2(-2,-1),Vector2(-7,-2),Vector2(9,-14),Vector2(4,-2),Vector2(8,-1)]),pigment)
		"ring":
			draw_arc(Vector2.ZERO,13,0,TAU,40,pigment,3,true)
			if sustained: draw_arc(Vector2.ZERO,8,0,TAU,36,pigment,1,true)
		"light":
			draw_circle(Vector2.ZERO, 4.5, pigment, true, -1.0, true)
			for ray in 8:
				var direction := Vector2.from_angle(TAU * ray / 8.0)
				draw_line(direction * 8.0, direction * 13.0, pigment, 1.3, true)
		"impulse":
			for i in 3:
				var x := i*6.0-10
				draw_polyline(PackedVector2Array([Vector2(x,-9),Vector2(x+6,0),Vector2(x,9)]),pigment,2,true)
