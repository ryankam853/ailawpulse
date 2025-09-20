import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhTW from 'antd/locale/zh_TW';
import ErrorBoundary from './ErrorBoundary';
import { PageLoading } from './LoadingSpinner';
import { allRoutes } from '../../config/routes';

// 自定義 Suspense 包裝器，帶有錯誤邊界
interface SuspenseWrapperProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

const SuspenseWrapper: React.FC<SuspenseWrapperProps> = ({ 
  children, 
  fallback = <PageLoading /> 
}) => (
  <ErrorBoundary>
    <Suspense fallback={fallback}>
      {children}
    </Suspense>
  </ErrorBoundary>
);

// 路由錯誤邊界
const RouteErrorBoundary: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ErrorBoundary
    onError={(error, errorInfo) => {
      if (process.env.NODE_ENV === 'development') {
        console.error('路由錯誤:', error);
        console.error('錯誤資訊:', errorInfo);
      }
      
      // 發送錯誤報告到監控服務
      if (process.env.NODE_ENV === 'production') {
        // TODO: 集成錯誤監控服務 (如 Sentry)
      }
    }}
    showErrorDetails={process.env.NODE_ENV === 'development'}
  >
    {children}
  </ErrorBoundary>
);

// 主要路由組件
export const AppRouter: React.FC = () => {
  return (
    <ConfigProvider locale={zhTW}>
      <div style={{ position: 'relative', minHeight: '100vh' }}>
        <RouteErrorBoundary>
          <Router>
            <SuspenseWrapper>
              <Routes>
                {allRoutes.map((route, index) => (
                  <Route
                    key={route.path || index}
                    path={route.path}
                    element={
                      <SuspenseWrapper>
                        {route.element}
                      </SuspenseWrapper>
                    }
                  />
                ))}
              </Routes>
            </SuspenseWrapper>
          </Router>
        </RouteErrorBoundary>
      </div>
    </ConfigProvider>
  );
};

export default AppRouter;
