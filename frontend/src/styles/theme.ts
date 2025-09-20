export const theme = {
  colors: {
    // 主要金屬色調
    primary: '#2C3E50', // 深藍灰色
    secondary: '#34495E', // 深灰色
    accent: '#95A5A6', // 淺灰色
    highlight: '#ECF0F1', // 亮灰色
    
    // 金屬質感
    metal: {
      light: '#BDC3C7', // 淺金屬色
      medium: '#7F8C8D', // 中金屬色
      dark: '#2C3E50', // 深金屬色
      chrome: '#ECF0F1', // 鉻色
    },
    
    // 功能色
    success: '#27AE60', // 成功綠
    warning: '#F1C40F', // 警告黃
    error: '#E74C3C', // 錯誤紅
    info: '#3498DB', // 信息藍
    
    // 背景色
    background: {
      light: '#F5F6FA', // 淺背景
      dark: '#2C3E50', // 深背景
      gradient: 'linear-gradient(135deg, #2C3E50 0%, #34495E 100%)', // 漸變背景
    },
    
    // 文字顏色
    text: {
      primary: '#2C3E50', // 主要文字
      secondary: '#7F8C8D', // 次要文字
      light: '#ECF0F1', // 淺色文字
      dark: '#2C3E50', // 深色文字
    },
  },
  
  // 陰影效果
  shadows: {
    small: '0 2px 4px rgba(0,0,0,0.1)',
    medium: '0 4px 6px rgba(0,0,0,0.1)',
    large: '0 8px 16px rgba(0,0,0,0.1)',
    metal: '0 4px 8px rgba(0,0,0,0.2), inset 0 1px 1px rgba(255,255,255,0.1)',
  },
  
  // 邊框效果
  borders: {
    light: '1px solid rgba(255,255,255,0.1)',
    dark: '1px solid rgba(0,0,0,0.1)',
    metal: '1px solid rgba(255,255,255,0.2)',
  },
  
  // 圓角
  borderRadius: {
    small: '4px',
    medium: '8px',
    large: '12px',
    round: '50%',
  },
  
  // 間距
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
  },
  
  // 字體
  typography: {
    fontFamily: {
      primary: "'Roboto', sans-serif",
      secondary: "'Montserrat', sans-serif",
    },
    fontSize: {
      xs: '12px',
      sm: '14px',
      md: '16px',
      lg: '18px',
      xl: '20px',
      xxl: '24px',
    },
    fontWeight: {
      light: 300,
      regular: 400,
      medium: 500,
      bold: 700,
    },
  },
  
  // 動畫
  transitions: {
    fast: '0.2s ease',
    medium: '0.3s ease',
    slow: '0.5s ease',
  },
  
  // 金屬質感效果
  effects: {
    metalGradient: 'linear-gradient(135deg, #BDC3C7 0%, #2C3E50 100%)',
    chromeGradient: 'linear-gradient(135deg, #ECF0F1 0%, #BDC3C7 100%)',
    metalShadow: '0 4px 8px rgba(0,0,0,0.2), inset 0 1px 1px rgba(255,255,255,0.1)',
  },
}; 