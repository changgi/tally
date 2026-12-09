#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Tally 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (241, 240, 232)
CARD = (252, 251, 246)
INK = (21, 27, 24)
INK2 = (33, 42, 37)
MUT = (67, 80, 74)
FAINT = (82, 95, 89)
RULE = (200, 205, 194)
GREEN = (35, 74, 56)
GREEN_2 = (51, 99, 76)
RUST = (143, 59, 31)
OK = (44, 92, 69)
AMBER = (117, 86, 15)
TRACK = (223, 227, 216)
CREAM = (240, 245, 238)
GRID = (231, 231, 222)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Tally">\n'
    '<rect width="64" height="64" rx="13" fill="#234a38"/>\n'
    '<rect x="13" y="12" width="38" height="40" rx="4" fill="#f0f5ee"/>\n'
    '<path d="M19 22h26M19 30h18M19 38h11" stroke="#234a38" stroke-width="3" stroke-linecap="round"/>\n'
    '<path d="M33 34v12M38 34v12M43 34v12M48 34v12" stroke="#8f3b1f" stroke-width="2.6" stroke-linecap="round"/>\n'
    '<path d="M31 46l19-13" stroke="#8f3b1f" stroke-width="2.6" stroke-linecap="round"/>\n'
    '</svg>\n'
)


def sheet(d, s, cx, cy, paper, ink, mark):
    """대장 한 장 — s 배율, (cx, cy) 중심."""
    w, h = 34 * s, 30 * s
    d.rounded_rectangle([cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], radius=max(1, int(4 * s)), fill=paper)
    for i, ln in enumerate((18, 13, 8)):
        y = cy - 8 * s + i * 6.5 * s
        d.line([cx - 12 * s, y, cx - 12 * s + ln * s, y], fill=ink, width=max(1, int(2.4 * s)))
    for i in range(4):
        x = cx + 1 * s + i * 3.6 * s
        d.line([x, cy + 2 * s, x, cy + 11 * s], fill=mark, width=max(1, int(2.0 * s)))
    d.line([cx - 0.5 * s, cy + 11.5 * s, cx + 16 * s, cy - 2 * s], fill=mark, width=max(1, int(2.0 * s)))


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=GREEN)
        sheet(d, s * 0.92, 31 * s, 31 * s, CREAM, GREEN, RUST)
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=GRID, width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=GRID, width=1)
    d.rectangle([0, 0, W, 10], fill=GREEN)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=GREEN)
    sheet(d, 1.32, 91, 81, CREAM, GREEN, RUST)
    d.text((136, 50), "Tally", font=serif_b(40), fill=INK)
    d.text((138, 106), "생산현황 통보 판정 · production ledger", font=sans(17), fill=MUT)

    d.text((64, 172), "한 해의 기록,", font=serif_b(52), fill=INK)
    d.text((64, 238), "통보할 수 있는 대장인가", font=serif_b(52), fill=INK)
    d.text((64, 334), "생산연도·등록일·건수·유형·보존기간·정리를", font=sans(21), fill=INK2)
    d.text((64, 370), "여덟 신호로 철마다 짚습니다.", font=sans(21), fill=INK2)

    d.rounded_rectangle([742, 122, 1146, 520], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 146), "표본 · 한빛구청 2026년 생산현황", font=sans_b(17), fill=INK)
    d.rounded_rectangle([770, 182, 846, 260], radius=12, fill=(245, 228, 218), outline=RUST, width=2)
    d.text((797, 198), "B", font=serif_b(40), fill=RUST)
    d.text((866, 190), "80.7", font=serif_b(50), fill=GREEN)
    d.text((1006, 218), "/ 100", font=mono(21), fill=FAINT)

    bars = [("식별·담당", 0.67), ("생산연도", 0.86), ("유형·매체", 0.87), ("등록 시한", 0.67),
            ("건수·중복", 0.80), ("보존기간", 0.93), ("비밀·공개", 0.87), ("정리·철", 0.80)]
    y = 292
    for name, ratio in bars:
        d.text((770, y - 2), name, font=sans(12), fill=MUT)
        L, R = 856, 1112
        d.rounded_rectangle([L, y, R, y + 8], radius=4, fill=TRACK)
        col = RUST if ratio < 0.7 else (GREEN if ratio >= 0.9 else (96, 112, 100))
        d.rounded_rectangle([L, y, L + int((R - L) * ratio), y + 8], radius=4, fill=col)
        y += 23
    d.text((770, 482), "철 15 · 269건 · 지적 14 · 전송 0", font=sans(15), fill=MUT)
    d.text((64, 540), "changgi.github.io/tally · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
