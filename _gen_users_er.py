from pathlib import Path

out_svg = Path(r'c:\Users\zhang\Desktop\毕设\users_er图.svg')
out_png = Path(r'c:\Users\zhang\Desktop\毕设\users_er图.png')

W, H = 2200, 1500

entities = {
    'users': (960, 80, 280, 200, [
        ('_id', 'PK'), ('username', 'UQ'), ('email', 'UQ'), ('password_hash', ''),
        ('role', ''), ('is_active', ''), ('created_at', '')
    ]),
    'books': (160, 420, 280, 180, [
        ('_id', 'PK'), ('user_id', 'FK'), ('title', ''), ('description', ''), ('created_at', ''), ('updated_at', '')
    ]),
    'documents': (500, 420, 320, 200, [
        ('_id', 'PK'), ('user_id', 'FK'), ('title', ''), ('content', ''), ('tags', ''), ('is_deleted', '')
    ]),
    'conversations': (900, 420, 320, 180, [
        ('_id', 'PK'), ('user_id', 'FK'), ('title', ''), ('is_pinned', ''), ('created_at', ''), ('updated_at', '')
    ]),
    'messages': (1300, 420, 320, 200, [
        ('_id', 'PK'), ('conversation_id', 'FK'), ('user_id', 'FK'), ('role', ''), ('content', ''), ('timestamp', '')
    ]),
    'ai_configs': (1700, 420, 320, 210, [
        ('_id', 'PK'), ('user_id', 'FK'), ('name', ''), ('ai_model', ''), ('temperature', ''), ('max_tokens', ''), ('is_default', '')
    ]),
    'user_settings': (160, 860, 320, 180, [
        ('_id', 'PK'), ('user_id', 'FK,UQ'), ('writing_style', ''), ('privacy', ''), ('created_at', ''), ('updated_at', '')
    ]),
    'prompt_templates': (560, 860, 360, 210, [
        ('_id', 'PK'), ('user_id', 'FK'), ('title', ''), ('category', ''), ('is_shared', ''), ('is_public', ''), ('updated_at', '')
    ]),
    'writing_templates': (1040, 860, 360, 210, [
        ('_id', 'PK'), ('user_id', 'FK'), ('title', ''), ('template_type', ''), ('is_system', ''), ('is_public', ''), ('updated_at', '')
    ]),
    'shares': (1500, 860, 320, 200, [
        ('_id', 'PK'), ('book_id', 'FK'), ('user_id', 'FK'), ('like_count', ''), ('status', ''), ('created_at', '')
    ]),
    'shares_likes': (1880, 860, 280, 170, [
        ('_id', 'PK'), ('share_id', 'FK'), ('user_id', 'FK'), ('created_at', '')
    ]),
    'chapters': (1880, 1220, 280, 190, [
        ('_id', 'PK'), ('book_id', 'FK'), ('user_id', 'FK'), ('title', ''), ('order', ''), ('updated_at', '')
    ])
}

relations = [
    ('users', 'books', '1', 'N'),
    ('users', 'documents', '1', 'N'),
    ('users', 'conversations', '1', 'N'),
    ('users', 'messages', '1', 'N'),
    ('users', 'ai_configs', '1', 'N'),
    ('users', 'user_settings', '1', '1'),
    ('users', 'prompt_templates', '1', 'N'),
    ('users', 'writing_templates', '1', 'N'),
    ('users', 'shares', '1', 'N'),
    ('users', 'shares_likes', '1', 'N'),
    ('books', 'chapters', '1', 'N'),
    ('books', 'shares', '1', 'N'),
    ('conversations', 'messages', '1', 'N'),
    ('shares', 'shares_likes', '1', 'N'),
]

def center(name):
    x, y, w, h, _ = entities[name]
    return x + w/2, y + h/2, x, y, w, h


def route(a, b):
    axc, ayc, ax, ay, aw, ah = center(a)
    bxc, byc, bx, by, bw, bh = center(b)

    if ay + ah <= by:
        x1, y1 = axc, ay + ah
        x2, y2 = bxc, by
    elif by + bh <= ay:
        x1, y1 = axc, ay
        x2, y2 = bxc, by + bh
    elif ax + aw <= bx:
        x1, y1 = ax + aw, ayc
        x2, y2 = bx, byc
    else:
        x1, y1 = ax, ayc
        x2, y2 = bx + bw, byc

    midx = (x1 + x2) / 2
    return (x1, y1, midx, y1, midx, y2, x2, y2)

lines = []
lines.append(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">')
lines.append('  <defs>')
lines.append('    <style><![CDATA[')
lines.append('      text { font-family: Helvetica, Arial, sans-serif; fill: #111; font-size: 24px; }')
lines.append('      .title { font-size: 28px; font-weight: 700; }')
lines.append('      .entity { fill: #fff; stroke: #111; stroke-width: 2; }')
lines.append('      .header { fill: #f2f2f2; stroke: #111; stroke-width: 2; }')
lines.append('      .attr { font-size: 20px; }')
lines.append('      .line { fill: none; stroke: #111; stroke-width: 2; }')
lines.append('      .card { font-size: 20px; font-weight: 700; }')
lines.append('      .rel { font-size: 18px; }')
lines.append('    ]]></style>')
lines.append('    <marker id="arrow" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">')
lines.append('      <polygon points="0 0, 10 3.5, 0 7" fill="#111"/>')
lines.append('    </marker>')
lines.append('  </defs>')

for name, (x, y, w, h, attrs) in entities.items():
    lines.append(f'  <rect class="entity" x="{x}" y="{y}" width="{w}" height="{h}" rx="10" ry="10"/>')
    lines.append(f'  <rect class="header" x="{x}" y="{y}" width="{w}" height="54" rx="10" ry="10"/>')
    lines.append(f'  <text class="title" x="{x + w/2}" y="{y + 36}" text-anchor="middle">{name}</text>')
    ay = y + 84
    for k, tag in attrs:
        label = f'{k} ({tag})' if tag else k
        lines.append(f'  <text class="attr" x="{x + 16}" y="{ay}">{label}</text>')
        ay += 28

for a, b, ca, cb in relations:
    x1, y1, xh1, yh1, xh2, yh2, x2, y2 = route(a, b)
    lines.append(f'  <path class="line" d="M {x1},{y1} L {xh1},{yh1} L {xh2},{yh2} L {x2},{y2}" marker-end="url(#arrow)"/>')
    lines.append(f'  <text class="card" x="{x1 + 8}" y="{y1 - 8}">{ca}</text>')
    lines.append(f'  <text class="card" x="{x2 + 8}" y="{y2 - 8}">{cb}</text>')

lines.append('</svg>')
out_svg.write_text('\n'.join(lines), encoding='utf-8')
print(str(out_svg))
