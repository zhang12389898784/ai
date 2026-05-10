from pathlib import Path
import math

svg_path = Path(r'c:\Users\zhang\Desktop\毕设\user实体属性图_中心版.svg')

W, H = 1800, 1300
cx, cy = 900, 650
center_w, center_h = 360, 170
center_x, center_y = cx - center_w/2, cy - center_h/2

node_w, node_h = 240, 96
radius = 470

attrs = [
    ('主键ID', 270),
    ('用户名', 322),
    ('邮箱', 18),
    ('密码哈希', 80),
    ('角色', 140),
    ('是否启用', 205),
    ('创建时间', 245),
]

def rect_edge_towards(box_x, box_y, box_w, box_h, tx, ty):
    bx, by = box_x + box_w/2, box_y + box_h/2
    dx, dy = tx - bx, ty - by
    if abs(dx) * box_h > abs(dy) * box_w:
        if dx > 0:
            return box_x + box_w, by + dy * (box_w/2) / abs(dx)
        return box_x, by - dy * (box_w/2) / abs(dx)
    else:
        if dy > 0:
            return bx + dx * (box_h/2) / abs(dy), box_y + box_h
        return bx - dx * (box_h/2) / abs(dy), box_y

lines = []
lines.append(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">')
lines.append('  <defs>')
lines.append('    <style><![CDATA[')
lines.append('      text { font-family: "Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", Arial, sans-serif; fill: #111; font-size: 26px; }')
lines.append('      .title { font-size: 34px; font-weight: 700; }')
lines.append('      .center { fill: #ffffff; stroke: #000000; stroke-width: 2.2; }')
lines.append('      .attrbox { fill: #ffffff; stroke: #000000; stroke-width: 2; }')
lines.append('      .line { fill: none; stroke: #000000; stroke-width: 2; }')
lines.append('      .attr { font-size: 24px; }')
lines.append('    ]]></style>')
lines.append('  </defs>')

node_positions = []
for name, deg in attrs:
    rad = math.radians(deg)
    nx = cx + radius * math.cos(rad) - node_w/2
    ny = cy + radius * math.sin(rad) - node_h/2
    node_positions.append((name, nx, ny))

# 先画直线
for name, nx, ny in node_positions:
    sx, sy = rect_edge_towards(nx, ny, node_w, node_h, cx, cy)
    ex, ey = rect_edge_towards(center_x, center_y, center_w, center_h, nx + node_w/2, ny + node_h/2)
    lines.append(f'  <line class="line" x1="{sx:.1f}" y1="{sy:.1f}" x2="{ex:.1f}" y2="{ey:.1f}"/>')

# 中心实体
lines.append(f'  <rect class="center" x="{center_x}" y="{center_y}" width="{center_w}" height="{center_h}" rx="16" ry="16"/>')
lines.append(f'  <text class="title" x="{cx}" y="{cy-10}" text-anchor="middle">用户表</text>')
lines.append(f'  <text x="{cx}" y="{cy+36}" text-anchor="middle">users</text>')

# 属性框
for name, nx, ny in node_positions:
    lines.append(f'  <rect class="attrbox" x="{nx:.1f}" y="{ny:.1f}" width="{node_w}" height="{node_h}" rx="10" ry="10"/>')
    lines.append(f'  <text class="attr" x="{nx + node_w/2:.1f}" y="{ny + 60:.1f}" text-anchor="middle">{name}</text>')

lines.append('</svg>')
svg_path.write_text('\n'.join(lines), encoding='utf-8')
print(str(svg_path))
