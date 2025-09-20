import React, { ReactNode, useState, useEffect } from 'react';
import { Table, Card, Form, Row, Col, Drawer, Button, Space, Grid } from 'antd';
import { MoreOutlined, FilterOutlined } from '@ant-design/icons';
import styled from 'styled-components';
import { theme } from '../../styles/theme';

const { useBreakpoint } = Grid;

// 增強的斷點系統
export const enhancedBreakpoints = {
  xs: 0,
  sm: 576,
  md: 768,
  lg: 992,
  xl: 1200,
  xxl: 1600,
  xxxl: 1920
} as const;

// 響應式媒體查詢幫助函數
export const createMediaQuery = {
  up: (size: keyof typeof enhancedBreakpoints) => 
    `@media (min-width: ${enhancedBreakpoints[size]}px)`,
  down: (size: keyof typeof enhancedBreakpoints) => 
    `@media (max-width: ${enhancedBreakpoints[size] - 1}px)`,
  between: (min: keyof typeof enhancedBreakpoints, max: keyof typeof enhancedBreakpoints) =>
    `@media (min-width: ${enhancedBreakpoints[min]}px) and (max-width: ${enhancedBreakpoints[max] - 1}px)`,
  only: (size: keyof typeof enhancedBreakpoints) => {
    const keys = Object.keys(enhancedBreakpoints) as (keyof typeof enhancedBreakpoints)[];
    const currentIndex = keys.indexOf(size);
    const nextSize = keys[currentIndex + 1];
    if (nextSize) {
      return `@media (min-width: ${enhancedBreakpoints[size]}px) and (max-width: ${enhancedBreakpoints[nextSize] - 1}px)`;
    }
    return `@media (min-width: ${enhancedBreakpoints[size]}px)`;
  }
};

// 響應式容器組件
const ResponsiveContainer = styled.div<{
  padding?: 'none' | 'small' | 'medium' | 'large';
  maxWidth?: string;
  centered?: boolean;
}>`
  width: 100%;
  ${props => props.maxWidth && `max-width: ${props.maxWidth};`}
  ${props => props.centered && 'margin: 0 auto;'}
  
  padding: ${props => {
    switch (props.padding) {
      case 'none': return '0';
      case 'small': return `${theme.spacing.sm}`;
      case 'large': return `${theme.spacing.xl}`;
      case 'medium':
      default: return `${theme.spacing.lg}`;
    }
  }};

  ${createMediaQuery.down('md')} {
    padding: ${props => {
      switch (props.padding) {
        case 'none': return '0';
        case 'small': return `${theme.spacing.xs}`;
        case 'large': return `${theme.spacing.lg}`;
        case 'medium':
        default: return `${theme.spacing.md}`;
      }
    }};
  }

  ${createMediaQuery.down('sm')} {
    padding: ${props => {
      switch (props.padding) {
        case 'none': return '0';
        case 'small': return `${theme.spacing.xs}`;
        case 'large': return `${theme.spacing.md}`;
        case 'medium':
        default: return `${theme.spacing.sm}`;
      }
    }};
  }
`;

// 響應式網格系統
const ResponsiveGrid = styled.div<{
  columns: { xs?: number; sm?: number; md?: number; lg?: number; xl?: number; xxl?: number };
  gap?: string;
  alignItems?: string;
}>`
  display: grid;
  gap: ${props => props.gap || theme.spacing.md};
  align-items: ${props => props.alignItems || 'stretch'};
  
  grid-template-columns: repeat(${props => props.columns.xxl || props.columns.xl || props.columns.lg || props.columns.md || props.columns.sm || props.columns.xs || 1}, 1fr);
  
  ${createMediaQuery.down('xxl')} {
    grid-template-columns: repeat(${props => props.columns.xl || props.columns.lg || props.columns.md || props.columns.sm || props.columns.xs || 1}, 1fr);
  }
  
  ${createMediaQuery.down('xl')} {
    grid-template-columns: repeat(${props => props.columns.lg || props.columns.md || props.columns.sm || props.columns.xs || 1}, 1fr);
  }
  
  ${createMediaQuery.down('lg')} {
    grid-template-columns: repeat(${props => props.columns.md || props.columns.sm || props.columns.xs || 1}, 1fr);
  }
  
  ${createMediaQuery.down('md')} {
    grid-template-columns: repeat(${props => props.columns.sm || props.columns.xs || 1}, 1fr);
    gap: ${theme.spacing.sm};
  }
  
  ${createMediaQuery.down('sm')} {
    grid-template-columns: repeat(${props => props.columns.xs || 1}, 1fr);
    gap: ${theme.spacing.xs};
  }
`;

// 響應式卡片組件
const ResponsiveCard = styled(Card)<{ mobileFullWidth?: boolean }>`
  height: 100%;
  transition: all 0.3s ease;
  
  &:hover {
    box-shadow: ${theme.shadows.large};
    transform: translateY(-2px);
  }

  .ant-card-body {
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  ${createMediaQuery.down('md')} {
    ${props => props.mobileFullWidth && `
      margin: 0 -${theme.spacing.md};
      border-radius: 0;
      border-left: none;
      border-right: none;
    `}
  }

  ${createMediaQuery.down('sm')} {
    .ant-card-body {
      padding: ${theme.spacing.sm};
    }
    
    .ant-card-head {
      padding: 0 ${theme.spacing.sm};
      min-height: 48px;
      
      .ant-card-head-title {
        padding: ${theme.spacing.sm} 0;
        font-size: ${theme.typography.fontSize.md};
      }
    }
  }
`;

// 增強的響應式 Hook
export const useEnhancedResponsive = () => {
  const screens = useBreakpoint();
  const [screenSize, setScreenSize] = useState<keyof typeof enhancedBreakpoints>('md');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');

  useEffect(() => {
    const updateScreenSize = () => {
      const width = window.innerWidth;
      if (width >= enhancedBreakpoints.xxxl) setScreenSize('xxxl');
      else if (width >= enhancedBreakpoints.xxl) setScreenSize('xxl');
      else if (width >= enhancedBreakpoints.xl) setScreenSize('xl');
      else if (width >= enhancedBreakpoints.lg) setScreenSize('lg');
      else if (width >= enhancedBreakpoints.md) setScreenSize('md');
      else if (width >= enhancedBreakpoints.sm) setScreenSize('sm');
      else setScreenSize('xs');

      setOrientation(window.innerHeight > window.innerWidth ? 'portrait' : 'landscape');
    };

    updateScreenSize();
    window.addEventListener('resize', updateScreenSize);
    return () => window.removeEventListener('resize', updateScreenSize);
  }, []);

  return {
    // 基本響應式狀態
    isMobile: screenSize === 'xs' || screenSize === 'sm',
    isTablet: screenSize === 'md',
    isDesktop: screenSize === 'lg' || screenSize === 'xl',
    isLargeDesktop: screenSize === 'xxl' || screenSize === 'xxxl',
    
    // 詳細斷點
    isXs: screenSize === 'xs',
    isSm: screenSize === 'sm',
    isMd: screenSize === 'md',
    isLg: screenSize === 'lg',
    isXl: screenSize === 'xl',
    isXxl: screenSize === 'xxl',
    isXxxl: screenSize === 'xxxl',
    
    // 屏幕信息
    screenSize,
    orientation,
    screens,
    
    // 工具函數
    matchesUp: (size: keyof typeof enhancedBreakpoints) => 
      enhancedBreakpoints[screenSize] >= enhancedBreakpoints[size],
    matchesDown: (size: keyof typeof enhancedBreakpoints) => 
      enhancedBreakpoints[screenSize] <= enhancedBreakpoints[size],
    matchesOnly: (size: keyof typeof enhancedBreakpoints) => screenSize === size,
    
    // 動態響應式值
    getValue: function<T>(values: Partial<Record<keyof typeof enhancedBreakpoints, T>>): T | undefined {
      const keys = Object.keys(enhancedBreakpoints).reverse() as (keyof typeof enhancedBreakpoints)[];
      for (const key of keys) {
        if (enhancedBreakpoints[screenSize] >= enhancedBreakpoints[key] && values[key] !== undefined) {
          return values[key];
        }
      }
      return undefined;
    }
  };
};

// 響應式表格組件
interface ResponsiveTableProps {
  columns: any[];
  dataSource: any[];
  loading?: boolean;
  pagination?: any;
  onRow?: (record: any) => any;
  expandable?: any;
  mobileCardRender?: (record: any) => ReactNode;
  size?: 'small' | 'middle' | 'large';
  rowKey?: string | ((record: any) => string);
  rowSelection?: any;
}

export const ResponsiveTable: React.FC<ResponsiveTableProps> = ({
  columns,
  dataSource,
  loading = false,
  pagination,
  onRow,
  expandable,
  mobileCardRender,
  size = 'middle',
  rowKey,
  rowSelection
}) => {
  const { isMobile } = useEnhancedResponsive();

  // 移動端卡片渲染
  if (isMobile && mobileCardRender) {
    return (
      <Space direction="vertical" size="small" style={{ width: '100%' }}>
        {dataSource.map((record, index) => (
          <ResponsiveCard key={record.key || index} size="small" mobileFullWidth>
            {mobileCardRender(record)}
          </ResponsiveCard>
        ))}
      </Space>
    );
  }

  // 桌面端表格
  const responsiveColumns = columns.map(col => ({
    ...col,
    ...(isMobile && {
      width: col.key === 'actions' ? 60 : undefined,
      render: col.key === 'actions' 
        ? (text: any, record: any) => (
            <Button 
              type="text" 
              icon={<MoreOutlined />} 
              onClick={(e) => {
                e.stopPropagation();
                // Handle mobile actions
              }}
            />
          )
        : col.render
    })
  }));

  return (
    <Table
      columns={responsiveColumns}
      dataSource={dataSource}
      loading={loading}
      pagination={isMobile ? { ...pagination, simple: true, size: 'small' } : pagination}
      onRow={onRow}
      expandable={expandable}
      size={isMobile ? 'small' : size}
      scroll={isMobile ? { x: 'max-content' } : undefined}
      rowKey={rowKey}
      rowSelection={rowSelection}
    />
  );
};

// 響應式表單組件
interface ResponsiveFormProps {
  children: ReactNode;
  form?: any;
  layout?: 'horizontal' | 'vertical' | 'inline';
  onFinish?: (values: any) => void;
  className?: string;
}

export const ResponsiveForm: React.FC<ResponsiveFormProps> = ({
  children,
  form,
  layout,
  onFinish,
  className
}) => {
  const { isMobile } = useEnhancedResponsive();
  
  return (
    <Form
      form={form}
      layout={isMobile ? 'vertical' : layout}
      onFinish={onFinish}
      className={className}
      size={isMobile ? 'large' : 'middle'}
    >
      {children}
    </Form>
  );
};

// 響應式操作按鈕組
interface ResponsiveActionsProps {
  actions: Array<{
    key: string;
    label: string;
    icon?: ReactNode;
    onClick: () => void;
    type?: 'primary' | 'default' | 'dashed' | 'text' | 'link';
    danger?: boolean;
    loading?: boolean;
  }>;
  mobileCollapse?: boolean;
  maxVisibleActions?: number;
}

export const ResponsiveActions: React.FC<ResponsiveActionsProps> = ({
  actions,
  mobileCollapse = true,
  maxVisibleActions = 2
}) => {
  const { isMobile } = useEnhancedResponsive();
  const [drawerOpen, setDrawerOpen] = useState(false);

  if (!isMobile || !mobileCollapse || actions.length <= maxVisibleActions) {
    return (
      <Space wrap>
        {actions.map(action => (
          <Button
            key={action.key}
            type={action.type}
            icon={action.icon}
            onClick={action.onClick}
            danger={action.danger}
            loading={action.loading}
            size={isMobile ? 'large' : 'middle'}
          >
            {action.label}
          </Button>
        ))}
      </Space>
    );
  }

  const visibleActions = actions.slice(0, maxVisibleActions);
  const hiddenActions = actions.slice(maxVisibleActions);

  return (
    <>
      <Space>
        {visibleActions.map(action => (
          <Button
            key={action.key}
            type={action.type}
            icon={action.icon}
            onClick={action.onClick}
            danger={action.danger}
            loading={action.loading}
            size="large"
          >
            {action.label}
          </Button>
        ))}
        {hiddenActions.length > 0 && (
          <Button
            icon={<MoreOutlined />}
            onClick={() => setDrawerOpen(true)}
            size="large"
          >
            更多
          </Button>
        )}
      </Space>

      <Drawer
        title="更多操作"
        placement="bottom"
        height="auto"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        <Space direction="vertical" style={{ width: '100%' }} size="large">
          {hiddenActions.map(action => (
            <Button
              key={action.key}
              type={action.type}
              icon={action.icon}
              onClick={() => {
                action.onClick();
                setDrawerOpen(false);
              }}
              danger={action.danger}
              loading={action.loading}
              block
              size="large"
            >
              {action.label}
            </Button>
          ))}
        </Space>
      </Drawer>
    </>
  );
};

// 導出的組件和工具
export {
  ResponsiveContainer,
  ResponsiveGrid,
  ResponsiveCard
};

export default {
  Container: ResponsiveContainer,
  Grid: ResponsiveGrid,
  Card: ResponsiveCard,
  Table: ResponsiveTable,
  Form: ResponsiveForm,
  Actions: ResponsiveActions,
  useEnhanced: useEnhancedResponsive,
  breakpoints: enhancedBreakpoints,
  mediaQuery: createMediaQuery
};
