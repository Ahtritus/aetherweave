extends RefCounted
const G=preload("res://world/ink_geometry.gd")
const WASH = preload("res://world/forest_wash.gdshader")
## Three bands of pen silhouettes fill the gap between the bank and mountain wash.
static func build(parent: Node3D) -> void:
	var rng:=RandomNumberGenerator.new()
	rng.seed=7115
	for band in 3:
		var b:=G.Batch.new()
		var land:=G.Batch.new()
		var z:float=-22.0-band*8.2
		for i in 119:
			var x:float=(i-59)*.95+rng.randf_range(-.44,.44)
			var ridge:=1.4+1.5*sin(x*.085+band*.9)+.78*sin(x*.23-band)+.37*cos(x*.63)
			var root:=Vector3(x,ridge-1.4,z+rng.randf_range(-.65,.65))
			var height:=rng.randf_range(1.55,3.9)*(1.0+.26*sin(x*.22+band))
			var spread:=rng.randf_range(.37,.89)
			var tilt:=rng.randf_range(-.18,.18)
			for tier in 5:
				var t:=tier/5.0
				var tip:=root+Vector3(tilt*t,height*(.47+.53*t),0)
				var foot:=height*(.08+.71*t)
				var width:=spread*(1.0-t*.82)
				b.triangle(root+Vector3(-width,foot+.14,0),tip,root+Vector3(width*rng.randf_range(.82,1.2),foot,0),rng.randf_range(.77,.97))
			land.quad(root+Vector3(-.9,.93,0),root+Vector3(.9,.95,0),root+Vector3(.9,-7.0,0),root+Vector3(-.9,-7.0,0),.96)
		var ink:=ShaderMaterial.new()
		ink.shader=WASH
		ink.set_shader_parameter("depth",float(band))
		ink.set_shader_parameter("distant_tone",.33+band*.105)
		G.LivingInk.bind_swatches(ink, {&"palette_swatch": &"leaves"})
		G.node(parent,b.build(),ink,Vector3.ZERO,false)
		G.node(parent,land.build(),ink,Vector3.ZERO,false)
	# The reverse camera sees a separate wooded ridge behind the player.
	for band in 2:
		var woodland:=G.Batch.new()
		var hills:=G.Batch.new()
		for i in 260:
			var t:float=TAU*i/260.0
			var radial:=Vector3(cos(t),0,sin(t))
			var tangent:=Vector3(-radial.z,0,radial.x)
			var reach:=25.0+band*9.5+1.6*cos(t*9.0)
			var foot:=radial*reach
			var floor_height:=.2+1.17*sin(t*5.0+band)+.55*sin(t*12.0)
			foot.y=floor_height
			var crown:=rng.randf_range(2.6,5.4)
			var breadth:=rng.randf_range(.8,1.5)
			hills.quad(foot-tangent*.92+Vector3.UP*.6,foot+tangent*.92+Vector3.UP*.59,
				foot+tangent*.92-Vector3.UP*6,foot-tangent*.92-Vector3.UP*6,.84)
			var left:=foot-tangent*breadth
			var last:=left
			for lobe in 37:
				var u:=lobe/36.0
				var scallop:=sin(u*PI)*(.87+.11*sin(u*PI*6.0+t*32.0))
				var tips:=rng.randf_range(-.11,.12)
				var tip:=left+tangent*(2.0*breadth*u)+Vector3.UP*(crown*(.53+.49*scallop)+tips)
				if lobe>0:
					woodland.quad(last,tip,Vector3(tip.x,floor_height-.72,tip.z),Vector3(last.x,floor_height-.72,last.z),1)
				last=tip
		var vague:=ShaderMaterial.new()
		vague.shader=WASH
		vague.set_shader_parameter("depth",float(band))
		G.LivingInk.bind_swatches(vague, {&"palette_swatch": &"leaves"})
		G.node(parent,woodland.build(),vague,Vector3.ZERO,false)
		G.node(parent,hills.build(),vague,Vector3.ZERO,false)
