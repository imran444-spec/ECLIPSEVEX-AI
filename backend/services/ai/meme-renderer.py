#!/usr/bin/env python3
"""Render exact meme captions onto an image using Pillow."""

import argparse
import json
import os
import sys
import textwrap
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps

FONT_CANDIDATES = [
    "/data/data/com.termux/files/usr/share/fonts/TTF/DejaVuSans-Bold.ttf",
    "/system/fonts/Roboto-Bold.ttf",
    "/system/fonts/NotoSans-Bold.ttf",
]

def load_font(size):
    for candidate in FONT_CANDIDATES:
        if os.path.isfile(candidate):
            try:
                return ImageFont.truetype(candidate, size)
            except OSError:
                continue
    return ImageFont.load_default()

def wrap_text(draw, text, font, max_width, stroke_width):
    words = str(text).split()
    if not words:
        return []

    lines = []
    current = ""

    for word in words:
        candidate = f"{current} {word}".strip()
        box = draw.textbbox(
            (0, 0), candidate, font=font, stroke_width=stroke_width
        )

        if box[2] - box[0] <= max_width or not current:
            current = candidate
        else:
            lines.append(current)
            current = word

    if current:
        lines.append(current)

    return lines

def render(input_path, output_path, top_text="", bottom_text=""):
    with Image.open(input_path) as source:
        image = ImageOps.exif_transpose(source).convert("RGB")

    width, height = image.size
    draw = ImageDraw.Draw(image)

    margin = max(16, int(min(width, height) * 0.045))
    max_width = width - 2 * margin
    stroke_width = max(1, int(min(width, height) * 0.004))
    max_font_size = max(12, int(min(width, height) * 0.105))
    min_font_size = max(10, int(min(width, height) * 0.025))
    line_gap = max(3, int(max_font_size * 0.12))

    def draw_caption(text, position):
        text = str(text or "").strip()
        if not text:
            return

        chosen = None
        chosen_lines = None

        for size in range(max_font_size, min_font_size - 1, -1):
            font = load_font(size)
            lines = wrap_text(draw, text, font, max_width, stroke_width)
            spacing = max(2, int(size * 0.12))

            boxes = [
                draw.textbbox(
                    (0, 0), line, font=font, stroke_width=stroke_width
                )
                for line in lines
            ]

            block_height = sum(box[3] - box[1] for box in boxes)
            block_height += spacing * max(0, len(lines) - 1)

            if block_height <= height * 0.34:
                chosen = (font, spacing, boxes, block_height)
                chosen_lines = lines
                break

        if chosen is None:
            raise ValueError("Caption is too long to fit safely on the image")

        font, spacing, boxes, block_height = chosen

        y = margin if position == "top" else height - margin - block_height

        for line, box in zip(chosen_lines, boxes):
            line_width = box[2] - box[0]
            x = (width - line_width) // 2

            draw.text(
                (x - box[0], y - box[1]),
                line,
                font=font,
                fill="white",
                stroke_width=stroke_width,
                stroke_fill="black",
            )

            y += (box[3] - box[1]) + spacing

    draw_caption(top_text, "top")
    draw_caption(bottom_text, "bottom")

    output_path = Path(output_path)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    image.save(output_path, format="PNG", optimize=True)

    with Image.open(output_path) as check:
        check.verify()

    return {
        "success": True,
        "width": width,
        "height": height,
        "format": "PNG",
        "output": str(output_path),
    }

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--top", default="")
    parser.add_argument("--bottom", default="")
    args = parser.parse_args()

    try:
        result = render(
            args.input,
            args.output,
            top_text=args.top,
            bottom_text=args.bottom,
        )
        print(json.dumps(result))
    except Exception as exc:
        print(json.dumps({
            "success": False,
            "error": str(exc),
        }))
        sys.exit(1)

if __name__ == "__main__":
    main()
