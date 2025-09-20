import React from "react";
import { Layout as AntLayout, Card } from "antd";
import styled from "styled-components";

const { Content } = AntLayout;

const StyledContent = styled(Content)`
  padding: 24px;
  min-height: calc(100vh - 64px);
  background: #f5f5f5;
`;

const PageContainer = styled.div`
  max-width: 100%;
  margin: 0 auto;
`;

const PageHeader = styled.div`
  margin-bottom: 24px;
`;

const PageTitle = styled.h1`
  margin: 0 0 8px 0;
  font-size: 24px;
  font-weight: 600;
  color: #262626;
`;

const PageSubtitle = styled.p`
  margin: 0;
  color: #8c8c8c;
  font-size: 14px;
`;

const PageActions = styled.div`
  margin-top: 16px;
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
`;

export interface BaseLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  fullWidth?: boolean;
}

export const BaseLayout: React.FC<BaseLayoutProps> = ({
  children,
  title,
  subtitle,
  actions,
  fullWidth = false
}) => {
  return (
    <StyledContent>
      <PageContainer>
        {(title || subtitle || actions) && (
          <PageHeader>
            {title && <PageTitle>{title}</PageTitle>}
            {subtitle && <PageSubtitle>{subtitle}</PageSubtitle>}
            {actions && <PageActions>{actions}</PageActions>}
          </PageHeader>
        )}
        {children}
      </PageContainer>
    </StyledContent>
  );
};

export default BaseLayout;
