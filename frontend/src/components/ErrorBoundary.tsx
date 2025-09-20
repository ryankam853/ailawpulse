import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Result, Button } from 'antd';
import { ReloadOutlined, HomeOutlined } from '@ant-design/icons';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
}

/**
 * 錯誤邊界組件 - 用於捕獲和處理 React 組件樹中的錯誤
 * 特別適用於法律系統中需要高穩定性的場景
 */
export class ErrorBoundary extends Component<Props, State> {
  static displayName = 'ErrorBoundary';
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    // 更新狀態以顯示錯誤 UI
    return { 
      hasError: true,
      error 
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // 記錄錯誤信息，用於調試和監控
    console.error('🚨 ErrorBoundary 捕獲到錯誤:', {
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack
      },
      errorInfo: {
        componentStack: errorInfo.componentStack
      },
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href
    });

    // 在生產環境中，這裡可以發送錯誤報告到監控服務
    if (process.env.NODE_ENV === 'production') {
      // 發送錯誤報告到監控服務（如 Sentry）
      // this.reportError(error, errorInfo);
    }

    this.setState({ error, errorInfo });
  }

  private handleReload = () => {
    // 重新加載頁面
    window.location.reload();
  };

  private handleGoHome = () => {
    // 返回首頁
    window.location.href = '/dashboard';
  };

  private handleRetry = () => {
    // 重置錯誤狀態，嘗試重新渲染
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  render() {
    if (this.state.hasError) {
      // 如果提供了自定義錯誤 UI，使用它
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // 默認錯誤 UI
      return (
        <div style={{ padding: '50px', textAlign: 'center' }}>
          <Result
            status="error"
            title="系統出現錯誤"
            subTitle="很抱歉，系統遇到了意外錯誤。這可能是由於數據格式問題或網絡連接異常導致的。"
            extra={[
              <Button 
                key="retry" 
                type="primary" 
                icon={<ReloadOutlined />}
                onClick={this.handleRetry}
              >
                重試
              </Button>,
              <Button 
                key="reload" 
                icon={<ReloadOutlined />}
                onClick={this.handleReload}
              >
                重新加載頁面
              </Button>,
              <Button 
                key="home" 
                icon={<HomeOutlined />}
                onClick={this.handleGoHome}
              >
                返回首頁
              </Button>
            ]}
          >
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <div style={{ 
                marginTop: '20px', 
                padding: '20px', 
                backgroundColor: '#f5f5f5', 
                borderRadius: '4px',
                textAlign: 'left'
              }}>
                <h4>開發調試信息：</h4>
                <pre style={{ 
                  fontSize: '12px', 
                  color: '#d32f2f',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word'
                }}>
                  {this.state.error.name}: {this.state.error.message}
                  {this.state.error.stack && '\n\n' + this.state.error.stack}
                </pre>
                {this.state.errorInfo && (
                  <details style={{ marginTop: '10px' }}>
                    <summary>組件堆棧</summary>
                    <pre style={{ 
                      fontSize: '11px', 
                      color: '#666',
                      whiteSpace: 'pre-wrap'
                    }}>
                      {this.state.errorInfo.componentStack}
                    </pre>
                  </details>
                )}
              </div>
            )}
          </Result>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * 高階組件版本的錯誤邊界
 */
export const withErrorBoundary = <P extends object>(
  Component: React.ComponentType<P>,
  fallback?: ReactNode
) => {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary fallback={fallback}>
      <Component {...props} />
    </ErrorBoundary>
  );
  
  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name || 'Component'})`;
  
  return WrappedComponent;
};

export default ErrorBoundary;
