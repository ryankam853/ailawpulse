import React, { useState, useMemo, useCallback } from "react";
import { 
  Table, 
  TableProps, 
  Empty, 
  Input, 
  Button, 
  Space, 
  Dropdown, 
  Menu, 
  Tooltip, 
  Card,
  Row,
  Col,
  Tag,
  Typography
} from "antd";
import { 
  SearchOutlined, 
  FilterOutlined, 
  ExportOutlined,
  ReloadOutlined,
  SettingOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined
} from "@ant-design/icons";
import styled from "styled-components";
import { theme } from "../../styles/theme";
import { TableLoading } from './LoadingSpinner';

const { Search } = Input;
const { Text } = Typography;

const TableContainer = styled(Card)<{ isFullscreen?: boolean }>`
  ${props => props.isFullscreen ? `
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    z-index: 1000;
    border-radius: 0;
  ` : `
    border-radius: ${theme.borderRadius.large};
  `}
  
  .ant-card-body {
    padding: 0;
  }
`;

const TableHeader = styled.div`
  padding: ${theme.spacing.md} ${theme.spacing.lg};
  border-bottom: 1px solid ${theme.colors.background.light};
  background: #fafafa;
`;

const TableTitle = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: ${theme.spacing.md};
`;

const TableActions = styled.div`
  display: flex;
  gap: ${theme.spacing.sm};
  align-items: center;
  flex-wrap: wrap;
`;

const TableStats = styled.div`
  display: flex;
  align-items: center;
  gap: ${theme.spacing.md};
  font-size: ${theme.typography.fontSize.sm};
  color: ${theme.colors.text.secondary};
`;

const StyledTable = styled(Table as any)<{ customHeight?: number }>`
  .ant-table {
    ${props => props.customHeight ? `
      .ant-table-body {
        height: ${props.customHeight}px;
        overflow-y: auto;
      }
    ` : ''}
  }

  .ant-table-thead > tr > th {
    background: #fafafa;
    font-weight: 600;
    border-bottom: 2px solid #f0f0f0;
    position: sticky;
    top: 0;
    z-index: 1;
  }
  
  .ant-table-tbody > tr:hover > td {
    background: #f5f5f5;
  }

  .ant-table-tbody > tr > td {
    border-bottom: 1px solid #f0f0f0;
  }

  .ant-table-pagination {
    margin: 16px ${theme.spacing.lg};
  }

  .ant-table-selection-col {
    width: 60px;
  }

  .ant-table-row-selected > td {
    background: ${theme.colors.primary}10;
  }
`;

const EmptyContainer = styled.div`
  padding: 60px 20px;
  text-align: center;
`;

export interface EnhancedDataTableProps<T = any> extends Omit<TableProps<T>, "pagination" | "rowKey" | "title"> {
  data: T[];
  loading?: boolean;
  title?: string;
  subtitle?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  searchFields?: string[];
  filterable?: boolean;
  exportable?: boolean;
  refreshable?: boolean;
  settingsable?: boolean;
  fullscreenable?: boolean;
  customHeight?: number;
  pagination?: {
    current: number;
    pageSize: number;
    total: number;
    onChange: (page: number, pageSize: number) => void;
    onShowSizeChange: (page: number, pageSize: number) => void;
  };
  onSearch?: (value: string) => void;
  onRefresh?: () => void;
  onExport?: () => void;
  emptyText?: string;
  emptyImage?: string;
  showStats?: boolean;
  selectedRowKeys?: React.Key[];
  onSelectionChange?: (selectedRowKeys: React.Key[], selectedRows: T[]) => void;
  actions?: React.ReactNode;
}

export const EnhancedDataTable = <T extends Record<string, any>>({
  data,
  loading,
  title,
  subtitle,
  searchable = true,
  searchPlaceholder = "搜尋...",
  searchFields,
  filterable = false,
  exportable = false,
  refreshable = true,
  settingsable = false,
  fullscreenable = false,
  customHeight,
  pagination,
  onSearch,
  onRefresh,
  onExport,
  emptyText = "暫無數據",
  emptyImage,
  showStats = true,
  selectedRowKeys,
  onSelectionChange,
  actions,
  columns,
  ...tableProps
}: EnhancedDataTableProps<T>) => {
  const [searchValue, setSearchValue] = useState<string>("");
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // 搜尋邏輯
  const filteredData = useMemo(() => {
    if (!searchValue || !searchFields) return data;
    
    return data.filter(item =>
      searchFields.some(field =>
        String(item[field] || '').toLowerCase().includes(searchValue.toLowerCase())
      )
    );
  }, [data, searchValue, searchFields]);

  const handleSearch = useCallback((value: string) => {
    setSearchValue(value);
    if (onSearch) {
      onSearch(value);
    }
  }, [onSearch]);

  const handleFullscreenToggle = useCallback(() => {
    setIsFullscreen(!isFullscreen);
  }, [isFullscreen]);

  const enhancedPagination = pagination ? {
    ...pagination,
    showSizeChanger: true,
    showQuickJumper: true,
    showTotal: (total: number, range: [number, number]) => 
      `第 ${range[0]}-${range[1]} 條，共 ${total} 條記錄`,
    pageSizeOptions: ["10", "20", "50", "100"],
    size: "default" as const,
  } : false;

  const customEmpty = (
    <EmptyContainer>
      <Empty
        description={emptyText}
        image={emptyImage}
      />
    </EmptyContainer>
  );

  const rowSelection = selectedRowKeys !== undefined && onSelectionChange ? {
    selectedRowKeys,
    onChange: onSelectionChange,
    showSelectAll: true,
  } : undefined;

  const filterMenu = (
    <Menu>
      <Menu.Item key="all">全部</Menu.Item>
      <Menu.Item key="active">啟用</Menu.Item>
      <Menu.Item key="inactive">停用</Menu.Item>
    </Menu>
  );

  const settingsMenu = (
    <Menu>
      <Menu.Item key="columns">自定義列</Menu.Item>
      <Menu.Item key="export">導出設定</Menu.Item>
      <Menu.Item key="density">表格密度</Menu.Item>
    </Menu>
  );

  if (loading && (!data || data.length === 0)) {
    return <TableLoading text="數據載入中..." />;
  }

  return (
    <TableContainer isFullscreen={isFullscreen}>
      {(title || subtitle || searchable || actions || showStats) && (
        <TableHeader>
          {(title || subtitle) && (
            <TableTitle>
              <div>
                {title && <Text strong style={{ fontSize: 18 }}>{title}</Text>}
                {subtitle && <Text type="secondary" style={{ display: 'block', marginTop: 4 }}>{subtitle}</Text>}
              </div>
              {actions && <div>{actions}</div>}
            </TableTitle>
          )}
          
          <Row justify="space-between" align="middle">
            <Col flex="auto">
              {searchable && (
                <Search
                  placeholder={searchPlaceholder}
                  onSearch={handleSearch}
                  onChange={(e) => handleSearch(e.target.value)}
                  style={{ width: 300, maxWidth: '100%' }}
                  allowClear
                />
              )}
            </Col>
            
            <Col>
              <TableActions>
                {filterable && (
                  <Dropdown overlay={filterMenu} placement="bottomRight">
                    <Button icon={<FilterOutlined />}>
                      篩選
                    </Button>
                  </Dropdown>
                )}
                
                {exportable && (
                  <Tooltip title="導出數據">
                    <Button
                      icon={<ExportOutlined />}
                      onClick={onExport}
                    >
                      導出
                    </Button>
                  </Tooltip>
                )}
                
                {refreshable && (
                  <Tooltip title="重新載入">
                    <Button
                      icon={<ReloadOutlined />}
                      onClick={onRefresh}
                      loading={loading}
                    />
                  </Tooltip>
                )}
                
                {settingsable && (
                  <Dropdown overlay={settingsMenu} placement="bottomRight">
                    <Button icon={<SettingOutlined />} />
                  </Dropdown>
                )}
                
                {fullscreenable && (
                  <Tooltip title={isFullscreen ? "退出全屏" : "全屏顯示"}>
                    <Button
                      icon={isFullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
                      onClick={handleFullscreenToggle}
                    />
                  </Tooltip>
                )}
              </TableActions>
            </Col>
          </Row>
          
          {showStats && (
            <TableStats>
              <Text>總計: {data.length} 項</Text>
              {selectedRowKeys && selectedRowKeys.length > 0 && (
                <Tag color="blue">已選擇: {selectedRowKeys.length} 項</Tag>
              )}
              {searchValue && (
                <Tag color="green">搜尋結果: {filteredData.length} 項</Tag>
              )}
            </TableStats>
          )}
        </TableHeader>
      )}

      <StyledTable
        dataSource={searchFields ? filteredData : data}
        loading={loading}
        pagination={enhancedPagination}
        scroll={{ x: 1200, y: customHeight }}
        rowKey="id"
        rowSelection={rowSelection}
        columns={columns}
        customHeight={customHeight}
        locale={{
          emptyText: customEmpty,
          triggerDesc: "點擊降序",
          triggerAsc: "點擊升序",
          cancelSort: "取消排序"
        }}
        {...tableProps}
      />
    </TableContainer>
  );
};

export default EnhancedDataTable;
