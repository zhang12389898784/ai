const fs = require('fs');

const createPng = (filePath, color) => {
  // 生成一个最小的有效 PNG 格式 (1x1 像素)
  // 虽然只有 1x1，但 Expo 打包时会自动缩放
  const pngBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
  fs.writeFileSync(filePath, Buffer.from(pngBase64, 'base64'));
};

const assets = [
  './assets/icon.png',
  './assets/splash.png',
  './assets/adaptive-icon.png',
  './assets/favicon.png'
];

assets.forEach(asset => {
  createPng(asset);
  console.log('Created:', asset);
});
