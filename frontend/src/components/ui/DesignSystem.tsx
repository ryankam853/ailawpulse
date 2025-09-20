import React, { ReactNode } from 'react';
import { Button, Card, Input, Select, Space, Typography, Divider, Tag, Badge, Avatar } from 'antd';
import { 
  CheckCircleOutlined, 
  ExclamationCircleOutlined, 
  InfoCircleOutlined,
  WarningOutlined,
  UserOutlined,
  SearchOutlined,
  FilterOutlined,
  DownloadOutlined,
  EditOutlined,
  DeleteOutlined,
  PlusOutlined
} from '@ant-design/icons';
import styled, { css } from 'styled-components';
import { theme } from '../../styles/theme';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;

// 設計令牌擴展
export const designTokens = {
  // 顏色系統
  colors: {
    // 主色調
    primary: {
      50: '#e6f7ff',
      100: '#bae7ff',
      200: '#91d5ff', 
      300: '#69c0ff',
      400: '#40a9ff',
      500: '#1890ff', // 主色
      600: '#096dd9',
      700: '#0050b3',
      800: '#003a8c',
      900: '#002766'
    },
    
    // 功能色彩
    semantic: {
      success: '#52c41a',
      warning: '#faad14', 
      error: '#ff4d4f',
      info: '#1890ff'
    },
    
    // 中性色
    neutral: {
      white: '#ffffff',
      gray50: '#fafafa',
      gray100: '#f5f5f5',
      gray200: '#f0f0f0',
      gray300: '#d9d9d9',
      gray400: '#bfbfbf',
      gray500: '#8c8c8c',
      gray600: '#595959',
      gray700: '#434343',
      gray800: '#262626',
      gray900: '#1f1f1f',
      black: '#000000'
    },
    
    // 背景色
    background: {
      body: '#f0f2f5',
      container: '#ffffff',
      elevated: '#ffffff',
      overlay: 'rgba(0, 0, 0, 0.45)'
    }
  },
  
  // 字體系統
  typography: {
    fontFamily: {
      primary: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif',
      mono: '"SFMono-Regular", Consolas, "Liberation Mono", Menlo, Courier, monospace'
    },
    fontSize: {
      xs: '12px',
      sm: '14px',
      base: '16px',
      lg: '18px',
      xl: '20px',
      '2xl': '24px',
      '3xl': '30px',
      '4xl': '36px'
    },
    fontWeight: {
      light: 300,
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700
    },
    lineHeight: {
      tight: 1.25,
      normal: 1.5,
      relaxed: 1.625
    }
  },
  
  // 間距系統
  spacing: {
    0: '0px',
    1: '4px',
    2: '8px',
    3: '12px',
    4: '16px',
    5: '20px',
    6: '24px',
    8: '32px',
    10: '40px',
    12: '48px',
    16: '64px',
    20: '80px',
    24: '96px'
  },
  
  // 圓角系統
  borderRadius: {
    none: '0',
    sm: '2px',
    base: '4px',
    md: '6px',
    lg: '8px',
    xl: '12px',
    '2xl': '16px',
    '3xl': '24px',
    full: '9999px'
  },
  
  // 陰影系統
  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    base: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
  },
  
  // 動畫系統
  animation: {
    duration: {
      fast: '150ms',
      normal: '200ms',
      slow: '300ms'
    },
    easing: {
      linear: 'linear',
      ease: 'ease',
      easeIn: 'ease-in',
      easeOut: 'ease-out',
      easeInOut: 'ease-in-out'
    }
  }
};

// 基礎樣式組件
const BaseCard = styled(Card)<{ variant?: 'default' | 'bordered' | 'elevated' | 'flat' }>`
  ${props => {
    switch (props.variant) {
      case 'bordered':
        return css`
          border: 1px solid ${designTokens.colors.neutral.gray300};
          box-shadow: none;
        `;
      case 'elevated':
        return css`
          border: none;
          box-shadow: ${designTokens.shadows.lg};
        `;
      case 'flat':
        return css`
          border: none;
          box-shadow: none;
          background: transparent;
        `;
      default:
        return css`
          border: 1px solid ${designTokens.colors.neutral.gray200};
          box-shadow: ${designTokens.shadows.sm};
        `;
    }
  }}
  
  transition: all ${designTokens.animation.duration.normal} ${designTokens.animation.easing.easeInOut};
  
  &:hover {
    ${props => props.variant !== 'flat' && css`
      box-shadow: ${designTokens.shadows.md};
      transform: translateY(-1px);
    `}
  }
`;

const BaseButton = styled(Button)<{ variant?: 'primary' | 'secondary' | 'ghost' | 'text' }>`
  transition: all ${designTokens.animation.duration.normal} ${designTokens.animation.easing.easeInOut};
  border-radius: ${designTokens.borderRadius.md};
  font-weight: ${designTokens.typography.fontWeight.medium};
  
  ${props => {
    switch (props.variant) {
      case 'secondary':
        return css`
          background: ${designTokens.colors.neutral.gray100};
          border-color: ${designTokens.colors.neutral.gray300};
          color: ${designTokens.colors.neutral.gray700};
          
          &:hover {
            background: ${designTokens.colors.neutral.gray200};
            border-color: ${designTokens.colors.neutral.gray400};
            color: ${designTokens.colors.neutral.gray800};
          }
        `;
      case 'ghost':
        return css`
          background: transparent;
          border-color: ${designTokens.colors.primary[500]};
          color: ${designTokens.colors.primary[500]};
          
          &:hover {
            background: ${designTokens.colors.primary[50]};
            border-color: ${designTokens.colors.primary[600]};
            color: ${designTokens.colors.primary[600]};
          }
        `;
      case 'text':
        return css`
          background: transparent;
          border: none;
          color: ${designTokens.colors.primary[500]};
          
          &:hover {
            background: ${designTokens.colors.primary[50]};
            color: ${designTokens.colors.primary[600]};
          }
        `;
      default:
        return '';
    }
  }}
`;

const BaseInput = styled(Input)<{ variant?: 'default' | 'filled' | 'borderless' }>`
  border-radius: ${designTokens.borderRadius.md};
  transition: all ${designTokens.animation.duration.normal} ${designTokens.animation.easing.easeInOut};
  
  ${props => {
    switch (props.variant) {
      case 'filled':
        return css`
          background: ${designTokens.colors.neutral.gray50};
          border: 1px solid transparent;
          
          &:hover, &:focus {
            background: ${designTokens.colors.neutral.white};
            border-color: ${designTokens.colors.primary[500]};
          }
        `;
      case 'borderless':
        return css`
          border: none;
          background: transparent;
          
          &:hover, &:focus {
            background: ${designTokens.colors.neutral.gray50};
          }
        `;
      default:
        return '';
    }
  }}
`;

// 狀態指示器組件
interface StatusIndicatorProps {
  status: 'success' | 'warning' | 'error' | 'info' | 'default';
  children: ReactNode;
  showIcon?: boolean;
  variant?: 'solid' | 'outline' | 'subtle';
}

const StatusIndicator = styled.div<{ 
  status: StatusIndicatorProps['status']; 
  variant: StatusIndicatorProps['variant'];
}>`
  display: inline-flex;
  align-items: center;
  gap: ${designTokens.spacing[2]};
  padding: ${designTokens.spacing[2]} ${designTokens.spacing[3]};
  border-radius: ${designTokens.borderRadius.base};
  font-size: ${designTokens.typography.fontSize.sm};
  font-weight: ${designTokens.typography.fontWeight.medium};
  
  ${props => {
    const colors = {
      success: designTokens.colors.semantic.success,
      warning: designTokens.colors.semantic.warning,
      error: designTokens.colors.semantic.error,
      info: designTokens.colors.semantic.info,
      default: designTokens.colors.neutral.gray500
    };
    
    const color = colors[props.status];
    
    switch (props.variant) {
      case 'solid':
        return css`
          background: ${color};
          color: white;
        `;
      case 'outline':
        return css`
          background: transparent;
          border: 1px solid ${color};
          color: ${color};
        `;
      case 'subtle':
      default:
        return css`
          background: ${color}10;
          color: ${color};
        `;
    }
  }}
`;

export const StatusBadge: React.FC<StatusIndicatorProps> = ({ 
  status, 
  children, 
  showIcon = true, 
  variant = 'subtle' 
}) => {
  const icons = {
    success: <CheckCircleOutlined />,
    warning: <WarningOutlined />,
    error: <ExclamationCircleOutlined />,
    info: <InfoCircleOutlined />,
    default: null
  };

  return (
    <StatusIndicator status={status} variant={variant}>
      {showIcon && icons[status]}
      {children}
    </StatusIndicator>
  );
};

// 統一的間距組件
interface SpacingProps {
  size?: keyof typeof designTokens.spacing;
  direction?: 'horizontal' | 'vertical' | 'all';
  children?: ReactNode;
}

const SpacingDiv = styled.div<{ 
  size: keyof typeof designTokens.spacing;
  direction: SpacingProps['direction'];
}>`
  ${props => {
    const spacing = designTokens.spacing[props.size];
    switch (props.direction) {
      case 'horizontal':
        return css`margin: 0 ${spacing};`;
      case 'vertical':  
        return css`margin: ${spacing} 0;`;
      case 'all':
      default:
        return css`margin: ${spacing};`;
    }
  }}
`;

export const Spacing: React.FC<SpacingProps> = ({ 
  size = 4, 
  direction = 'all', 
  children 
}) => (
  <SpacingDiv size={size} direction={direction}>
    {children}
  </SpacingDiv>
);

// 統一的容器組件
interface ContainerProps {
  children: ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
  padding?: keyof typeof designTokens.spacing;
  centered?: boolean;
  className?: string;
}

const ContainerDiv = styled.div<{
  maxWidth: ContainerProps['maxWidth'];
  padding: keyof typeof designTokens.spacing;
  centered: boolean;
}>`
  width: 100%;
  padding: 0 ${props => designTokens.spacing[props.padding]};
  
  ${props => props.centered && 'margin: 0 auto;'}
  
  ${props => {
    const maxWidths = {
      sm: '640px',
      md: '768px', 
      lg: '1024px',
      xl: '1280px',
      '2xl': '1536px',
      full: '100%'
    };
    return props.maxWidth && props.maxWidth !== 'full' && `max-width: ${maxWidths[props.maxWidth]};`;
  }}
`;

export const Container: React.FC<ContainerProps> = ({
  children,
  maxWidth = 'xl',
  padding = 4,
  centered = true,
  className
}) => (
  <ContainerDiv 
    maxWidth={maxWidth}
    padding={padding}
    centered={centered}
    className={className}
  >
    {children}
  </ContainerDiv>
);

// 統一的網格組件
interface GridProps {
  children: ReactNode;
  columns?: 1 | 2 | 3 | 4 | 5 | 6;
  gap?: keyof typeof designTokens.spacing;
  responsive?: boolean;
}

const GridDiv = styled.div<{
  columns: GridProps['columns'];
  gap: keyof typeof designTokens.spacing;
  responsive: boolean;
}>`
  display: grid;
  grid-template-columns: repeat(${props => props.columns || 1}, 1fr);
  gap: ${props => designTokens.spacing[props.gap]};
  
  ${props => props.responsive && css`
    @media (max-width: 768px) {
      grid-template-columns: 1fr;
    }
    
    @media (max-width: 1024px) and (min-width: 769px) {
      grid-template-columns: repeat(${Math.min(props.columns || 1, 2)}, 1fr);
    }
  `}
`;

export const Grid: React.FC<GridProps> = ({
  children,
  columns = 3,
  gap = 4,
  responsive = true
}) => (
  <GridDiv columns={columns} gap={gap} responsive={responsive}>
    {children}
  </GridDiv>
);

// 統一的操作欄組件
interface ActionBarProps {
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  children?: ReactNode;
  divided?: boolean;
}

const ActionBarContainer = styled.div<{ divided: boolean }>`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: ${designTokens.spacing[4]};
  padding: ${designTokens.spacing[4]} 0;
  
  ${props => props.divided && css`
    border-bottom: 1px solid ${designTokens.colors.neutral.gray200};
    margin-bottom: ${designTokens.spacing[4]};
  `}
  
  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
    gap: ${designTokens.spacing[3]};
  }
`;

const ActionBarContent = styled.div`
  flex: 1;
`;

const ActionBarActions = styled.div`
  display: flex;
  gap: ${designTokens.spacing[2]};
  flex-wrap: wrap;
  
  @media (max-width: 768px) {
    justify-content: stretch;
    
    > * {
      flex: 1;
      min-width: 120px;
    }
  }
`;

export const ActionBar: React.FC<ActionBarProps> = ({
  title,
  subtitle,
  actions,
  children,
  divided = false
}) => (
  <ActionBarContainer divided={divided}>
    <ActionBarContent>
      {title && (
        <Title level={3} style={{ margin: 0, marginBottom: subtitle ? '4px' : 0 }}>
          {title}
        </Title>
      )}
      {subtitle && (
        <Text type="secondary">{subtitle}</Text>
      )}
      {children}
    </ActionBarContent>
    
    {actions && (
      <ActionBarActions>
        {actions}
      </ActionBarActions>
    )}
  </ActionBarContainer>
);

// 導出所有設計系統組件
export const DesignSystem = {
  // 令牌
  tokens: designTokens,
  
  // 基礎組件
  Card: BaseCard,
  Button: BaseButton,
  Input: BaseInput,
  
  // 布局組件  
  Container,
  Grid,
  Spacing,
  ActionBar,
  
  // 狀態組件
  StatusBadge,
  
  // 常用圖標
  Icons: {
    User: UserOutlined,
    Search: SearchOutlined,
    Filter: FilterOutlined,
    Download: DownloadOutlined,
    Edit: EditOutlined,
    Delete: DeleteOutlined,
    Add: PlusOutlined,
    Success: CheckCircleOutlined,
    Warning: WarningOutlined,
    Error: ExclamationCircleOutlined,
    Info: InfoCircleOutlined
  }
};

export default DesignSystem;
