import React, { ReactNode } from 'react';
import { Card, Breadcrumb, Typography, Space } from 'antd';
import { HomeOutlined } from '@ant-design/icons';
import styled from 'styled-components';
import { theme } from '../../styles/theme';
import { useEnhancedResponsive } from '../common/EnhancedResponsive';
import { EnhancedLoading } from '../common/EnhancedLoadingStates';
import { ErrorDisplay } from '../common/EnhancedErrorHandling';

const { Title } = Typography;

// 統一頁面容器
const PageContainer = styled.div<{ isMobile: boolean }>`
  min-height: 100vh;
  background: ${theme.colors.background.light};
  padding: ${props => props.isMobile ? theme.spacing.md : theme.spacing.xl};
  padding-left: ${props => props.isMobile ? theme.spacing.md : '280px'};
  padding-top: ${props => props.isMobile ? theme.spacing.lg : theme.spacing.xl};
  
  transition: all 0.3s ease;
`;

// 頁面頭部
const PageHeader = styled.div<{ isMobile: boolean }>`
  margin-bottom: ${theme.spacing.xl};
  
  .page-title {
    margin: ${theme.spacing.sm} 0 !important;
    color: ${theme.colors.text.primary};
    font-size: ${props => props.isMobile ? '24px' : '32px'};
    font-weight: 700;
  }
  
  .breadcrumb {
    margin-bottom: ${theme.spacing.md};
  }
`;

// 頁面內容卡片
const PageContent = styled(Card)<{ isMobile: boolean }>`
  border-radius: ${theme.borderRadius.large};
  box-shadow: ${theme.shadows.medium};
  
  .ant-card-body {
    padding: ${props => props.isMobile ? theme.spacing.lg : theme.spacing.xl};
  }
`;

// 頁面操作區域
const PageActions = styled.div<{ isMobile: boolean }>`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${theme.spacing.lg};
  gap: ${theme.spacing.md};
  
  ${props => props.isMobile && `
    flex-direction: column;
    align-items: stretch;
    
    .actions-left,
    .actions-right {
      width: 100%;
      display: flex;
      justify-content: center;
    }
  `}
`;

interface UnifiedPageLayoutProps {
  title: string;
  subtitle?: string;
  breadcrumbItems?: Array<{
    title: string;
    href?: string;
    icon?: ReactNode;
  }>;
  actions?: ReactNode;
  loading?: boolean;
  error?: any;
  onRetry?: () => void;
  children: ReactNode;
  fullWidth?: boolean;
  noPadding?: boolean;
}

export const UnifiedPageLayout: React.FC<UnifiedPageLayoutProps> = ({
  title,
  subtitle,
  breadcrumbItems = [{ title: '首頁', href: '/dashboard', icon: <HomeOutlined /> }],
  actions,
  loading = false,
  error = null,
  onRetry,
  children,
  fullWidth = false,
  noPadding = false
}) => {
  const { isMobile } = useEnhancedResponsive();

  // 構建麵包屑項目
  const breadcrumbData = [
    ...breadcrumbItems,
    { title }
  ];

  // 如果有錯誤，顯示錯誤頁面
  if (error) {
    return (
      <PageContainer isMobile={isMobile}>
        <ErrorDisplay
          error={error}
          onRetry={onRetry}
          onGoHome={() => window.location.href = '/dashboard'}
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer isMobile={isMobile}>
      {/* 頁面頭部 */}
      <PageHeader isMobile={isMobile}>
        <Breadcrumb className="breadcrumb">
          {breadcrumbData.map((item, index) => (
            <Breadcrumb.Item key={index} href={item.href}>
              {item.icon && <span style={{ marginRight: '4px' }}>{item.icon}</span>}
              {item.title}
            </Breadcrumb.Item>
          ))}
        </Breadcrumb>
        
        <Title className="page-title" level={1}>
          {title}
        </Title>
        
        {subtitle && (
          <Typography.Text type="secondary" style={{ fontSize: '16px' }}>
            {subtitle}
          </Typography.Text>
        )}
      </PageHeader>

      {/* 頁面操作區域 */}
      {actions && (
        <PageActions isMobile={isMobile}>
          {actions}
        </PageActions>
      )}

      {/* 頁面內容 */}
      {fullWidth ? (
        <div style={{ padding: noPadding ? 0 : undefined }}>
          {loading ? (
            <EnhancedLoading
              type="skeleton"
              skeletonType="card"
              skeletonProps={{ rows: 5 }}
            />
          ) : (
            children
          )}
        </div>
      ) : (
        <PageContent isMobile={isMobile} style={{ padding: noPadding ? 0 : undefined }}>
          {loading ? (
            <EnhancedLoading
              type="skeleton"
              skeletonType="card"
              skeletonProps={{ rows: 5 }}
            />
          ) : (
            children
          )}
        </PageContent>
      )}
    </PageContainer>
  );
};

export default UnifiedPageLayout;
