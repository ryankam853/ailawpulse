import React, { ReactNode, useEffect, useState } from 'react';
import { Skeleton, Progress, Card, Space, Button, Typography, Avatar } from 'antd';
import { ReloadOutlined, CheckCircleOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import styled, { keyframes, css } from 'styled-components';
import { theme } from '../../styles/theme';
import { useEnhancedResponsive } from './EnhancedResponsive';

const { Text } = Typography;

// 動畫效果
const shimmerAnimation = keyframes`
  0% {
    background-position: -468px 0;
  }
  100% {
    background-position: 468px 0;
  }
`;

const pulseAnimation = keyframes`
  0% {
    opacity: 1;
  }
  50% {
    opacity: 0.4;
  }
  100% {
    opacity: 1;
  }
`;

const dotAnimation = keyframes`
  0%, 80%, 100% {
    transform: scale(0);
  }
  40% {
    transform: scale(1);
  }
`;

const waveAnimation = keyframes`
  0%, 60%, 100% {
    transform: initial;
  }
  30% {
    transform: translateY(-15px);
  }
`;

// 骨架屏基礎樣式
const SkeletonBase = styled.div<{ animate?: boolean }>`
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 400% 100%;
  border-radius: 4px;
  
  ${props => props.animate && css`
    animation: ${shimmerAnimation} 1.2s ease-in-out infinite;
  `}
`;

// 自定義骨架屏組件
const SkeletonLine = styled(SkeletonBase)<{ width?: string; height?: string; margin?: string }>`
  width: ${props => props.width || '100%'};
  height: ${props => props.height || '16px'};
  margin: ${props => props.margin || '0 0 8px 0'};
`;

const SkeletonCircle = styled(SkeletonBase)<{ size?: string }>`
  width: ${props => props.size || '40px'};
  height: ${props => props.size || '40px'};
  border-radius: 50%;
`;

const SkeletonRect = styled(SkeletonBase)<{ width?: string; height?: string }>`
  width: ${props => props.width || '100%'};
  height: ${props => props.height || '120px'};
`;

// 加載容器
const LoadingContainer = styled.div<{ 
  fullscreen?: boolean; 
  overlay?: boolean;
  blur?: boolean;
}>`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  
  ${props => props.fullscreen && css`
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 9999;
    background: rgba(255, 255, 255, 0.8);
    backdrop-filter: blur(4px);
  `}
  
  ${props => props.overlay && css`
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(255, 255, 255, 0.9);
    z-index: 10;
  `}
  
  ${props => props.blur && css`
    backdrop-filter: blur(2px);
  `}
  
  padding: ${theme.spacing.lg};
  min-height: 200px;
`;

// 點狀加載動畫
const DotsContainer = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;
`;

const Dot = styled.div<{ delay: number; color?: string }>`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: ${props => props.color || theme.colors.primary};
  animation: ${dotAnimation} 1.4s ease-in-out infinite both;
  animation-delay: ${props => props.delay}s;
`;

// 波浪加載動畫
const WaveContainer = styled.div`
  display: flex;
  gap: 2px;
  align-items: flex-end;
  height: 40px;
`;

const WaveBar = styled.div<{ delay: number; color?: string }>`
  width: 4px;
  height: 10px;
  background-color: ${props => props.color || theme.colors.primary};
  border-radius: 2px;
  animation: ${waveAnimation} 1.2s ease-in-out infinite;
  animation-delay: ${props => props.delay}s;
`;

// 進度環組件
const ProgressRing = styled.div<{ size: number; strokeWidth: number; progress: number; color?: string }>`
  position: relative;
  width: ${props => props.size}px;
  height: ${props => props.size}px;
  
  svg {
    transform: rotate(-90deg);
  }
  
  circle {
    fill: none;
    stroke-width: ${props => props.strokeWidth};
    
    &:first-child {
      stroke: #f0f0f0;
    }
    
    &:last-child {
      stroke: ${props => props.color || theme.colors.primary};
      stroke-linecap: round;
      stroke-dasharray: ${props => {
        const radius = (props.size - props.strokeWidth) / 2;
        const circumference = 2 * Math.PI * radius;
        return circumference;
      }};
      stroke-dashoffset: ${props => {
        const radius = (props.size - props.strokeWidth) / 2;
        const circumference = 2 * Math.PI * radius;
        return circumference * (1 - props.progress / 100);
      }};
      transition: stroke-dashoffset 0.3s ease;
    }
  }
`;

const ProgressText = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 14px;
  font-weight: 600;
  color: ${theme.colors.text.primary};
`;

// 骨架屏模板
export interface SkeletonTemplateProps {
  rows?: number;
  avatar?: boolean;
  title?: boolean;
  active?: boolean;
}

export const CardSkeleton: React.FC<SkeletonTemplateProps> = ({ 
  rows = 3, 
  avatar = false, 
  title = true, 
  active = true 
}) => (
  <Card>
    <Skeleton
      active={active}
      avatar={avatar}
      title={title}
      paragraph={{ rows }}
    />
  </Card>
);

export const TableSkeleton: React.FC<{ columns?: number; rows?: number }> = ({ 
  columns = 4, 
  rows = 5 
}) => {
  const { isMobile } = useEnhancedResponsive();
  
  if (isMobile) {
    return (
      <Space direction="vertical" style={{ width: '100%' }} size="middle">
        {Array.from({ length: rows }).map((_, index) => (
          <Card key={index} size="small">
            <Skeleton active avatar paragraph={{ rows: 2 }} />
          </Card>
        ))}
      </Space>
    );
  }
  
  return (
    <div>
      {/* 表頭骨架 */}
      <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', padding: '12px 0' }}>
        {Array.from({ length: columns }).map((_, index) => (
          <SkeletonLine key={index} width="120px" height="20px" animate />
        ))}
      </div>
      
      {/* 表格內容骨架 */}
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} style={{ display: 'flex', gap: '16px', marginBottom: '12px', padding: '12px 0' }}>
          {Array.from({ length: columns }).map((_, colIndex) => (
            <SkeletonLine 
              key={colIndex} 
              width={colIndex === 0 ? '80px' : '120px'} 
              height="16px" 
              animate 
            />
          ))}
        </div>
      ))}
    </div>
  );
};

export const ListSkeleton: React.FC<{ items?: number }> = ({ items = 5 }) => (
  <Space direction="vertical" style={{ width: '100%' }} size="middle">
    {Array.from({ length: items }).map((_, index) => (
      <div key={index} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        <SkeletonCircle size="48px" animate />
        <div style={{ flex: 1 }}>
          <SkeletonLine width="60%" height="16px" margin="0 0 8px 0" animate />
          <SkeletonLine width="80%" height="14px" animate />
        </div>
      </div>
    ))}
  </Space>
);

export const FormSkeleton: React.FC<{ fields?: number }> = ({ fields = 4 }) => (
  <Space direction="vertical" style={{ width: '100%' }} size="large">
    {Array.from({ length: fields }).map((_, index) => (
      <div key={index}>
        <SkeletonLine width="120px" height="16px" margin="0 0 8px 0" animate />
        <SkeletonLine width="100%" height="32px" animate />
      </div>
    ))}
    <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
      <SkeletonRect width="80px" height="32px" animate />
      <SkeletonRect width="80px" height="32px" animate />
    </div>
  </Space>
);

// 增強的加載指示器
interface EnhancedLoadingProps {
  type?: 'spinner' | 'dots' | 'wave' | 'progress' | 'skeleton';
  size?: 'small' | 'default' | 'large';
  text?: string;
  progress?: number;
  color?: string;
  fullscreen?: boolean;
  overlay?: boolean;
  skeletonType?: 'card' | 'table' | 'list' | 'form';
  skeletonProps?: any;
}

export const EnhancedLoading: React.FC<EnhancedLoadingProps> = ({
  type = 'spinner',
  size = 'default',
  text,
  progress = 0,
  color,
  fullscreen = false,
  overlay = false,
  skeletonType = 'card',
  skeletonProps = {}
}) => {
  const getSizeValue = () => {
    switch (size) {
      case 'small': return 24;
      case 'large': return 48;
      default: return 32;
    }
  };

  const renderLoader = () => {
    switch (type) {
      case 'dots':
        return (
          <DotsContainer>
            {[0, 0.2, 0.4].map((delay, index) => (
              <Dot key={index} delay={delay} color={color} />
            ))}
          </DotsContainer>
        );
      
      case 'wave':
        return (
          <WaveContainer>
            {[0, 0.1, 0.2, 0.3, 0.4].map((delay, index) => (
              <WaveBar key={index} delay={delay} color={color} />
            ))}
          </WaveContainer>
        );
      
      case 'progress':
        const ringSize = getSizeValue();
        const strokeWidth = Math.max(2, ringSize / 16);
        const radius = (ringSize - strokeWidth) / 2;
        const circumference = 2 * Math.PI * radius;
        
        return (
          <ProgressRing 
            size={ringSize} 
            strokeWidth={strokeWidth} 
            progress={progress}
            color={color}
          >
            <svg width={ringSize} height={ringSize}>
              <circle cx={ringSize/2} cy={ringSize/2} r={radius} />
              <circle cx={ringSize/2} cy={ringSize/2} r={radius} />
            </svg>
            <ProgressText>{progress}%</ProgressText>
          </ProgressRing>
        );
      
      case 'skeleton':
        switch (skeletonType) {
          case 'table':
            return <TableSkeleton {...skeletonProps} />;
          case 'list':
            return <ListSkeleton {...skeletonProps} />;
          case 'form':
            return <FormSkeleton {...skeletonProps} />;
          default:
            return <CardSkeleton {...skeletonProps} />;
        }
      
      default:
        return (
          <div style={{ 
            animation: `${pulseAnimation} 1.5s ease-in-out infinite`,
            fontSize: getSizeValue(),
            color: color || theme.colors.primary
          }}>
            ⟳
          </div>
        );
    }
  };

  if (type === 'skeleton') {
    return <>{renderLoader()}</>;
  }

  return (
    <LoadingContainer 
      fullscreen={fullscreen} 
      overlay={overlay}
      blur={fullscreen || overlay}
    >
      {renderLoader()}
      {text && (
        <Text style={{ 
          marginTop: 16, 
          color: theme.colors.text.secondary,
          textAlign: 'center'
        }}>
          {text}
        </Text>
      )}
    </LoadingContainer>
  );
};

// 進度步驟指示器
interface ProgressStepsProps {
  steps: Array<{
    title: string;
    description?: string;
    status?: 'wait' | 'process' | 'finish' | 'error';
  }>;
  current: number;
  direction?: 'horizontal' | 'vertical';
  size?: 'small' | 'default';
}

export const ProgressSteps: React.FC<ProgressStepsProps> = ({
  steps,
  current,
  direction = 'horizontal',
  size = 'default'
}) => {
  const { isMobile } = useEnhancedResponsive();
  
  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: direction === 'vertical' || isMobile ? 'column' : 'row',
      gap: isMobile ? '16px' : '24px',
      alignItems: direction === 'horizontal' && !isMobile ? 'center' : 'stretch'
    }}>
      {steps.map((step, index) => {
        const isActive = index === current;
        const isCompleted = index < current;
        const isError = step.status === 'error';
        
        return (
          <div key={index} style={{ 
            display: 'flex', 
            alignItems: 'center',
            flex: direction === 'horizontal' ? 1 : undefined,
            gap: '12px'
          }}>
            <div style={{
              width: size === 'small' ? '24px' : '32px',
              height: size === 'small' ? '24px' : '32px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: isError ? theme.colors.error : 
                         isCompleted ? theme.colors.success : 
                         isActive ? theme.colors.primary : '#f0f0f0',
              color: isCompleted || isActive || isError ? 'white' : theme.colors.text.secondary,
              fontSize: size === 'small' ? '12px' : '14px',
              fontWeight: 600
            }}>
              {isError ? <ExclamationCircleOutlined /> :
               isCompleted ? <CheckCircleOutlined /> :
               index + 1}
            </div>
            
            <div style={{ flex: 1 }}>
              <div style={{
                fontSize: size === 'small' ? '14px' : '16px',
                fontWeight: isActive ? 600 : 400,
                color: isError ? theme.colors.error :
                       isActive ? theme.colors.primary :
                       theme.colors.text.primary,
                marginBottom: step.description ? '4px' : 0
              }}>
                {step.title}
              </div>
              {step.description && (
                <div style={{
                  fontSize: '12px',
                  color: theme.colors.text.secondary
                }}>
                  {step.description}
                </div>
              )}
            </div>
            
            {direction === 'horizontal' && index < steps.length - 1 && !isMobile && (
              <div style={{
                flex: 1,
                height: '2px',
                background: isCompleted ? theme.colors.success : '#e0e0e0',
                margin: '0 16px'
              }} />
            )}
          </div>
        );
      })}
    </div>
  );
};

// 智能加載狀態管理 Hook
interface LoadingState {
  loading: boolean;
  progress: number;
  error: string | null;
  retryCount: number;
}

export const useSmartLoading = (initialState: Partial<LoadingState> = {}) => {
  const [state, setState] = useState<LoadingState>({
    loading: false,
    progress: 0,
    error: null,
    retryCount: 0,
    ...initialState
  });

  const setLoading = (loading: boolean) => {
    setState(prev => ({ ...prev, loading, error: loading ? null : prev.error }));
  };

  const setProgress = (progress: number) => {
    setState(prev => ({ ...prev, progress: Math.max(0, Math.min(100, progress)) }));
  };

  const setError = (error: string | null) => {
    setState(prev => ({ ...prev, error, loading: false }));
  };

  const retry = () => {
    setState(prev => ({ 
      ...prev, 
      retryCount: prev.retryCount + 1,
      error: null,
      loading: true 
    }));
  };

  const reset = () => {
    setState({ loading: false, progress: 0, error: null, retryCount: 0 });
  };

  return {
    ...state,
    setLoading,
    setProgress,
    setError,
    retry,
    reset
  };
};

export default EnhancedLoading;
