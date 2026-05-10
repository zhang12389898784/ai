from pathlib import Path

svg = Path(r"c:\Users\zhang\Desktop\毕设\登录注册流程图_图4-2.svg")
text = svg.read_text(encoding='utf-8')
text = text.replace('font-size: 18px;', 'font-size: 26px;')
text = text.replace('.lbl { font-size: 16px; }', '.lbl { font-size: 22px; }')
text = text.replace('.title { font-size: 24px; font-weight: bold; }', '.title { font-size: 34px; font-weight: bold; }')
svg.write_text(text, encoding='utf-8')
print('updated 26px')
