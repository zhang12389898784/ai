const fs = require('fs');
const path = require('path');

const fixes = [
  { file: 'DocumentEditPage.tsx', old: "暂时模�?      setTimeout(() => {", new: "暂时模拟\n      setTimeout(() => {" },
  { file: 'DocumentEditPage.tsx', old: "提升创作效�?          </Paragraph>", new: "提升创作效率          </Paragraph>" },
  { file: 'DashboardPage.tsx', old: "提升创作效�?          </Paragraph>", new: "提升创作效率          </Paragraph>" },
  { file: 'LoginPage.tsx', old: "开始写作之�?}", new: "开始写作之旅'}" },
  { file: 'LoginPage.tsx', old: "请输入密�? }", new: "请输入密码' }" },
  { file: 'LoginPage.tsx', old: "请输入密�?", new: "请输入密码'" },
  { file: 'LoginPage.tsx', old: "请输入邮�? },", new: "请输入邮箱' }," },
  { file: 'LoginPage.tsx', old: "请输入邮�?", new: "请输入邮箱'" },
  { file: 'LoginPage.tsx', old: "'密码至少6个字�? }", new: "'密码至少6个字符' }" },
  { file: 'SettingsPage.tsx', old: "管理�? : '普通用�?", new: "管理员' : '普通用户'" },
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
