const fs = require('fs');
const path = require('path');

function fixFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  const replacements = [
    [/加载�\?\.\./g, "加载中..."],
    [/书籍不存�\?<\/div>/g, "书籍不存在</div>"],
    [/数据不存�\?<\/div>/g, "数据不存在</div>"],
    [/标�\?/g, "标题'"],
    [/描�\?/g, "描述'"],
    [/创建�\?\$\{/g, "创建于${"],
    [/标题�\?<\/Text>/g, "标题：</Text>"],
    [/创建时间�\?<\/Text>/g, "创建时间：</Text>"],
    [/okText="开�\?"/g, 'okText="开始"'],
    [/使其更优�\?\}/g, "使其更优美'}"],
    [/当前章节内�\?\}/g, "当前章节内容'}"],
    [/'新文�\?,/g, "'新文档',"],
    [/提升创作效�\?\s+<\/Paragraph>/g, "提升创作效率\n          </Paragraph>"],
    [/管理�\? : '用户'/g, "管理员' : '用户'"],
    [/管理�\? : '普通用�\?/g, "管理员' : '普通用户'"],
    [/管理和编辑您的文�\?<\/Text>/g, "管理和编辑您的文档</Text>"],
    [/暂时模�\?\s+setTimeout/g, "暂时模拟\n      setTimeout"],
    [/'新文�\?\}<\/Text>/g, "'新文档'}</Text>"],
    [/提示�\?<\/Text>/g, "提示词</Text>"],
    [/生成新内�\?<\/div>/g, "生成新内容</div>"],
    [/继续写�\?<\/div>/g, "继续写作</div>"],
    [/开始写作之�\?\}/g, "开始写作之旅'}"],
    [/请输入密�\? \}/g, "请输入密码' }"],
    [/请输入密�\?/g, "请输入密码'"],
    [/请输入邮�\? \},/g, "请输入邮箱' },"],
    [/请输入邮�\?/g, "请输入邮箱'"],
    [/'密码至少6个字�\? \}/g, "'密码至少6个字符' }"],
    [/用户不存�\? \/>/g, '用户不存在" />'],
    [/>�\?<\/Tag>/g, ">我</Tag>"],
    [/>分享的作�\?<\/span>/g, ">分享的作品</span>"],
    [/>�\?\{shares\.length\} 个作�\?<\/Text>/g, ">共 {shares.length} 个作品</Text>"],
    [/"暂无分享的作�\?"/g, '"暂无分享的作品"'],
    [/'请输入书�\?\);/g, "'请输入书名');"],
    [/placeholder="请输入书�\?"/g, 'placeholder="请输入书名"'],
    [/placeholder="请输入书籍描�\?"/g, 'placeholder="请输入书籍描述"'],
    [/书�\?/g, "书名'"],
  ];

  for (const [regex, replacement] of replacements) {
    content = content.replace(regex, replacement);
  }
  
  fs.writeFileSync(filePath, content, 'utf8');
}

const pagesDir = path.join(__dirname, 'src', 'pages');
const files = fs.readdirSync(pagesDir).filter(f => f.endsWith('.tsx'));
for (const file of files) {
  fixFile(path.join(pagesDir, file));
}
console.log("Fixes applied.");
