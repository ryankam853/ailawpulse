import { createGlobalStyle } from 'styled-components';
import { theme } from './theme';

export const GlobalStyles = createGlobalStyle`
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    font-family: ${theme.typography.fontFamily.primary};
    background: ${theme.colors.background.light};
    color: ${theme.colors.text.primary};
    line-height: 1.5;
  }

  // 金屬風格按鈕
  .metal-button {
    background: ${theme.effects.metalGradient};
    border: ${theme.borders.metal};
    border-radius: ${theme.borderRadius.medium};
    padding: ${theme.spacing.sm} ${theme.spacing.md};
    color: ${theme.colors.text.light};
    font-weight: ${theme.typography.fontWeight.medium};
    box-shadow: ${theme.shadows.metal};
    transition: ${theme.transitions.fast};
    cursor: pointer;

    &:hover {
      background: ${theme.effects.chromeGradient};
      transform: translateY(-1px);
    }

    &:active {
      transform: translateY(1px);
    }
  }

  // 金屬風格卡片
  .metal-card {
    background: ${theme.effects.metalGradient};
    border-radius: ${theme.borderRadius.medium};
    padding: ${theme.spacing.md};
    box-shadow: ${theme.shadows.metal};
    border: ${theme.borders.metal};
  }

  // 金屬風格輸入框
  .metal-input {
    background: ${theme.colors.background.light};
    border: ${theme.borders.metal};
    border-radius: ${theme.borderRadius.small};
    padding: ${theme.spacing.sm};
    color: ${theme.colors.text.primary};
    transition: ${theme.transitions.fast};

    &:focus {
      outline: none;
      border-color: ${theme.colors.metal.medium};
      box-shadow: ${theme.shadows.small};
    }
  }

  // 金屬風格標題
  .metal-title {
    color: ${theme.colors.metal.dark};
    font-family: ${theme.typography.fontFamily.secondary};
    font-weight: ${theme.typography.fontWeight.bold};
    text-shadow: 0 1px 2px rgba(0,0,0,0.1);
  }

  // 金屬風格表格
  .metal-table {
    width: 100%;
    border-collapse: collapse;
    background: ${theme.colors.background.light};
    border-radius: ${theme.borderRadius.medium};
    overflow: hidden;
    box-shadow: ${theme.shadows.medium};

    th, td {
      padding: ${theme.spacing.md};
      border-bottom: ${theme.borders.light};
      text-align: left;
    }

    th {
      background: ${theme.effects.metalGradient};
      color: ${theme.colors.text.light};
      font-weight: ${theme.typography.fontWeight.medium};
    }

    tr:hover {
      background: ${theme.colors.metal.light};
    }
  }

  // 金屬風格導航
  .metal-nav {
    background: ${theme.effects.metalGradient};
    padding: ${theme.spacing.md};
    box-shadow: ${theme.shadows.metal};

    a {
      color: ${theme.colors.text.light};
      text-decoration: none;
      padding: ${theme.spacing.sm} ${theme.spacing.md};
      border-radius: ${theme.borderRadius.small};
      transition: ${theme.transitions.fast};

      &:hover {
        background: ${theme.colors.metal.medium};
      }
    }
  }

  // 金屬風格徽章
  .metal-badge {
    background: ${theme.effects.chromeGradient};
    border-radius: ${theme.borderRadius.round};
    padding: ${theme.spacing.xs} ${theme.spacing.sm};
    font-size: ${theme.typography.fontSize.xs};
    font-weight: ${theme.typography.fontWeight.medium};
    box-shadow: ${theme.shadows.small};
  }
`; 