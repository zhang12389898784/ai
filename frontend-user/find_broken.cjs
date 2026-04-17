const fs = require('fs');
const path = require('path');

const pagesDir = path.join(__dirname, 'src', 'pages');
const files = fs.readdirSync(pagesDir).filter(f => f.endsWith('.tsx'));

for (const file of files) {
  const filepath = path.join(pagesDir, file);
  const content = fs.readFileSync(filepath, 'utf8');
  const lines = content.split('\n');
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('\uFFFD')) {
      console.log(`[${file}:${i+1}] ${lines[i].trim()}`);
    }
  }
}
