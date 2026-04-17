const fs = require('fs');
const path = require('path');

const fixes = [
  { file: 'BookDetailPage.tsx', old: "书籍不存在</div>", new: "书籍不存在</div>" }, // if missing
  { file: 'BookDetailPage.tsx', old: "<div>加载�?..</div>", new: "<div>加载中...</div>" },
  { file: 'BookDetailPage.tsx', old: "<div>书籍不存�?/div>", new: "<div>书籍不存在</div>" },
  { file: 'ChapterEditPage.tsx', old: "<div>加载�?..</div>", new: "<div>加载中...</div>" },
  { file: 'ChapterEditPage.tsx', old: "<div>数据不存�?/div>", new: "<div>数据不存在</div>" },
  { file: 'ChapterEditPage.tsx', old: "okText=\"开�?", new: "okText=\"开始\"" },
  { file: 'DashboardPage.tsx', old: "管理和编辑您的文�?</Text>", new: "管理和编辑您的文档</Text>" },
  { file: 'DocumentEditPage.tsx', old: "暂时模�?", new: "暂时模拟" },
  { file: 'DocumentEditPage.tsx', old: "'新文�?}</Text>", new: "'新文档'}</Text>" },
  { file: 'DocumentEditPage.tsx', old: "提示�?</Text>", new: "提示词</Text>" },
  { file: 'DocumentEditPage.tsx', old: "生成新内�?</div>", new: "生成新内容</div>" },
  { file: 'DocumentEditPage.tsx', old: "继续写�?</div>", new: "继续写作</div>" },
  { file: 'LoginPage.tsx', old: "开始写作之�?}", new: "开始写作之旅'}" },
  { file: 'LoginPage.tsx', old: "请输入密�? }", new: "请输入密码' }" },
  { file: 'LoginPage.tsx', old: "请输入密�?", new: "请输入密码'" },
  { file: 'LoginPage.tsx', old: "请输入邮�? },", new: "请输入邮箱' }," },
  { file: 'LoginPage.tsx', old: "请输入邮�?", new: "请输入邮箱'" },
  { file: 'LoginPage.tsx', old: "'密码至少6个字�? }", new: "'密码至少6个字符' }" },
  { file: 'UserDetailPage.tsx', old: ">共 /Tag>", new: ">我</Tag>" },
  { file: 'UserDetailPage.tsx', old: ">分享的作�?/span>", new: ">分享的作品</span>" },
  { file: 'UserDetailPage.tsx', old: "共 {shares.length} 个作�?</Text>", new: "共 {shares.length} 个作品</Text>" },
];

const pagesDir = path.join(__dirname, 'src', 'pages');

for (const fix of fixes) {
  const filepath = path.join(pagesDir, fix.file);
  if (fs.existsSync(filepath)) {
    let content = fs.readFileSync(filepath, 'utf8');
    content = content.replace(fix.old, fix.new);
    fs.writeFileSync(filepath, content, 'utf8');
  }
}
