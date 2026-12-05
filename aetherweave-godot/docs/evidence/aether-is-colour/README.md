# Stillwater · Aether is Colour

Living Ink is the experimental default at **60%** on the existing world saturation slider. The meadow and canopy density are carried over from Living Painted World. This pass changes the swatches and how each material receives pigment. Soft greens remain visible in living foliage, stone stays close to gray, pond traces appear violet, and Firebolt is the strongest colour in the matched Living Ink shot.

## Matched renders

- [Four presets with and without a live Firebolt](spell-comparison.jpg)
- [Four presets on the trail and pond](landscape-comparison.jpg)
- [Live Firebolt in an Aether-depleted region](depleted-firebolt.png)
- [Camera, lens, seed and framebuffer](capture-settings.json)

The comparison uses Godot Compatibility at 1280 × 720 on the GTX 1650. Each row uses the same viewpoint across presets. The quiet and active spell rows share the same camera and lens. The compiled Firebolt is frozen six physics ticks into flight. Pure Ink leaves active spells vivid. All 921,600 pixels in the separate regional depletion plate have equal red, green and blue values, including the live cast.

Atmospheric Colour uses an 82% world setting, intermediate swatches and stronger vegetation and distance pigment. Full Colour restores the richer Living Painted World palette. The four views differ through per-material pigments as well as the world slider. The pigment channels can be adjusted independently under **P**.

In the comparison, the Living Ink idle spell view has zero pixels with an RGB channel spread of 100 or more. The live cast introduces over 3,200 such pixels. RGB spread is a descriptive image measure. [Pixel measurements](pixel-chroma.json)

## Verification

[Six source suites](source-tests.txt) cover the existing compiler, actor, field, Grimoire, encounter and palette behavior. [Renderer log](render.log)

The served Chrome build passed pointer capture, movement, ring cast and release, Grimoire authoring and reload, and the palette inspector at the new 60% default. It recorded zero console errors. The Windows build reached Stillwater and completed its native movement and casting benchmark. The archives match the tested export files byte for byte. [Chrome report](chrome/web-check.json) · [Windows benchmark](windows/native-benchmark.json) · [Archive manifest](archives.json)

The first Windows capture logged a multi-second frame. A repeat capture measured 22.77 ms at p99, and the capture-free repeat measured 16.67 ms median, 18.71 ms p95 and 21.24 ms p99 over 541 frames at 1280 × 720. The cause of the first capture's stall is unconfirmed. Browser timing was outside this pass. [Repeat capture](windows-repeat/capture.log) · [Capture-free timing](windows-repeat/native-timing.json)
