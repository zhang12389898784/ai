const fs = require('fs');
const path = require('path');

const fixes = [
  { file: 'SettingsPage.tsx', old: "纯文本/Option>", new: "纯文本</Option>" },
  { file: 'SettingsPage.tsx', old: "checkedChildren=\"开启", new: "checkedChildren=\"开启\"" },
  { file: 'SettingsPage.tsx', old: "单次输出最大长度/span>", new: "单次输出最大长度</span>" },
  { file: 'SettingsPage.tsx', old: "自定义/Tag>", new: "自定义</Tag>" },
  { file: 'SettingsPage.tsx', old: "个人信息/Text>", new: "个人信息</Text>" },
  { file: 'SettingsPage.tsx', old: "隐私设置说明/span>", new: "隐私设置说明</span>" },
  { file: 'SettingsPage.tsx', old: "始终可见。</Text>", new: "始终可见。</Text>" },
  { file: 'SettingsPage.tsx', old: "用户名/Form.Item>", new: "用户名</Form.Item>" },
  { file: 'SettingsPage.tsx', old: "label=\"用户名", new: "label=\"用户名\"" },
  { file: 'SettingsPage.tsx', old: "配置/Text>", new: "配置</Text>" },
  { file: 'SettingsPage.tsx', old: "风格名称 }", new: "风格名称' }" },
  { file: 'SettingsPage.tsx', old: "50个字符 }", new: "50个字符' }" },
  { file: 'SettingsPage.tsx', old: "古风雅韵 ", new: "古风雅韵\" " },
  { file: 'SettingsPage.tsx', old: "200个字符 }", new: "200个字符' }" },
  { file: 'SettingsPage.tsx', old: "风格提示词\n", new: "风格提示词\"\n" },
  { file: 'SettingsPage.tsx', old: "超过500个字符 }", new: "超过500个字符' }" },
  { file: 'SettingsPage.tsx', old: "轻松愉快...\" ", new: "轻松愉快...\" " },
  
  { file: 'DashboardPage.tsx', old: "管理员' : '用户'", new: "'管理员' : '用户'" },
  { file: 'DocumentEditPage.tsx', old: "管理员' : '用户'", new: "'管理员' : '用户'" },
  { file: 'LoginPage.tsx', old: "开始写作之旅'}", new: "开始写作之旅'" },
];

const pagesDir = path.join(__dirname, 'src', 'pages');

for (const fix of fixes) {
  const filepath = path.join(pagesDir, fix.file);
  if (fs.existsSync(filepath)) {
    let content = fs.readFileSync(filepath, 'utf8');
    content = content.split(fix.old).join(fix.new);
    fs.writeFileSync(filepath, content, 'utf8');
  }
}
