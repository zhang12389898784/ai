from pathlib import Path
p = Path(r"c:\Users\zhang\Desktop\毕设\AI章节生成润色续写流程图_精简版.svg")
s = p.read_text(encoding='utf-8')
s = s.replace('width="1800px" height="1500px" viewBox="0 0 1800 1500"', 'width="1800px" height="1700px" viewBox="0 0 1800 1700"')
s = s.replace('<rect x="0" y="0" width="1800" height="1500" fill="#ffffff"/>', '<rect x="0" y="0" width="1800" height="1700" fill="#ffffff"/>')
p.write_text(s, encoding='utf-8')
print('canvas expanded to 1700')
