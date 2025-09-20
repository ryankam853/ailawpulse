import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const fonts = [
  {
    url: 'https://fonts.gstatic.com/s/notosanstc/v35/-nFuOG829Oofr2wohFbTp9iFOSsLA-cw5VEUfCl2ZyeQpRqj.ttf',
    filename: 'NotoSansTC-Regular.ttf'
  },
  {
    url: 'https://fonts.gstatic.com/s/notosanstc/v35/-nFuOG829Oofr2wohFbTp9iFOSsd6-h85CEfwJH2ZCeYlhGlLAc.ttf',
    filename: 'NotoSansTC-Bold.ttf'
  }
];

const fontsDir = path.join(__dirname, '../assets/fonts');
const publicFontsDir = path.join(__dirname, '../../public/fonts');

// 確保字體目錄存在
[fontsDir, publicFontsDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

const downloadFont = (font) => {
  return new Promise((resolve, reject) => {
    const filePaths = [
      path.join(fontsDir, font.filename),
      path.join(publicFontsDir, font.filename)
    ];

    console.log(`開始下載 ${font.filename}...`);
    
    https.get(font.url, response => {
      if (response.statusCode === 301 || response.statusCode === 302) {
        // 處理重定向
        console.log(`重定向到: ${response.headers.location}`);
        https.get(response.headers.location, redirectResponse => {
          if (redirectResponse.statusCode !== 200) {
            reject(new Error(`HTTP ${redirectResponse.statusCode}: ${redirectResponse.statusMessage}`));
            return;
          }

          const chunks = [];
          redirectResponse.on('data', chunk => chunks.push(chunk));
          redirectResponse.on('end', () => {
            const buffer = Buffer.concat(chunks);
            
            // 寫入兩個位置
            filePaths.forEach(filePath => {
              fs.writeFileSync(filePath, buffer);
            });
            
            console.log(`已下載 ${font.filename} (${buffer.length} bytes)`);
            resolve();
          });
        }).on('error', reject);
        return;
      }

      if (response.statusCode !== 200) {
        reject(new Error(`HTTP ${response.statusCode}: ${response.statusMessage}`));
        return;
      }

      const chunks = [];
      response.on('data', chunk => chunks.push(chunk));
      response.on('end', () => {
        const buffer = Buffer.concat(chunks);
        
        // 寫入兩個位置
        filePaths.forEach(filePath => {
          fs.writeFileSync(filePath, buffer);
        });
        
        console.log(`已下載 ${font.filename} (${buffer.length} bytes)`);
        resolve();
      });
    }).on('error', err => {
      // 清理可能創建的檔案
      filePaths.forEach(filePath => {
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      });
      reject(err);
    });
  });
};

// 順序下載所有字體
async function downloadAllFonts() {
  try {
    for (const font of fonts) {
      await downloadFont(font);
    }
    console.log('所有字體下載完成！');
  } catch (error) {
    console.error('下載字體時發生錯誤：', error.message);
  }
}

downloadAllFonts(); 