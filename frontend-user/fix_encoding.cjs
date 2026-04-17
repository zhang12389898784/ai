const fs = require('fs');
const path = require('path');

const replacements = {
  'BookDetailPage.tsx': [
    { old: "请输入章节标�?", new: "请输入章节标题'" },
    { old: "加载�?..", new: "加载中..." },
    { old: "书籍不存�?</div>", new: "书籍不存在</div>" },
    { old: "创建�?", new: "创建于 " },
    { old: "请输入分享描�?", new: "请输入分享描述'" },
  ],
  'ChapterEditPage.tsx': [
    { old: "加载�?..", new: "加载中..." },
    { old: "数据不存�?</div>", new: "数据不存在</div>" },
    { old: "标题�?</Text>", new: "标题：</Text>" },
    { old: "创建时间�?</Text>", new: "创建时间：</Text>" },
    { old: 'okText="开�?', new: 'okText="开始"' },
    { old: "使其更优�?}", new: "使其更优美'}" },
    { old: "当前章节内�?}", new: "当前章节内容'}" },
  ],
  'DashboardPage.tsx': [
    { old: "'新文�?,", new: "'新文档'," },
    { old: "提升创作效�?", new: "提升创作效率" },
    { old: "管理�? : '用户'", new: "管理员' : '用户'" },
    { old: "管理和编辑您的文�?</Text>", new: "管理和编辑您的文档</Text>" },
  ],
  'DocumentEditPage.tsx': [
    { old: "暂时模�?", new: "暂时模拟" },
    { old: "提升创作效�?", new: "提升创作效率" },
    { old: "管理�? : '用户'", new: "管理员' : '用户'" },
    { old: "'新文�?}</Text>", new: "'新文档'}</Text>" },
    { old: "请输入文档标�?", new: "请输入文档标题'" },
    { old: "提示�?</Text>", new: "提示词</Text>" },
    { old: "生成新内�?</div>", new: "生成新内容</div>" },
    { old: "继续写�?</div>", new: "继续写作</div>" },
  ],
  'LoginPage.tsx': [
    { old: "开始写作之�?}", new: "开始写作之旅'}" },
    { old: "请输入密�? }", new: "请输入密码' }" },
    { old: "请输入密�?", new: "请输入密码'" },
    { old: "请输入邮�? },", new: "请输入邮箱' }," },
    { old: "请输入邮�?", new: "请输入邮箱'" },
    { old: "'密码至少6个字�? }", new: "'密码至少6个字符' }" },
  ],
  'UserDetailPage.tsx': [
    { old: '"用户不存�? />', new: '"用户不存在" />' },
    { old: ">�?</Tag>", new: ">我</Tag>" },
    { old: ">分享的作�?</span>", new: ">分享的作品</span>" },
    { old: ">�?", new: ">共 " },
    { old: " 个作�?</Text>", new: " 个作品</Text>" },
    { old: '"暂无分享的作�?', new: '"暂无分享的作品"' },
  ],
  'WritingPage.tsx': [
    { old: "'请输入书�?);", new: "'请输入书名');" },
    { old: "加载�?..", new: "加载中..." },
    { old: 'placeholder="请输入书�?', new: 'placeholder="请输入书名"' },
    { old: 'placeholder="请输入书籍描�?', new: 'placeholder="请输入书籍描述"' },
  ]
};

const pagesDir = path.join(__dirname, 'src', 'pages');

for (const [filename, changes] of Object.entries(replacements)) {
  const filepath = path.join(pagesDir, filename);
  if (fs.existsSync(filepath)) {
    let content = fs.readFileSync(filepath, 'utf8');
    for (const change of changes) {
      content = content.split(change.old).join(change.new);
    }
    fs.writeFileSync(filepath, content, 'utf8');
    console.log(`Fixed ${filename}`);
  }
}
