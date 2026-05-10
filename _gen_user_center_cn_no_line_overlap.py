from pathlib import Path

svg_path = Path(r'c:\Users\zhang\Desktop\毕设\user实体属性图_中心版.svg')
png_path = Path(r'c:\Users\zhang\Desktop\毕设\user实体属性图_中心版.png')

W, H = 1800, 1300
cx, cy = 900, 650
center_w, center_h = 360, 170
center_x, center_y = cx - center_w/2, cy - center_h/2

node_w, node_h = 240, 96

# 固定布局：四向分布，避免线交叉
nodes = {
    '主键ID': (640, 130),
    '用户名': (920, 130),
    '邮箱': (1370, 420),
    '密码哈希': (1370, 640),
    '角色': (640, 1070),
    '是否启用': (920, 1070),
    '创建时间': (190, 640),
}

# 中心实体边缘端口（每条线独占端口）
ports = {
    '主键ID': (760, center_y),
    '用户名': (1040, center_y),
    '邮箱': (center_x + center_w, 560),
    '密码哈希': (center_x + center_w, 720),
    '角色': (760, center_y + center_h),
    '是否启用': (1040, center_y + center_h),
    '创建时间': (center_x, 650),
}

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

# 先画线（在底层）
for k, (nx, ny) in nodes.items():
    sx = nx + node_w/2
    sy = ny + node_h/2
    ex, ey = ports[k]

    # 正交折线（每条线独立，不共享通道）
    if k in ('主键ID', '用户名'):
        midy = ey - 36
        path = f'M {sx},{sy} L {sx},{midy} L {ex},{midy} L {ex},{ey}'
    elif k in ('角色', '是否启用'):
        midy = ey + 36
        path = f'M {sx},{sy} L {sx},{midy} L {ex},{midy} L {ex},{ey}'
    elif k in ('邮箱', '密码哈希'):
        midx = ex + 44
        path = f'M {sx},{sy} L {midx},{sy} L {midx},{ey} L {ex},{ey}'
    else:  # 创建时间
        midx = ex - 44
        path = f'M {sx},{sy} L {midx},{sy} L {midx},{ey} L {ex},{ey}'

    lines.append(f'  <path class="line" d="{path}"/>')

# 中心实体
lines.append(f'  <rect class="center" x="{center_x}" y="{center_y}" width="{center_w}" height="{center_h}" rx="16" ry="16"/>')
lines.append(f'  <text class="title" x="{cx}" y="{cy-10}" text-anchor="middle">用户表</text>')
lines.append(f'  <text x="{cx}" y="{cy+36}" text-anchor="middle">users</text>')

# 属性框
for k, (nx, ny) in nodes.items():
    lines.append(f'  <rect class="attrbox" x="{nx}" y="{ny}" width="{node_w}" height="{node_h}" rx="10" ry="10"/>')
    lines.append(f'  <text class="attr" x="{nx + node_w/2}" y="{ny + 60}" text-anchor="middle">{k}</text>')

lines.append('</svg>')
svg_path.write_text('\n'.join(lines), encoding='utf-8')
print(str(svg_path))
