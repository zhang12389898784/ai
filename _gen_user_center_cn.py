from pathlib import Path
import math

svg_path = Path(r'c:\Users\zhang\Desktop\毕设\user实体属性图_中心版.svg')
png_path = Path(r'c:\Users\zhang\Desktop\毕设\user实体属性图_中心版.png')

W, H = 1800, 1300
cx, cy = 900, 650
center_w, center_h = 360, 150

attrs = [
    '主键ID',
    '用户名',
    '邮箱',
    '密码哈希',
    '角色',
    '是否启用',
    '创建时间'
]

# 手动角度，避开重叠
angles = [270, 320, 20, 75, 130, 190, 235]
radius = 430
node_w, node_h = 230, 92


def edge_point_to_center(box_x, box_y, box_w, box_h, tx, ty):
    bx = box_x + box_w / 2
    by = box_y + box_h / 2
    dx = tx - bx
    dy = ty - by
    if abs(dx) * box_h > abs(dy) * box_w:
        if dx > 0:
            x = box_x + box_w
            y = by + dy * (box_w / 2) / abs(dx)
        else:
            x = box_x
            y = by - dy * (box_w / 2) / abs(dx)
    else:
        if dy > 0:
            y = box_y + box_h
            x = bx + dx * (box_h / 2) / abs(dy)
        else:
            y = box_y
            x = bx - dx * (box_h / 2) / abs(dy)
    return x, y

lines = []
lines.append(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">')
lines.append('  <defs>')
lines.append('    <style><![CDATA[')
lines.append('      text { font-family: "Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", Arial, sans-serif; fill: #111; font-size: 26px; }')
lines.append('      .title { font-size: 34px; font-weight: 700; }')
lines.append('      .center { fill: #ffffff; stroke: #000000; stroke-width: 2.2; }')
lines.append('      .attrbox { fill: #ffffff; stroke: #000000; stroke-width: 2; rx: 10; ry: 10; }')
lines.append('      .line { fill: none; stroke: #000000; stroke-width: 2; }')
lines.append('      .attr { font-size: 24px; }')
lines.append('    ]]></style>')
lines.append('  </defs>')

# 中心实体
center_x = cx - center_w / 2
center_y = cy - center_h / 2
lines.append(f'  <rect class="center" x="{center_x}" y="{center_y}" width="{center_w}" height="{center_h}" rx="16" ry="16"/>')
lines.append(f'  <text class="title" x="{cx}" y="{cy-8}" text-anchor="middle">用户表</text>')
lines.append(f'  <text x="{cx}" y="{cy+34}" text-anchor="middle">users</text>')

for name, ang in zip(attrs, angles):
    rad = math.radians(ang)
    nx = cx + radius * math.cos(rad) - node_w / 2
    ny = cy + radius * math.sin(rad) - node_h / 2

    # 连线：属性节点边缘 -> 中心节点边缘
    sx, sy = edge_point_to_center(nx, ny, node_w, node_h, cx, cy)
    ex, ey = edge_point_to_center(center_x, center_y, center_w, center_h, nx + node_w/2, ny + node_h/2)

    lines.append(f'  <line class="line" x1="{sx:.1f}" y1="{sy:.1f}" x2="{ex:.1f}" y2="{ey:.1f}"/>')
    lines.append(f'  <rect class="attrbox" x="{nx:.1f}" y="{ny:.1f}" width="{node_w}" height="{node_h}"/>')
    lines.append(f'  <text class="attr" x="{nx + node_w/2:.1f}" y="{ny + 58:.1f}" text-anchor="middle">{name}</text>')

lines.append('</svg>')
svg_path.write_text('\n'.join(lines), encoding='utf-8')
print(str(svg_path))
