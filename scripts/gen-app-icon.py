#!/usr/bin/env python3
"""Generate the IMuslim Browser app icon set: emerald rounded square with a
white crescent - clean geometry, no text, no emoji (UI standard Section 2)."""
from PIL import Image, ImageDraw

BASE = 1024
EMERALD = (14, 122, 95, 255)      # #0E7A5F accent
DARK = (10, 90, 71, 255)          # deeper inner tone
WHITE = (245, 250, 248, 255)

OUT = "src-tauri/icons"

def rounded_canvas(size: int) -> Image.Image:
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    radius = int(size * 0.22)
    draw.rounded_rectangle([0, 0, size - 1, size - 1], radius=radius, fill=EMERALD)
    return img

def draw_crescent(img: Image.Image) -> None:
    size = img.size[0]
    draw = ImageDraw.Draw(img)
    cx, cy = size * 0.52, size * 0.5
    outer = size * 0.30
    # crescent = white circle minus an offset emerald circle
    draw.ellipse([cx - outer, cy - outer, cx + outer, cy + outer], fill=WHITE)
    inner = size * 0.27
    off = size * 0.10
    draw.ellipse([cx - inner + off, cy - inner, cx + inner + off, cy + inner], fill=EMERALD)
    # a small companion star-dot inside the crescent mouth
    dot = size * 0.055
    sx, sy = cx - size * 0.10, cy - size * 0.02
    draw.ellipse([sx - dot, sy - dot, sx + dot, sy + dot], fill=WHITE)

base = rounded_canvas(BASE)
draw_crescent(base)

import os
os.makedirs(OUT, exist_ok=True)
base.save(f"{OUT}/app-icon.png")

for px in (32, 128, 256):
    resized = base.resize((px, px), Image.LANCZOS)
    resized.save(f"{OUT}/{px}x{px}.png" if px != 256 else f"{OUT}/128x128@2x.png")

# Windows ICO (multi-resolution)
ico_sizes = [(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)]
base.resize((256, 256), Image.LANCZOS).save(f"{OUT}/icon.ico", sizes=ico_sizes)

# macOS ICNS
base.resize((512, 512), Image.LANCZOS).save(f"{OUT}/icon.icns")

print("icons written:", sorted(os.listdir(OUT)))
