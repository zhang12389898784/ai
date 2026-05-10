from pathlib import Path

svg_path = Path(r'c:\Users\zhang\Desktop\毕设\user实体属性图.svg')
png_path = Path(r'c:\Users\zhang\Desktop\毕设\user实体属性图.png')

W, H = 1400, 980
x, y, w, h = 300, 120, 800, 720

attrs = [
    ('_id', 'ObjectId', 'PK'),
    ('username', 'String(3-50)', 'UQ'),
    ('email', 'Email', 'UQ'),
    ('password_hash', 'String', ''),
    ('role', 'Enum(user|admin)', ''),
    ('is_active', 'Boolean', ''),
    ('created_at', 'DateTime', ''),
]

lines = []
lines.append(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">')
lines.append('  <defs>')
lines.append('    <style><![CDATA[')
lines.append('      text { font-family: Helvetica, Arial, sans-serif; fill: #111; font-size: 26px; }')
lines.append('      .shape { fill: #ffffff; stroke: #000000; stroke-width: 2; }')
lines.append('      .head { fill: #f3f3f3; stroke: #000000; stroke-width: 2; }')
lines.append('      .title { font-size: 34px; font-weight: 700; }')
lines.append('      .attr { font-size: 24px; }')
lines.append('      .hint { font-size: 22px; }')
lines.append('    ]]></style>')
lines.append('  </defs>')

lines.append(f'  <rect class="shape" x="{x}" y="{y}" width="{w}" height="{h}" rx="14" ry="14"/>')
lines.append(f'  <rect class="head" x="{x}" y="{y}" width="{w}" height="88" rx="14" ry="14"/>')
lines.append(f'  <text class="title" x="{x + w/2}" y="{y + 56}" text-anchor="middle">users</text>')

row_y = y + 140
for name, typ, tag in attrs:
    label = f'{name}: {typ}'
    lines.append(f'  <text class="attr" x="{x + 28}" y="{row_y}">{label}</text>')
    if tag:
        lines.append(f'  <text class="hint" x="{x + w - 28}" y="{row_y}" text-anchor="end">{tag}</text>')
    lines.append(f'  <line x1="{x + 20}" y1="{row_y + 18}" x2="{x + w - 20}" y2="{row_y + 18}" stroke="#d7d7d7" stroke-width="1"/>')
    row_y += 78

lines.append('</svg>')
svg_path.write_text('\n'.join(lines), encoding='utf-8')
print(str(svg_path))
