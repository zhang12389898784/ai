const fs = require('fs');
const path = require('path');

const fixes = [
  { old: 'placeholder="请输入密码\'', new: 'placeholder="请输入密码"' },
  { old: 'placeholder="请输入邮箱\'', new: 'placeholder="请输入邮箱"' },
  { old: 'placeholder="请输入章节标题\'', new: 'placeholder="请输入章节标题"' },
  { old: 'placeholder="请输入文档标题\'', new: 'placeholder="请输入文档标题"' },
  { old: 'placeholder="请输入书名\'', new: 'placeholder="请输入书名"' },
  { old: 'placeholder="请输入书籍描述\'', new: 'placeholder="请输入书籍描述"' },
  { old: 'placeholder="请输入分享描述\'', new: 'placeholder="请输入分享描述"' },
  { old: "message.warning('请输入章节标题'", new: "message.warning('请输入章节标题');" },
  { old: "message.warning('请输入书名'", new: "message.warning('请输入书名');" },
  { old: "message.warning('请输入书名')", new: "message.warning('请输入书名');" },
];

const pagesDir = path.join(__dirname, 'src', 'pages');
const files = fs.readdirSync(pagesDir).filter(f => f.endsWith('.tsx'));

for (const file of files) {
  const filepath = path.join(pagesDir, file);
  let content = fs.readFileSync(filepath, 'utf8');
  let changed = false;
  for (const fix of fixes) {
    if (content.includes(fix.old)) {
      content = content.split(fix.old).join(fix.new);
      changed = true;
    }
  }
  
  // also fix some common mismatched tags or braces
  if (file === 'UserDetailPage.tsx') {
    content = content.replace("<Tag color=\"blue\" style={{ marginLeft: 8 }}>我/Tag>", "<Tag color=\"blue\" style={{ marginLeft: 8 }}>我</Tag>");
  }
  if (file === 'DashboardPage.tsx') {
    content = content.replace("管理员' : '用户'", "'管理员' : '用户'");
  }
  if (file === 'DocumentEditPage.tsx') {
    content = content.replace("管理员' : '用户'", "'管理员' : '用户'");
  }
  if (file === 'SettingsPage.tsx') {
    content = content.replace("管理员' : '普通用户'", "'管理员' : '普通用户'");
  }
  if (file === 'LoginPage.tsx') {
    content = content.replace("{activeTab === 'login' ? '欢迎回来，请登录您的账号' : '创建新账户开始写作之旅'}", "{activeTab === 'login' ? '欢迎回来，请登录您的账号' : '创建新账户开始写作之旅'}");
  }
  if (changed || ['UserDetailPage.tsx', 'DashboardPage.tsx', 'DocumentEditPage.tsx', 'SettingsPage.tsx'].includes(file)) {
    fs.writeFileSync(filepath, content, 'utf8');
  }
}
console.log("Fixes applied.");
