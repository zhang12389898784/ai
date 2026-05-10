from pathlib import Path
import math

svg_path = Path(r'c:\Users\zhang\Desktop\毕设\用户实体属性图_图4-12.svg')
png_path = Path(r'c:\Users\zhang\Desktop\毕设\用户实体属性图_图4-12.png')

W, H = 2000, 1400
cx, cy = 1000, 700

# 中心实体矩形
rw, rh = 360, 170
rx, ry = cx - rw/2, cy - rh/2

# 属性椭圆（环形均匀分布，保证图图不重叠、线线不重叠）
attrs = [
    ('用户ID(主键)', 270),
    ('用户名', 330),
    ('密码', 25),
    ('头像', 95),
    ('创建时间', 165),
    ('状态', 215),
]

# 椭圆大小和半径
ow, oh = 290, 110
radius = 500


def rect_edge_towards(x, y, w, h, tx, ty):
    bx, by = x + w/2, y + h/2
    dx, dy = tx - bx, ty - by
    if abs(dx) * h > abs(dy) * w:
        if dx > 0:
            return x + w, by + dy * (w/2) / abs(dx)
        return x, by - dy * (w/2) / abs(dx)
    else:
        if dy > 0:
            return bx + dx * (h/2) / abs(dy), y + h
        return bx - dx * (h/2) / abs(dy), y


def ellipse_edge_towards(cx0, cy0, rx0, ry0, tx, ty):
    dx, dy = tx - cx0, ty - cy0
    if dx == 0 and dy == 0:
        return cx0, cy0
    t = 1.0 / ((dx*dx)/(rx0*rx0) + (dy*dy)/(ry0*ry0)) ** 0.5
    return cx0 + dx * t, cy0 + dy * t

nodes = []
for name, deg in attrs:
    r = math.radians(deg)
    ex = cx + radius * math.cos(r)
    ey = cy + radius * math.sin(r)
    nodes.append((name, ex, ey))

lines = []
lines.append(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">')
lines.append('  <defs>')
lines.append('    <style><![CDATA[')
lines.append('      text { font-family: "Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", Arial, sans-serif; fill: #111; }')
lines.append('      .entity { fill: #ffffff; stroke: #000000; stroke-width: 2.4; }')
lines.append('      .attr { fill: #ffffff; stroke: #000000; stroke-width: 2.2; }')
lines.append('      .line { stroke: #000000; stroke-width: 2.1; fill: none; }')
lines.append('      .entityText { font-size: 36px; font-weight: 700; }')
lines.append('      .attrText { font-size: 30px; }')
lines.append('      .caption { font-size: 32px; }')
lines.append('    ]]></style>')
lines.append('  </defs>')

# 标题（可删）
lines.append('  <text class="caption" x="1000" y="80" text-anchor="middle">图4-12 用户实体属性图</text>')

# 连线先画
for name, ex, ey in nodes:
    sx, sy = ellipse_edge_towards(ex, ey, ow/2, oh/2, cx, cy)
    tx, ty = rect_edge_towards(rx, ry, rw, rh, ex, ey)
    lines.append(f'  <line class="line" x1="{sx:.1f}" y1="{sy:.1f}" x2="{tx:.1f}" y2="{ty:.1f}"/>')

# 中心实体
lines.append(f'  <rect class="entity" x="{rx:.1f}" y="{ry:.1f}" width="{rw}" height="{rh}" rx="12" ry="12"/>')
lines.append(f'  <text class="entityText" x="{cx}" y="{cy+14}" text-anchor="middle">用户</text>')

# 属性椭圆
for name, ex, ey in nodes:
    lines.append(f'  <ellipse class="attr" cx="{ex:.1f}" cy="{ey:.1f}" rx="{ow/2}" ry="{oh/2}"/>')
    lines.append(f'  <text class="attrText" x="{ex:.1f}" y="{ey+12:.1f}" text-anchor="middle">{name}</text>')

lines.append('</svg>')
svg_path.write_text('\n'.join(lines), encoding='utf-8')
print(str(svg_path))
