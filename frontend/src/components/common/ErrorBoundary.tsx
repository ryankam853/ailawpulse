import React, { Component, ReactNode } from 'react';
import { Result, Button, Typography, Card } from 'antd';
import { WarningOutlined, ReloadOutlined, HomeOutlined } from '@ant-design/icons';
import styled from 'styled-components';
import { theme } from '../../styles/theme';

const { Paragraph, Text } = Typography;

const ErrorContainer = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${theme.colors.background.light};
  padding: ${theme.spacing.lg};
`;

const ErrorCard = styled(Card)`
  max-width: 600px;
  box-shadow: ${theme.shadows.large};
  border-radius: ${theme.borderRadius.large};
`;

const ErrorDetails = styled.div`
  margin-top: ${theme.spacing.md};
  padding: ${theme.spacing.md};
  background: #f5f5f5;
  border-radius: ${theme.borderRadius.medium};
  border-left: 4px solid ${theme.colors.error};
`;

const ActionButtons = styled.div`
  display: flex;
  gap: ${theme.spacing.sm};
  margin-top: ${theme.spacing.md};
  justify-content: center;
  flex-wrap: wrap;
`;

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
  showErrorDetails?: boolean;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
  eventId?: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error,
      errorInfo: null,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    if (process.env.NODE_ENV === 'development') {
      console.error('錯誤邊界捕獲到錯誤:', error, errorInfo);
    }
    
    this.setState({
      error,
      errorInfo,
    });

    // 呼叫自定義錯誤處理
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // 發送錯誤到監控服務（如果配置了）
    this.reportError(error, errorInfo);
  }

  private reportError = (error: Error, errorInfo: React.ErrorInfo) => {
    // 可以在這裡集成錯誤監控服務（如 Sentry）
    try {
      const errorData = {
        message: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack,
        timestamp: new Date().toISOString(),
        url: window.location.href,
        userAgent: navigator.userAgent,
      };
      
      // 發送到後端或第三方錯誤監控服務
      if (process.env.NODE_ENV === 'development') {
        console.error('錯誤報告:', errorData);
      }
    } catch (reportError) {
      if (process.env.NODE_ENV === 'development') {
        console.error('錯誤報告失敗:', reportError);
      }
    }
  };

  private handleReload = () => {
    window.location.reload();
  };

  private handleGoHome = () => {
    window.location.href = '/dashboard';
  };

  private handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  render() {
    if (this.state.hasError) {
      // 如果提供了自定義 fallback，使用它
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const { error, errorInfo } = this.state;
      const { showErrorDetails = false } = this.props;

      return (
        <ErrorContainer>
          <ErrorCard>
            <Result
              status="error"
              icon={<WarningOutlined style={{ color: theme.colors.error }} />}
              title="頁面出現錯誤"
              subTitle="抱歉，頁面發生了意外錯誤。請嘗試重新載入頁面或聯繫系統管理員。"
              extra={
                <div>
                  <ActionButtons>
                    <Button 
                      type="primary" 
                      icon={<ReloadOutlined />}
                      onClick={this.handleReload}
                    >
                      重新載入頁面
                    </Button>
                    <Button 
                      icon={<HomeOutlined />}
                      onClick={this.handleGoHome}
                    >
                      返回首頁
                    </Button>
                    <Button 
                      onClick={this.handleRetry}
                    >
                      重試
                    </Button>
                  </ActionButtons>

                  {showErrorDetails && error && (
                    <ErrorDetails>
                      <Text strong>錯誤詳情:</Text>
                      <Paragraph style={{ marginTop: 8 }}>
                        <Text code>{error.message}</Text>
                      </Paragraph>
                      
                      {errorInfo && (
                        <details style={{ marginTop: 12 }}>
                          <summary style={{ cursor: 'pointer', marginBottom: 8 }}>
                            <Text type="secondary">查看技術詳情</Text>
                          </summary>
                          <pre style={{ 
                            fontSize: '12px', 
                            overflow: 'auto',
                            backgroundColor: '#fff',
                            padding: 12,
                            border: '1px solid #d9d9d9',
                            borderRadius: 4
                          }}>
                            {error.stack}
                            {'\n\n'}
                            {errorInfo.componentStack}
                          </pre>
                        </details>
                      )}
                    </ErrorDetails>
                  )}
                </div>
              }
            />
          </ErrorCard>
        </ErrorContainer>
      );
    }

    return this.props.children;
  }
}

// Higher-Order Component 包裝器
export const withErrorBoundary = <P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Omit<ErrorBoundaryProps, 'children'>
) => {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary {...errorBoundaryProps}>
      <Component {...props} />
    </ErrorBoundary>
  );

  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`;
  return WrappedComponent;
};

export default ErrorBoundary;
