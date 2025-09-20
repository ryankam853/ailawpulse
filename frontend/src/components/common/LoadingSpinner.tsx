import React from 'react';
import { Spin, SpinProps } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';
import styled, { keyframes } from 'styled-components';
import { theme } from '../../styles/theme';

// 自定義動畫
const pulseAnimation = keyframes`
  0% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.5;
    transform: scale(1.1);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
`;

const rotateAnimation = keyframes`
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
`;

// 樣式組件
const LoadingContainer = styled.div<{ fullscreen?: boolean; height?: string; centered?: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  ${props => props.fullscreen ? `
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(2px);
    z-index: 9999;
  ` : `
    width: 100%;
    height: ${props.height || 'auto'};
    min-height: ${props.centered ? '200px' : 'auto'};
    padding: ${theme.spacing.lg};
  `}
`;

const LoadingText = styled.div<{ size?: 'small' | 'default' | 'large' }>`
  margin-top: ${theme.spacing.md};
  color: ${theme.colors.text.secondary};
  font-size: ${props => {
    switch (props.size) {
      case 'small': return theme.typography.fontSize.sm;
      case 'large': return theme.typography.fontSize.lg;
      default: return theme.typography.fontSize.md;
    }
  }};
  text-align: center;
  animation: ${pulseAnimation} 2s infinite;
`;

const CustomSpinner = styled.div<{ size?: number; color?: string }>`
  width: ${props => props.size || 40}px;
  height: ${props => props.size || 40}px;
  border: 3px solid ${props => props.color || theme.colors.primary}20;
  border-top: 3px solid ${props => props.color || theme.colors.primary};
  border-radius: 50%;
  animation: ${rotateAnimation} 1s linear infinite;
`;

const DotsSpinner = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;
`;

const Dot = styled.div<{ delay: number; color?: string }>`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: ${props => props.color || theme.colors.primary};
  animation: ${pulseAnimation} 1.4s ease-in-out infinite both;
  animation-delay: ${props => props.delay}s;
`;

// Props 接口
interface LoadingSpinnerProps extends SpinProps {
  fullscreen?: boolean;
  text?: string;
  height?: string;
  centered?: boolean;
  variant?: 'default' | 'custom' | 'dots';
  color?: string;
  textSize?: 'small' | 'default' | 'large';
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  fullscreen = false,
  text,
  height,
  centered = false,
  variant = 'default',
  color,
  textSize = 'default',
  size = 'default',
  ...spinProps
}) => {
  const renderSpinner = () => {
    switch (variant) {
      case 'custom':
        return (
          <CustomSpinner 
            size={typeof size === 'string' ? (size === 'large' ? 48 : size === 'small' ? 24 : 40) : size}
            color={color}
          />
        );
      
      case 'dots':
        return (
          <DotsSpinner>
            <Dot delay={0} color={color} />
            <Dot delay={0.2} color={color} />
            <Dot delay={0.4} color={color} />
          </DotsSpinner>
        );
      
      default:
        return (
          <Spin 
            size={size}
            indicator={<LoadingOutlined style={{ fontSize: 24, color }} spin />}
            {...spinProps}
          />
        );
    }
  };

  return (
    <LoadingContainer 
      fullscreen={fullscreen} 
      height={height} 
      centered={centered}
    >
      {renderSpinner()}
      {text && (
        <LoadingText size={textSize}>
          {text}
        </LoadingText>
      )}
    </LoadingContainer>
  );
};

// 頁面級加載組件
export const PageLoading: React.FC<{ text?: string }> = ({ 
  text = '頁面載入中...' 
}) => (
  <LoadingSpinner
    fullscreen
    text={text}
    variant="custom"
    color={theme.colors.primary}
    textSize="large"
  />
);

// 內容區域加載組件
export const ContentLoading: React.FC<{ text?: string; height?: string }> = ({ 
  text = '載入中...', 
  height = '300px'
}) => (
  <LoadingSpinner
    height={height}
    text={text}
    variant="default"
    centered
  />
);

// 按鈕加載組件
export const ButtonLoading: React.FC = () => (
  <LoadingSpinner
    variant="dots"
    color="currentColor"
  />
);

// 表格加載組件
export const TableLoading: React.FC<{ text?: string }> = ({ 
  text = '資料載入中...' 
}) => (
  <LoadingSpinner
    height="200px"
    text={text}
    variant="custom"
    centered
    color={theme.colors.primary}
  />
);

// HOC: 為組件添加加載狀態
export const withLoading = <P extends object>(
  Component: React.ComponentType<P>
) => {
  const WrappedComponent = React.forwardRef<any, P & { loading?: boolean; loadingText?: string }>((props, ref) => {
    const { loading, loadingText, ...componentProps } = props;

    if (loading) {
      return <ContentLoading text={loadingText} />;
    }

    return <Component ref={ref} {...(componentProps as P)} />;
  });

  WrappedComponent.displayName = `withLoading(${Component.displayName || Component.name})`;
  return WrappedComponent;
};

export default LoadingSpinner;
