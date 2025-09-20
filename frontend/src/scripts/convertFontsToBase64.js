import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const fonts = [
  {
    input: path.join(__dirname, '../../public/fonts/NotoSansTC-Regular.ttf'),
    output: path.join(__dirname, '../utils/fonts/notoSansTCRegular.ts')
  },
  {
    input: path.join(__dirname, '../../public/fonts/NotoSansTC-Bold.ttf'),
    output: path.join(__dirname, '../utils/fonts/notoSansTCBold.ts')
  }
];

// 確保輸出目錄存在
const outputDir = path.dirname(fonts[0].output);
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

fonts.forEach(font => {
  try {
    const fontData = fs.readFileSync(font.input);
    const base64Data = fontData.toString('base64');
    
    const fileContent = `// 這個文件是自動生成的，請不要手動修改
export const fontBase64 = '${base64Data}';
`;
    
    fs.writeFileSync(font.output, fileContent);
    console.log(`成功轉換 ${path.basename(font.input)} 到 ${path.basename(font.output)}`);
  } catch (error) {
    console.error(`轉換 ${font.input} 時發生錯誤:`, error);
  }
}); 