from __future__ import annotations

import math
from pathlib import Path
from xml.sax.saxutils import escape


ROOT = Path(r"c:\Users\zhang\Desktop\毕设")
RSVG = ROOT / "tools" / "rsvg" / "rsvg-convert.exe"

CANVAS_W = 1400
CANVAS_H = 1000
CX = CANVAS_W / 2
CY = CANVAS_H / 2
RECT_W = 240
RECT_H = 90
RING_RX = 520
RING_RY = 320


DIAGRAMS = [
    ("图4-12_用户实体属性图", "用户", ["用户id", "用户名", "邮箱", "密码哈希", "角色", "激活状态", "创建时间"]),
    ("图4-13_书籍实体属性图", "书籍", ["书籍id", "用户id", "书名", "书籍描述", "创建时间", "更新时间"]),
    ("图4-14_章节实体属性图", "章节", ["章节id", "书籍id", "用户id", "章节标题", "章节内容", "章节顺序", "创建时间", "更新时间"]),
    ("图4-15_文档实体属性图", "文档", ["文档id", "用户id", "文档标题", "文档内容", "标签列表", "删除标记", "删除时间", "创建时间", "更新时间"]),
    ("图4-16_会话实体属性图", "会话", ["会话id", "用户id", "会话标题", "置顶标记", "创建时间", "更新时间"]),
    ("图4-17_消息实体属性图", "消息", ["消息id", "用户id", "会话id", "消息角色", "消息内容", "时间戳"]),
    ("图4-18_分享实体属性图", "分享", ["分享id", "书籍id", "用户id", "分享描述", "点赞数", "审核状态", "创建时间"]),
    ("图4-19_点赞关系实体属性图", "点赞关系", ["点赞id", "分享id", "用户id", "创建时间"]),
    (
        "图4-20_AI配置实体属性图",
        "AI配置",
        ["配置id", "用户id", "配置名称", "配置描述", "AI模型", "温度参数", "最大输出长度", "Top P", "风格", "默认标识", "创建时间", "更新时间"],
    ),
    (
        "图4-21_用户设置实体属性图",
        "用户设置",
        ["设置id", "用户id", "语言风格", "输出格式", "自动续写开关", "自动续写长度", "创造力", "最大长度", "资料可见", "作品可见", "创建时间", "更新时间"],
    ),
]


def estimate_ellipse_rx(text: str) -> int:
    return max(92, 36 + len(text) * 19)


def estimate_ellipse_ry(text: str) -> int:
    return 54 if len(text) <= 4 else 60


def rect_edge_point(px: float, py: float) -> tuple[float, float]:
    dx = px - CX
    dy = py - CY
    half_w = RECT_W / 2
    half_h = RECT_H / 2
    if dx == 0 and dy == 0:
        return CX, CY
    sx = float("inf") if dx == 0 else half_w / abs(dx)
    sy = float("inf") if dy == 0 else half_h / abs(dy)
    s = min(sx, sy)
    return CX + dx * s, CY + dy * s


def ellipse_edge_point(ex: float, ey: float, rx: float, ry: float) -> tuple[float, float]:
    dx = CX - ex
    dy = CY - ey
    if dx == 0 and dy == 0:
        return ex, ey
    scale = 1.0 / math.sqrt((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry))
    return ex + dx * scale, ey + dy * scale


def attribute_positions(count: int) -> list[tuple[float, float]]:
    start_deg = -90
    step = 360 / count
    positions = []
    for i in range(count):
        angle = math.radians(start_deg + i * step)
        x = CX + RING_RX * math.cos(angle)
        y = CY + RING_RY * math.sin(angle)
        positions.append((x, y))
    return positions


def build_svg(title: str, entity: str, attrs: list[str]) -> str:
    positions = attribute_positions(len(attrs))
    lines: list[str] = []
    lines.append(f'<svg xmlns="http://www.w3.org/2000/svg" width="{CANVAS_W}" height="{CANVAS_H}" viewBox="0 0 {CANVAS_W} {CANVAS_H}">')
    lines.append("  <defs>")
    lines.append("    <style>")
    lines.append('      text { font-family: "Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif; }')
    lines.append("    </style>")
    lines.append("  </defs>")
    lines.append(f'  <rect x="0" y="0" width="{CANVAS_W}" height="{CANVAS_H}" fill="#ffffff"/>')

    for (ax, ay), attr in zip(positions, attrs):
        rx = estimate_ellipse_rx(attr)
        ry = estimate_ellipse_ry(attr)
        start_x, start_y = rect_edge_point(ax, ay)
        end_x, end_y = ellipse_edge_point(ax, ay, rx, ry)
        lines.append(
            f'  <line x1="{start_x:.2f}" y1="{start_y:.2f}" x2="{end_x:.2f}" y2="{end_y:.2f}" stroke="#111111" stroke-width="2"/>'
        )

    rect_x = CX - RECT_W / 2
    rect_y = CY - RECT_H / 2
    lines.append(
        f'  <rect x="{rect_x:.2f}" y="{rect_y:.2f}" width="{RECT_W}" height="{RECT_H}" fill="#ffffff" stroke="#111111" stroke-width="2"/>'
    )
    lines.append(
        f'  <text x="{CX:.2f}" y="{CY + 12:.2f}" text-anchor="middle" font-size="36" fill="#111111">{escape(entity)}</text>'
    )

    for (ax, ay), attr in zip(positions, attrs):
        rx = estimate_ellipse_rx(attr)
        ry = estimate_ellipse_ry(attr)
        lines.append(
            f'  <ellipse cx="{ax:.2f}" cy="{ay:.2f}" rx="{rx}" ry="{ry}" fill="#ffffff" stroke="#111111" stroke-width="2"/>'
        )
        lines.append(
            f'  <text x="{ax:.2f}" y="{ay + 12:.2f}" text-anchor="middle" font-size="24" fill="#111111">{escape(attr)}</text>'
        )

    lines.append("</svg>")
    return "\n".join(lines)


def main() -> None:
    for filename, entity, attrs in DIAGRAMS:
        svg_path = ROOT / f"{filename}.svg"
        png_path = ROOT / f"{filename}.png"
        svg_path.write_text(build_svg(filename, entity, attrs), encoding="utf-8")
        if RSVG.exists():
            import subprocess

            subprocess.run(
                [str(RSVG), "-w", "1800", str(svg_path), "-o", str(png_path)],
                check=True,
            )
        print(f"generated: {svg_path}")
        if png_path.exists():
            print(f"generated: {png_path}")


if __name__ == "__main__":
    main()
