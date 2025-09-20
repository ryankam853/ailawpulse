import React, { useState, useEffect, ReactNode, useCallback } from 'react';
import { 
  Result, 
  Button, 
  Alert, 
  Typography, 
  Card, 
  Space, 
  Modal, 
  Drawer,
  notification,
  message
} from 'antd';
import {
  ExclamationCircleOutlined,
  ReloadOutlined,
  HomeOutlined,
  WifiOutlined,
  ApiOutlined,
  BugOutlined,
  CloseOutlined,
  CheckCircleOutlined,
  InfoCircleOutlined,
  WarningOutlined
} from '@ant-design/icons';
import styled from 'styled-components';
import { theme } from '../../styles/theme';
import { useEnhancedResponsive } from './EnhancedResponsive';

const { Text, Paragraph } = Typography;

// 錯誤類型定義
export enum ErrorType {
  NETWORK = 'network',
  AUTHENTICATION = 'authentication',
  AUTHORIZATION = 'authorization',
  VALIDATION = 'validation',
  SERVER = 'server',
  CLIENT = 'client',
  TIMEOUT = 'timeout',
  NOT_FOUND = 'not_found',
  UNKNOWN = 'unknown'
}

export interface ErrorInfo {
  type: ErrorType;
  message: string;
  code?: string | number;
  details?: any;
  timestamp: Date;
  context?: {
    component?: string;
    action?: string;
    userId?: string;
    url?: string;
  };
}

// 錯誤樣式組件
const ErrorContainer = styled.div<{ fullscreen?: boolean; inline?: boolean }>`
  ${props => props.fullscreen && `
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: ${theme.colors.background.light};
  `}
  
  ${props => props.inline && `
    padding: ${theme.spacing.md};
    border-radius: ${theme.borderRadius.medium};
    background: #fff1f0;
    border: 1px solid #ffccc7;
  `}
  
  padding: ${theme.spacing.lg};
`;

const ErrorCard = styled(Card)<{ severity?: 'error' | 'warning' | 'info' }>`
  max-width: 600px;
  box-shadow: ${theme.shadows.large};
  border-radius: ${theme.borderRadius.large};
  
  ${props => {
    switch (props.severity) {
      case 'error':
        return `border-left: 4px solid ${theme.colors.error};`;
      case 'warning':
        return `border-left: 4px solid #faad14;`;
      case 'info':
        return `border-left: 4px solid ${theme.colors.primary};`;
      default:
        return '';
    }
  }}
`;

const ErrorActions = styled.div`
  display: flex;
  gap: ${theme.spacing.sm};
  margin-top: ${theme.spacing.md};
  flex-wrap: wrap;
  justify-content: center;
`;

const ErrorDetails = styled.div`
  margin-top: ${theme.spacing.md};
  padding: ${theme.spacing.md};
  background: #f5f5f5;
  border-radius: ${theme.borderRadius.medium};
  border-left: 4px solid ${theme.colors.error};
`;

// 錯誤消息映射
const errorMessages: Record<ErrorType, { title: string; description: string; icon: ReactNode }> = {
  [ErrorType.NETWORK]: {
    title: '網絡連接問題',
    description: '無法連接到服務器，請檢查您的網絡連接。',
    icon: <WifiOutlined style={{ color: theme.colors.error }} />
  },
  [ErrorType.AUTHENTICATION]: {
    title: '身份驗證失敗',
    description: '您的登錄憑證已過期，請重新登錄。',
    icon: <ExclamationCircleOutlined style={{ color: theme.colors.error }} />
  },
  [ErrorType.AUTHORIZATION]: {
    title: '訪問權限不足',
    description: '您沒有權限執行此操作，請聯繫管理員。',
    icon: <ExclamationCircleOutlined style={{ color: '#faad14' }} />
  },
  [ErrorType.VALIDATION]: {
    title: '輸入資料有誤',
    description: '請檢查並修正輸入的資料。',
    icon: <WarningOutlined style={{ color: '#faad14' }} />
  },
  [ErrorType.SERVER]: {
    title: '服務器錯誤',
    description: '服務器暫時無法處理您的請求，請稍後重試。',
    icon: <ApiOutlined style={{ color: theme.colors.error }} />
  },
  [ErrorType.CLIENT]: {
    title: '應用錯誤',
    description: '應用程序發生錯誤，請重新載入頁面。',
    icon: <BugOutlined style={{ color: theme.colors.error }} />
  },
  [ErrorType.TIMEOUT]: {
    title: '請求超時',
    description: '請求處理時間過長，請稍後重試。',
    icon: <ExclamationCircleOutlined style={{ color: '#faad14' }} />
  },
  [ErrorType.NOT_FOUND]: {
    title: '找不到資源',
    description: '您要查找的內容不存在或已被移除。',
    icon: <InfoCircleOutlined style={{ color: '#1890ff' }} />
  },
  [ErrorType.UNKNOWN]: {
    title: '未知錯誤',
    description: '發生了意外錯誤，請稍後重試。',
    icon: <ExclamationCircleOutlined style={{ color: theme.colors.error }} />
  }
};

// 重試配置
interface RetryConfig {
  maxRetries: number;
  delay: number;
  backoff: boolean;
  retryCondition?: (error: ErrorInfo) => boolean;
}

const defaultRetryConfig: RetryConfig = {
  maxRetries: 3,
  delay: 1000,
  backoff: true,
  retryCondition: (error) => [
    ErrorType.NETWORK,
    ErrorType.TIMEOUT,
    ErrorType.SERVER
  ].includes(error.type)
};

// 錯誤處理 Hook
export const useErrorHandler = (config: Partial<RetryConfig> = {}) => {
  const [error, setError] = useState<ErrorInfo | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [retrying, setRetrying] = useState(false);
  
  const retryConfig = { ...defaultRetryConfig, ...config };

  const handleError = useCallback((error: any, context?: any) => {
    let errorInfo: ErrorInfo;
    
    if (error.response) {
      // HTTP 錯誤
      const { status, data } = error.response;
      errorInfo = {
        type: getErrorType(status),
        message: data?.message || error.message || '請求失敗',
        code: status,
        details: data,
        timestamp: new Date(),
        context
      };
    } else if (error.request) {
      // 網絡錯誤
      errorInfo = {
        type: ErrorType.NETWORK,
        message: '網絡連接失敗',
        timestamp: new Date(),
        context
      };
    } else {
      // 其他錯誤
      errorInfo = {
        type: ErrorType.CLIENT,
        message: error.message || '應用程序錯誤',
        timestamp: new Date(),
        context
      };
    }
    
    setError(errorInfo);
    
    // 發送錯誤報告
    reportError(errorInfo);
    
    return errorInfo;
  }, []);

  const retry = useCallback(async (retryFunction?: () => Promise<any>) => {
    if (!error || retryCount >= retryConfig.maxRetries) {
      return;
    }

    if (retryConfig.retryCondition && !retryConfig.retryCondition(error)) {
      return;
    }

    setRetrying(true);
    const delay = retryConfig.backoff 
      ? retryConfig.delay * Math.pow(2, retryCount)
      : retryConfig.delay;
    
    try {
      await new Promise(resolve => setTimeout(resolve, delay));
      
      if (retryFunction) {
        await retryFunction();
        clearError();
      } else {
        window.location.reload();
      }
    } catch (retryError) {
      setRetryCount(prev => prev + 1);
      handleError(retryError);
    } finally {
      setRetrying(false);
    }
  }, [error, retryCount, retryConfig, handleError]);

  const clearError = useCallback(() => {
    setError(null);
    setRetryCount(0);
  }, []);

  return {
    error,
    retryCount,
    retrying,
    handleError,
    retry,
    clearError,
    canRetry: error && retryCount < retryConfig.maxRetries && 
              (!retryConfig.retryCondition || retryConfig.retryCondition(error))
  };
};

// 錯誤類型判斷
const getErrorType = (statusCode: number): ErrorType => {
  if (statusCode >= 500) return ErrorType.SERVER;
  if (statusCode === 404) return ErrorType.NOT_FOUND;
  if (statusCode === 401) return ErrorType.AUTHENTICATION;
  if (statusCode === 403) return ErrorType.AUTHORIZATION;
  if (statusCode >= 400) return ErrorType.VALIDATION;
  return ErrorType.UNKNOWN;
};

// 錯誤報告
const reportError = (errorInfo: ErrorInfo) => {
  if (process.env.NODE_ENV === 'development') {
    console.error('Error reported:', errorInfo);
  }
  
  // 發送到錯誤監控服務
  try {
    // 這裡可以集成 Sentry 或其他錯誤監控服務
    // window.Sentry?.captureException(errorInfo);
  } catch (e) {
    console.warn('Failed to report error:', e);
  }
};

// 錯誤顯示組件
interface ErrorDisplayProps {
  error: ErrorInfo;
  onRetry?: () => void;
  onDismiss?: () => void;
  onGoHome?: () => void;
  retrying?: boolean;
  retryCount?: number;
  maxRetries?: number;
  showDetails?: boolean;
  inline?: boolean;
  fullscreen?: boolean;
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({
  error,
  onRetry,
  onDismiss,
  onGoHome,
  retrying = false,
  retryCount = 0,
  maxRetries = 3,
  showDetails = false,
  inline = false,
  fullscreen = false
}) => {
  const { isMobile } = useEnhancedResponsive();
  const [showDetailModal, setShowDetailModal] = useState(false);
  
  const errorConfig = errorMessages[error.type] || errorMessages[ErrorType.UNKNOWN];
  const canRetry = onRetry && retryCount < maxRetries;

  const renderActions = () => (
    <ErrorActions>
      {canRetry && (
        <Button 
          type="primary"
          icon={<ReloadOutlined />}
          loading={retrying}
          onClick={onRetry}
          size={isMobile ? 'large' : 'middle'}
        >
          重試 {retryCount > 0 && `(${retryCount}/${maxRetries})`}
        </Button>
      )}
      
      {onGoHome && (
        <Button 
          icon={<HomeOutlined />}
          onClick={onGoHome}
          size={isMobile ? 'large' : 'middle'}
        >
          返回首頁
        </Button>
      )}
      
      {onDismiss && (
        <Button 
          onClick={onDismiss}
          size={isMobile ? 'large' : 'middle'}
        >
          關閉
        </Button>
      )}
      
      {showDetails && (
        <Button 
          type="text"
          onClick={() => setShowDetailModal(true)}
          size={isMobile ? 'large' : 'middle'}
        >
          查看詳情
        </Button>
      )}
    </ErrorActions>
  );

  if (inline) {
    return (
      <Alert
        type="error"
        showIcon
        message={errorConfig.title}
        description={errorConfig.description}
        action={renderActions()}
        closable={!!onDismiss}
        onClose={onDismiss}
      />
    );
  }

  const content = (
    <ErrorCard severity="error">
      <Result
        icon={errorConfig.icon}
        title={errorConfig.title}
        subTitle={
          <Space direction="vertical" size="small">
            <Text>{errorConfig.description}</Text>
            {error.code && (
              <Text type="secondary" style={{ fontSize: '12px' }}>
                錯誤代碼: {error.code}
              </Text>
            )}
            {retryCount > 0 && (
              <Text type="warning" style={{ fontSize: '12px' }}>
                已重試 {retryCount} 次
              </Text>
            )}
          </Space>
        }
        extra={renderActions()}
      />
      
      <Modal
        title="錯誤詳情"
        open={showDetailModal}
        onCancel={() => setShowDetailModal(false)}
        footer={[
          <Button key="close" onClick={() => setShowDetailModal(false)}>
            關閉
          </Button>
        ]}
        width={isMobile ? '90%' : 600}
      >
        <ErrorDetails>
          <Paragraph>
            <Text strong>錯誤類型:</Text> {error.type}
          </Paragraph>
          <Paragraph>
            <Text strong>錯誤信息:</Text> {error.message}
          </Paragraph>
          <Paragraph>
            <Text strong>發生時間:</Text> {error.timestamp.toLocaleString()}
          </Paragraph>
          {error.code && (
            <Paragraph>
              <Text strong>錯誤代碼:</Text> {error.code}
            </Paragraph>
          )}
          {error.context && (
            <Paragraph>
              <Text strong>上下文:</Text>
              <pre style={{ 
                fontSize: '12px', 
                backgroundColor: '#f5f5f5',
                padding: '8px',
                borderRadius: '4px',
                marginTop: '8px'
              }}>
                {JSON.stringify(error.context, null, 2)}
              </pre>
            </Paragraph>
          )}
        </ErrorDetails>
      </Modal>
    </ErrorCard>
  );

  return fullscreen ? (
    <ErrorContainer fullscreen>
      {content}
    </ErrorContainer>
  ) : content;
};

// 全局錯誤通知
export const showErrorNotification = (error: ErrorInfo, options?: {
  duration?: number;
  retry?: () => void;
}) => {
  const errorConfig = errorMessages[error.type] || errorMessages[ErrorType.UNKNOWN];
  
  notification.error({
    message: errorConfig.title,
    description: errorConfig.description,
    duration: options?.duration || 4.5,
    btn: options?.retry ? (
      <Button type="primary" size="small" onClick={options.retry}>
        重試
      </Button>
    ) : undefined
  });
};

// 輕量級錯誤消息
export const showErrorMessage = (error: ErrorInfo) => {
  const errorConfig = errorMessages[error.type] || errorMessages[ErrorType.UNKNOWN];
  message.error(errorConfig.description);
};

// 錯誤邊界增強版本
interface EnhancedErrorBoundaryProps {
  children: ReactNode;
  fallback?: (error: ErrorInfo, retry: () => void) => ReactNode;
  onError?: (error: ErrorInfo) => void;
  enableRetry?: boolean;
  showDetails?: boolean;
  inline?: boolean;
}

interface EnhancedErrorBoundaryState {
  error: ErrorInfo | null;
  retryCount: number;
}

export class EnhancedErrorBoundary extends React.Component<
  EnhancedErrorBoundaryProps,
  EnhancedErrorBoundaryState
> {
  constructor(props: EnhancedErrorBoundaryProps) {
    super(props);
    this.state = {
      error: null,
      retryCount: 0
    };
  }

  static getDerivedStateFromError(error: Error): Partial<EnhancedErrorBoundaryState> {
    return {
      error: {
        type: ErrorType.CLIENT,
        message: error.message,
        timestamp: new Date(),
        context: {
          component: error.name,
          url: window.location.href
        }
      }
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    const enhancedError: ErrorInfo = {
      type: ErrorType.CLIENT,
      message: error.message,
      timestamp: new Date(),
      details: {
        stack: error.stack,
        componentStack: errorInfo.componentStack
      },
      context: {
        component: error.name,
        url: window.location.href
      }
    };

    this.setState({ error: enhancedError });
    
    if (this.props.onError) {
      this.props.onError(enhancedError);
    }

    reportError(enhancedError);
  }

  retry = () => {
    this.setState(prev => ({
      error: null,
      retryCount: prev.retryCount + 1
    }));
  };

  render() {
    if (this.state.error) {
      if (this.props.fallback) {
        return this.props.fallback(this.state.error, this.retry);
      }

      return (
        <ErrorDisplay
          error={this.state.error}
          onRetry={this.props.enableRetry ? this.retry : undefined}
          onGoHome={() => window.location.href = '/dashboard'}
          retryCount={this.state.retryCount}
          showDetails={this.props.showDetails}
          inline={this.props.inline}
          fullscreen={!this.props.inline}
        />
      );
    }

    return this.props.children;
  }
}

// HOC 包裝器
export const withErrorHandler = <P extends object>(
  Component: React.ComponentType<P>,
  options?: Omit<EnhancedErrorBoundaryProps, 'children'>
) => {
  const WrappedComponent = (props: P) => (
    <EnhancedErrorBoundary {...options}>
      <Component {...props} />
    </EnhancedErrorBoundary>
  );

  WrappedComponent.displayName = `withErrorHandler(${Component.displayName || Component.name})`;
  return WrappedComponent;
};

export default {
  ErrorDisplay,
  EnhancedErrorBoundary,
  useErrorHandler,
  showErrorNotification,
  showErrorMessage,
  withErrorHandler,
  ErrorType
};
