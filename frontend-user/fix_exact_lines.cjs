const fs = require('fs');
const path = require('path');

const fixes = [
  { file: 'BookDetailPage.tsx', line: 140, new: "    return <div>书籍不存在</div>;" },
  { file: 'ChapterEditPage.tsx', line: 120, new: "    return <div>数据不存在</div>;" },
  { file: 'ChapterEditPage.tsx', line: 215, new: "            <Text strong style={{ fontSize: 13 }}>标题：</Text>" },
  { file: 'ChapterEditPage.tsx', line: 217, new: "            <Text strong style={{ fontSize: 13 }}>创建时间：</Text>" },
  { file: 'DashboardPage.tsx', line: 154, new: "                <Text type=\"secondary\">管理和编辑您的文档</Text>" },
  { file: 'DocumentEditPage.tsx', line: 246, new: "                  <Text strong style={{ display: 'block', marginBottom: 8, color: '#333' }}>提示词</Text>" },
  { file: 'DocumentEditPage.tsx', line: 272, new: "                    <div><Text strong>生成文本</Text>：根据提示词生成新内容</div>" },
  { file: 'DocumentEditPage.tsx', line: 273, new: "                    <div><Text strong>续写内容</Text>：在现有内容基础上继续写作</div>" },
  { file: 'UserDetailPage.tsx', line: 158, new: "                <span>分享的作品</span>" },
  { file: 'UserDetailPage.tsx', line: 162, new: "              <Text type=\"secondary\">共 {shares.length} 个作品</Text>" },
];

const pagesDir = path.join(__dirname, 'src', 'pages');

for (const fix of fixes) {
  const filepath = path.join(pagesDir, fix.file);
  if (fs.existsSync(filepath)) {
    const lines = fs.readFileSync(filepath, 'utf8').split('\n');
    lines[fix.line - 1] = fix.new;
    fs.writeFileSync(filepath, lines.join('\n'), 'utf8');
  }
}
