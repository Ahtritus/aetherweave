"""Assemble camera-matched unmodified game captures and measure their luminance."""
from pathlib import Path
import json
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageStat

root = Path(__file__).resolve().parents[1] / "docs" / "evidence" / "living-manga"
font_path = Path("C:/Windows/Fonts/georgia.ttf")
font = ImageFont.truetype(str(font_path), 29) if font_path.exists() else ImageFont.load_default()
resampling = getattr(Image, "Resampling", Image)
labels = {"trail": "Stillwater trail", "pond": "Pond and oak", "portrait": "Traveller", "cottage": "Keeper's cottage"}


def palette_plates(directory, expected_size, samples):
    measurements = {}
    for view, title in {**labels, "firebolt": "Firebolt in flight"}.items():
        tile_width = 1920 // len(samples)
        sheet = Image.new("RGB", (1920, 60 + round(tile_width * 9 / 16)), "#e9e6dc")
        draw = ImageDraw.Draw(sheet)
        measurements[view] = {}
        for index, (preset, source_dir) in enumerate(samples.items()):
            with Image.open(source_dir / (view + ".png")) as image:
                source = image.convert("RGB")
            if source.size != expected_size:
                raise ValueError(f"Unexpected framebuffer for {preset}/{view}: {source.size}")
            r, g, b = source.split()
            chroma = ImageChops.difference(ImageChops.lighter(ImageChops.lighter(r, g), b),
                                           ImageChops.darker(ImageChops.darker(r, g), b))
            luma = ImageStat.Stat(source.convert("L"))
            measurements[view][preset] = {
                "mean_luma_0_255": round(luma.mean[0], 3),
                "luma_stddev": round(luma.stddev[0], 3),
                "mean_chroma_0_255": round(ImageStat.Stat(chroma).mean[0], 3),
                "pixels_with_chroma_at_least_90": sum(chroma.histogram()[90:]),
            }
            caption = preset.replace("-", " ").title()
            draw.text((index * tile_width + 18, 13), f"{title}  /  {caption}", font=font, fill="#272722")
            resized = source.copy()
            resized.thumbnail((tile_width, round(tile_width * 9 / 16)), resampling.LANCZOS)
            sheet.paste(resized, (index * tile_width + (tile_width - resized.width) // 2, 60))
        sheet.save(directory / (view + "-comparison.jpg"), quality=92, subsampling=0)
    (directory / "measurements.json").write_text(json.dumps(measurements, indent=2) + "\n", encoding="utf8")


def make_comparison(directory, name, rows):
    width, height, heading = 640, 360, 44
    sheet = Image.new("RGB", (width * len(rows[0]), (heading + height) * len(rows)), "#e9e6dc")
    draw = ImageDraw.Draw(sheet)
    for row, items in enumerate(rows):
        for column, (title, path) in enumerate(items):
            x, y = column * width, row * (height + heading)
            with Image.open(directory / path) as source:
                if source.size != (1280, 720):
                    raise ValueError(f"Unexpected framebuffer for {path}: {source.size}")
                tile = source.convert("RGB").resize((width, height), resampling.LANCZOS)
            sheet.paste(tile, (x, y + heading))
            draw.text((x + 12, y + 5), title, font=font, fill="#272722")
    sheet.save(directory / f"{name}-comparison.jpg", quality=92, subsampling=0)


def painted_world_plates(directory):
    baseline = json.loads((directory / "baseline/capture-settings.json").read_text(encoding="utf8"))
    final = json.loads((directory / "p1/capture-settings.json").read_text(encoding="utf8"))
    for key in ("seed", "fov", "framebuffer", "cameras", "environmental_saturation"):
        if baseline[key] != final[key]:
            raise ValueError(f"Capture settings differ for {key}")

    stages = (("Baseline", "baseline"), ("Meadow", "p0-meadow"), ("Crowns and lighting", "p0"), ("Refined surfaces", "p1"))
    for view in ("trail", "pond", "cottage"):
        make_comparison(directory, view, [[(title, f"{stage}/living-70/{view}.png") for title, stage in stages]])
    make_comparison(directory, "ground-cover", [[
        ("Grass batches enabled", "p0-meadow/living-70/trail.png"),
        ("Grass batches culled", "p0-meadow/no-cover/trail.png"),
    ]])
    make_comparison(directory, "magic", [[
        (f"Before / {phase.title()}", f"p2-before/{phase}.png"),
        (f"Revised / {phase.title()}", f"p2/{phase}.png"),
    ] for phase in ("formation", "manifestation", "dissipation")])


if "--living-ink-bank" in sys.argv:
    directory = root.parent / "living-ink-bank"
    make_comparison(directory, "bank-vegetation", [[
        (f"{label} / {state}", f"{view}-{state.lower()}.png")
        for state in ("Before", "After")
    ] for view, label in (("opening", "Opening"), ("pond-bank", "Pond bank"), ("verge", "Trail verge"))])
    sys.exit(0)


if "--aether-colour" in sys.argv:
    directory = root.parent / "aether-is-colour"
    settings = json.loads((directory / "capture-settings.json").read_text(encoding="utf8"))
    if settings["cameras"]["firebolt-idle"] != settings["cameras"]["firebolt"]:
        raise ValueError("The idle and active spell cameras differ")
    presets = settings["preset_ids"]
    make_comparison(directory, "spell", [[
        (f"{preset.replace('-', ' ').title()} / {state}", f"{preset}/{view}.png")
        for preset in presets
    ] for view, state in (("firebolt-idle", "Rest"), ("firebolt", "Cast"))])
    make_comparison(directory, "landscape", [[
        (f"{preset.replace('-', ' ').title()} / {view.title()}", f"{preset}/{view}.png")
        for preset in presets
    ] for view in ("trail", "pond")])
    sys.exit(0)


if "--painted-world" in sys.argv:
    painted_world_plates(root.parent / "living-painted-world")
    sys.exit(0)

if "--palette" in sys.argv:
    directory = root / "palette"
    settings = json.loads((directory / "capture-settings.json").read_text(encoding="utf8"))
    palette_plates(directory, tuple(settings["framebuffer"]), {name: directory / name for name in settings["presets"]})
    sys.exit(0)

if "--asset-library" in sys.argv:
    directory = root.parent / "living-ink-environment" / "asset-previews"
    sources = sorted(directory.glob("*.png"))
    if len(sources) != 12:
        raise ValueError(f"Expected 12 individual previews, found {len(sources)}")
    columns, tile_width, tile_height = 3, 384, 248
    sheet = Image.new("RGB", (columns * tile_width, 4 * tile_height), "#e9e6dc")
    draw = ImageDraw.Draw(sheet)
    small = ImageFont.truetype(str(font_path), 19) if font_path.exists() else font
    for index, path in enumerate(sources):
        x, y = index % columns * tile_width, index // columns * tile_height
        with Image.open(path) as source:
            tile = source.convert("RGB").resize((tile_width, 216), resampling.LANCZOS)
        sheet.paste(tile, (x, y + 30))
        draw.text((x + 10, y + 4), path.stem.replace("-", " / ").replace("_", " "), font=small, fill="#272722")
    sheet.save(directory.parent / "asset-library-comparison.jpg", quality=93, subsampling=0)
    sys.exit(0)

if "--humanoid-pilot" in sys.argv:
    directory = root.parent / "humanoid-pilot"
    make_comparison(directory, "humanoid", [[(f"{view.title()} / {version.title()}", f"{view}-{version}.png")
                   for version in ("procedural", "skinned")] for view in ("full", "portrait", "stride", "cast")])
    sys.exit(0)

if "--living-ink-environment" in sys.argv:
    directory = root.parent / "living-ink-environment"
    for view, title in {
        "opening": "Stillwater opening",
        "oak-close": "Landmark oak close",
        "oak-medium": "Landmark oak at play distance",
        "pond-bank": "Pond bank",
        "shore-detail": "Root and wet bank",
        "east-shelf": "East shallows",
    }.items():
        for version in ("before", "after"):
            with Image.open(directory / version / f"{view}.png") as source:
                if source.size != (1280, 720):
                    raise ValueError(f"Unexpected framebuffer in {version}/{view}: {source.size}")
        make_comparison(directory, view,
                        [[(f"{title} / Bank checkpoint", f"before/{view}.png"),
                          (f"{title} / Environment candidate", f"after/{view}.png")]])
    sys.exit(0)

if "--art-refinement" in sys.argv:
    directory = root / "art-refinement"
    before = json.loads((directory / "before" / "capture-settings.json").read_text(encoding="utf8"))
    after = json.loads((directory / "after" / "capture-settings.json").read_text(encoding="utf8"))
    for key in ("seed", "fov", "framebuffer", "cameras", "firebolt"):
        if before[key] != after[key]:
            raise ValueError(f"Capture settings differ for {key}")
    palette_plates(directory, tuple(after["framebuffer"]), {
        "before-50%": directory / "before" / "before-50",
        "refined-50%": directory / "after" / "living-50",
        "refined-70%": directory / "after" / "living-70",
    })
    sys.exit(0)

if "--characters" in sys.argv:
    directory = root / "characters"
    for group, views in {
        "characters": {"weaver": "The Weaver", "keeper": "The pond keeper", "duskfang": "Duskfang"},
        "motion": {"windup": "Loaded shoulders", "lunge": "Committed lunge"},
        "magic": {"seal": "Firebolt formation", "ring": "Sustained Ember Crown"},
    }.items():
        sheet = Image.new("RGB", (1600, len(views) * 502), "#e9e6dc")
        draw = ImageDraw.Draw(sheet)
        for row, (view, title) in enumerate(views.items()):
            for col, phase in enumerate(("before", "after")):
                x, y = col * 800, row * 502
                with Image.open(directory / phase / (view + ".png")) as source:
                    if source.size != (1280, 720):
                        raise ValueError(f"Unexpected framebuffer for {phase}/{view}: {source.size}")
                    tile = source.convert("RGB").resize((800, 450), resampling.LANCZOS)
                sheet.paste(tile, (x, y + 52))
                draw.text((x + 18, y + 10), f"{title}  /  {phase.title()}", font=font, fill="#272722")
        sheet.save(directory / (group + "-comparison.jpg"), quality=92, subsampling=0)
    sys.exit(0)

metrics = {}
for key, title in labels.items():
    sheet = Image.new("RGB", (1920, 614), "#e9e6dc")
    draw = ImageDraw.Draw(sheet)
    metrics[key] = {}
    for i, phase in enumerate(["before", "after"]):
        source = Image.open(root / phase / (key + ".png")).convert("RGB")
        luma = source.convert("L")
        histogram = luma.histogram()
        total = sum(histogram)
        metrics[key][phase] = {
            "mean_luma_0_255": round(ImageStat.Stat(luma).mean[0], 2),
            "pixels_at_or_above_245_percent": round(100 * sum(histogram[245:]) / total, 3),
            "pixels_at_or_below_45_percent": round(100 * sum(histogram[:46]) / total, 3),
        }
        sheet.paste(source.resize((960, 540), resampling.LANCZOS), (i * 960, 74))
        draw.text((i * 960 + 22, 18), title + ("  /  Foundation" if i == 0 else "  /  Living Manga"), font=font, fill="#272722")
    sheet.save(root / (key + "-comparison.jpg"), quality=92, subsampling=0)
(root / "tone-measurements.json").write_text(json.dumps(metrics, indent=2) + "\n", encoding="utf8")

