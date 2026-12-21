"""Run with Python and Pillow. In demo/font, unpack the two TTFs from
npm pack @expo-google-fonts/jetbrains-mono@0.4.1 (keep package/ paths).
The optional demo-run directory at repository root checks the original capture.
"""
import os
import re
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageSequence

demo = Path(__file__).resolve().parents[1]
capture = demo.parents[2] / "demo-run"
prompt = "/pitcrew start"
steps = [
    "git fetch --prune",
    "Get-Content MEMORY.md",
    "Get-Content PLAN.md",
    "git worktree list",
]
report = """The notes CLI now skips blank titles.

dev is clean, one commit ahead of origin/dev and none behind.
The search worktree is still here. I left both checkouts alone.
I skipped GitHub issues and PRs because origin is local.

Your call: should search be case-sensitive?

Next, push the fix and add a test for missing titles.
Then check whether we still need the search worktree."""
if capture.exists():
    assert report == (capture / "report.md").read_text(encoding="utf-8").rstrip()
    log = (capture / "commands.txt").read_text(encoding="utf-8")
    for step in steps:
        log = log.split("$ " + step, 1)[1]

title = "notes  /  dev"
visible = "\n".join([title, prompt, *steps, report])
for key in ("USERNAME", "USER", "COMPUTERNAME", "USERPROFILE", "HOME", "GITHUB_ACTOR",
            "GIT_AUTHOR_NAME", "GIT_AUTHOR_EMAIL", "EMAIL"):
    value = os.getenv(key)
    if value and value.casefold() in visible.casefold():
        raise ValueError(f"Private value from {key}")
assert not re.search(r"@|[A-Za-z]:[\\/]|/(home|Users|tmp)/", visible)

fonts = demo / "font/package"
regular = ImageFont.truetype(str(fonts / "400Regular/JetBrainsMono_400Regular.ttf"), 22)
bold = ImageFont.truetype(str(fonts / "600SemiBold/JetBrainsMono_600SemiBold.ttf"), 22)
small = regular.font_variant(size=18)
canvas = Image.new("RGB", (960, 560), "#111111")
draw = ImageDraw.Draw(canvas)
frames, delays = [], []


def line(x, y, text, font=regular, color="#f5f5f5"):
    left, top, right, bottom = draw.textbbox((x, y), text, font=font, anchor="lm")
    assert 0 <= left <= right <= 940 and 0 <= top <= bottom <= 540
    draw.text((x, y), text, font=font, fill=color, anchor="lm")


def snapshot(ms):
    frames.append(canvas.copy())
    delays.append(ms)


for x in (36, 56, 76):
    draw.ellipse((x-5, 21, x+5, 31), fill="#717171")
line(410, 26, title, small, "#cecece")
draw.line((0, 52, 960, 52), "#343434")
line(37, 93, "❯", bold, "#f25600")
for n in range(len(prompt) + 1):
    draw.rectangle((68, 72, 340, 112), fill="#111111")
    line(70, 93, prompt[:n], bold)
    x = 72 + round(bold.getlength(prompt[:n]))
    if n < len(prompt):
        draw.rectangle((x, 82, x+2, 105), fill="#eeeeee")
    snapshot(450 if n in (0, len(prompt)) else 90)

for i, step in enumerate(steps):
    y = 135 + i * 27
    draw.line([(39, y), (43, y+4), (51, y-5)], "#cccccc", 2)
    line(70, y, step, small, "#bdbdbd")
    snapshot(650)
draw.line((38, 248, 922, 248), "#393939")
y = 286
for i, row in enumerate(report.splitlines()):
    if row:
        line(38, y, row, bold if i in (0, 6) else regular)
        snapshot(950)
    y += 31 if row else 14
delays[-1] = 10000

gif = demo / "start.gif"
frames[0].save(gif, save_all=True, append_images=frames[1:], duration=delays, loop=0)
with Image.open(gif) as animation:
    assert animation.info["loop"] == 0 and gif.stat().st_size < 3_000_000
    assert 12000 <= sum(f.info["duration"] for f in ImageSequence.Iterator(animation)) <= 25000
    poster = animation.convert("RGB")
    poster.info.clear()
    poster.save(demo / "start-poster.png")
