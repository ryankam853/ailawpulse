import fs from 'fs';
import path from 'path';

// 讀取字體文件並轉換為 base64
const regularFont = fs.readFileSync(path.join(__dirname, '../assets/fonts/NotoSansTC-Regular.ttf'));
const boldFont = fs.readFileSync(path.join(__dirname, '../assets/fonts/NotoSansTC-Bold.ttf'));

// 創建字體配置
export const fonts = {
  NotoSansTC: {
    normal: regularFont.toString('base64'),
    bold: boldFont.toString('base64')
  }
};

// 創建虛擬文件系統配置
export const vfs = {
  'NotoSansTC-Regular.ttf': regularFont,
  'NotoSansTC-Bold.ttf': boldFont
}; 