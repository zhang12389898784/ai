from pathlib import Path

src = Path(r"c:\Users\zhang\Desktop\毕设\书籍创建与章节编辑_超精简_22px演示版.svg")
dst = Path(r"c:\Users\zhang\Desktop\毕设\书籍创建与章节编辑_超精简_26px演示版.svg")
text = src.read_text(encoding='utf-8')
text = text.replace('font-size: 22px;', 'font-size: 26px;')
text = text.replace('.lbl { font-size: 20px; }', '.lbl { font-size: 24px; }')
dst.write_text(text, encoding='utf-8')
print(f'Wrote: {dst}')
