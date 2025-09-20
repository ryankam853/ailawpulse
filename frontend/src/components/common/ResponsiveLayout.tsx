import React, { useState, useEffect, ReactNode } from 'react';
import { Layout as AntLayout, Drawer, Button, Grid } from 'antd';
import { MenuOutlined, CloseOutlined } from '@ant-design/icons';
import styled from 'styled-components';
import { theme } from '../../styles/theme';

const { Header, Sider, Content } = AntLayout;
const { useBreakpoint } = Grid;

// 響應式斷點
export const breakpoints = {
  xs: '480px',
  sm: '576px',
  md: '768px',
  lg: '992px',
  xl: '1200px',
  xxl: '1600px'
};

// 媒體查詢幫助函數
export const mediaQuery = {
  xs: `@media (max-width: ${breakpoints.xs})`,
  sm: `@media (max-width: ${breakpoints.sm})`,
  md: `@media (max-width: ${breakpoints.md})`,
  lg: `@media (max-width: ${breakpoints.lg})`,
  xl: `@media (max-width: ${breakpoints.xl})`,
  above: {
    xs: `@media (min-width: ${breakpoints.xs})`,
    sm: `@media (min-width: ${breakpoints.sm})`,
    md: `@media (min-width: ${breakpoints.md})`,
    lg: `@media (min-width: ${breakpoints.lg})`,
    xl: `@media (min-width: ${breakpoints.xl})`,
    xxl: `@media (min-width: ${breakpoints.xxl})`
  }
};

const StyledLayout = styled(AntLayout)`
  min-height: 100vh;
`;

const StyledHeader = styled(Header)<{ collapsed?: boolean }>`
  background: ${theme.colors.background.dark};
  color: ${theme.colors.text.light};
  padding: 0 ${theme.spacing.lg};
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: ${theme.shadows.small};

  ${mediaQuery.md} {
    padding: 0 ${theme.spacing.md};
  }

  .logo {
    display: flex;
    align-items: center;
    font-size: 20px;
    font-weight: bold;
    color: ${theme.colors.text.light};
    
    ${mediaQuery.sm} {
      font-size: 16px;
    }
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: ${theme.spacing.sm};
  }
`;

const MobileMenuButton = styled(Button)`
  display: none;
  color: ${theme.colors.text.light};
  border: none;
  background: transparent;

  &:hover, &:focus {
    color: ${theme.colors.text.light};
    background: rgba(255, 255, 255, 0.1);
  }

  ${mediaQuery.md} {
    display: flex;
    align-items: center;
    justify-content: center;
  }
`;

const DesktopSider = styled(Sider)<{ collapsed?: boolean }>`
  background: ${theme.colors.background.light};
  box-shadow: ${theme.shadows.small};
  
  ${mediaQuery.md} {
    display: none !important;
  }

  .ant-layout-sider-trigger {
    background: ${theme.colors.primary};
    color: ${theme.colors.text.light};
    
    &:hover {
      background: ${theme.colors.secondary};
    }
  }
`;

const StyledContent = styled(Content)<{ isMobile?: boolean; hasSidebar?: boolean }>`
  margin: ${props => props.hasSidebar && !props.isMobile ? '0 0 0 0' : '0'};
  padding: ${theme.spacing.lg};
  background: ${theme.colors.background.light};
  overflow-y: auto;
  
  ${mediaQuery.md} {
    padding: ${theme.spacing.md};
    margin: 0;
  }
  
  ${mediaQuery.sm} {
    padding: ${theme.spacing.sm};
  }
`;

const MobileDrawer = styled(Drawer)`
  .ant-drawer-body {
    padding: 0;
    background: ${theme.colors.background.light};
  }
  
  .ant-drawer-header {
    background: ${theme.colors.background.dark};
    color: ${theme.colors.text.light};
    border-bottom: 1px solid ${theme.colors.primary}30;
    
    .ant-drawer-title {
      color: ${theme.colors.text.light};
    }
  }
`;

const Container = styled.div<{ maxWidth?: string; centered?: boolean }>`
  width: 100%;
  ${props => props.maxWidth && `max-width: ${props.maxWidth};`}
  ${props => props.centered && `margin: 0 auto;`}
`;

const GridContainer = styled.div<{ 
  columns?: number; 
  gap?: string; 
  minColumnWidth?: string;
}>`
  display: grid;
  grid-template-columns: repeat(
    auto-fit, 
    minmax(${props => props.minColumnWidth || '280px'}, 1fr)
  );
  gap: ${props => props.gap || theme.spacing.lg};
  
  ${mediaQuery.md} {
    grid-template-columns: 1fr;
    gap: ${theme.spacing.md};
  }
`;

const FlexContainer = styled.div<{
  direction?: 'row' | 'column';
  justify?: 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around';
  align?: 'flex-start' | 'center' | 'flex-end' | 'stretch';
  wrap?: boolean;
  gap?: string;
}>`
  display: flex;
  flex-direction: ${props => props.direction || 'row'};
  justify-content: ${props => props.justify || 'flex-start'};
  align-items: ${props => props.align || 'stretch'};
  ${props => props.wrap && 'flex-wrap: wrap;'}
  ${props => props.gap && `gap: ${props.gap};`}
  
  ${mediaQuery.md} {
    ${props => props.direction === 'row' && 'flex-direction: column;'}
  }
`;

interface ResponsiveLayoutProps {
  children: ReactNode;
  sidebar?: ReactNode;
  header?: ReactNode;
  logo?: ReactNode;
  headerActions?: ReactNode;
  title?: string;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
}

export const ResponsiveLayout: React.FC<ResponsiveLayoutProps> = ({
  children,
  sidebar,
  header,
  logo,
  headerActions,
  title = "律師事務所管理系統",
  collapsible = true,
  defaultCollapsed = false
}) => {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const screens = useBreakpoint();
  
  const isMobile = !screens.md;

  useEffect(() => {
    if (isMobile) {
      setMobileDrawerOpen(false);
    }
  }, [isMobile]);

  const handleSiderCollapse = (collapsed: boolean) => {
    setCollapsed(collapsed);
  };

  const handleMobileMenuToggle = () => {
    setMobileDrawerOpen(!mobileDrawerOpen);
  };

  const headerContent = header || (
    <>
      <div className="logo">
        {logo || title}
      </div>
      <div className="header-actions">
        {headerActions}
        {sidebar && isMobile && (
          <MobileMenuButton
            icon={<MenuOutlined />}
            onClick={handleMobileMenuToggle}
          />
        )}
      </div>
    </>
  );

  return (
    <StyledLayout>
      <StyledHeader collapsed={collapsed}>
        {headerContent}
      </StyledHeader>
      
      <AntLayout>
        {sidebar && !isMobile && (
          <DesktopSider
            collapsible={collapsible}
            collapsed={collapsed}
            onCollapse={handleSiderCollapse}
            width={240}
            collapsedWidth={80}
          >
            {sidebar}
          </DesktopSider>
        )}
        
        <StyledContent 
          isMobile={isMobile} 
          hasSidebar={!!sidebar}
        >
          {children}
        </StyledContent>
        
        {sidebar && isMobile && (
          <MobileDrawer
            title={title}
            placement="left"
            open={mobileDrawerOpen}
            onClose={() => setMobileDrawerOpen(false)}
            width={280}
            closeIcon={<CloseOutlined style={{ color: theme.colors.text.light }} />}
          >
            {sidebar}
          </MobileDrawer>
        )}
      </AntLayout>
    </StyledLayout>
  );
};

// 響應式容器組件
export const ResponsiveContainer: React.FC<{
  children: ReactNode;
  maxWidth?: string;
  centered?: boolean;
}> = ({ children, maxWidth, centered = true }) => (
  <Container maxWidth={maxWidth} centered={centered}>
    {children}
  </Container>
);

// 響應式網格組件
export const ResponsiveGrid: React.FC<{
  children: ReactNode;
  columns?: number;
  gap?: string;
  minColumnWidth?: string;
}> = ({ children, columns, gap, minColumnWidth }) => (
  <GridContainer 
    columns={columns} 
    gap={gap} 
    minColumnWidth={minColumnWidth}
  >
    {children}
  </GridContainer>
);

// 響應式 Flex 組件
export const ResponsiveFlex: React.FC<{
  children: ReactNode;
  direction?: 'row' | 'column';
  justify?: 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around';
  align?: 'flex-start' | 'center' | 'flex-end' | 'stretch';
  wrap?: boolean;
  gap?: string;
}> = ({ children, direction, justify, align, wrap, gap }) => (
  <FlexContainer
    direction={direction}
    justify={justify}
    align={align}
    wrap={wrap}
    gap={gap}
  >
    {children}
  </FlexContainer>
);

// Hook: 響應式狀態管理
export const useResponsive = () => {
  const screens = useBreakpoint();
  
  return {
    isMobile: !screens.md,
    isTablet: screens.md && !screens.lg,
    isDesktop: screens.lg,
    isLargeDesktop: screens.xl,
    screens,
    breakpoints
  };
};

export default ResponsiveLayout;
