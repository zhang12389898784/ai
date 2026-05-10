from pathlib import Path
p = Path(r"c:\Users\zhang\Desktop\毕设\作品分享与点赞流程图_精简版.svg")
s = p.read_text(encoding='utf-8')
s = s.replace('width="2000px" height="1700px" viewBox="0 0 2000 1700"', 'width="2000px" height="2200px" viewBox="0 0 2000 2200"')
s = s.replace('<rect x="0" y="0" width="2000" height="1700" fill="#ffffff"/>', '<rect x="0" y="0" width="2000" height="2200" fill="#ffffff"/>')
p.write_text(s, encoding='utf-8')
print('fixed canvas to 2200')
