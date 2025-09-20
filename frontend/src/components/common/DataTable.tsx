import React from "react";
import { Table, TableProps, Empty } from "antd";
import styled from "styled-components";

const StyledTable = styled(Table as any)`
  .ant-table-thead > tr > th {
    background: #fafafa;
    font-weight: 600;
    border-bottom: 2px solid #f0f0f0;
  }
  
  .ant-table-tbody > tr:hover > td {
    background: #f5f5f5;
  }

  .ant-table-tbody > tr > td {
    border-bottom: 1px solid #f0f0f0;
  }

  .ant-table-pagination {
    margin: 16px 0;
  }
`;

const EmptyContainer = styled.div`
  padding: 40px 0;
  text-align: center;
`;

export interface DataTableProps<T = any> extends Omit<TableProps<T>, "pagination" | "rowKey"> {
  data: T[];
  loading?: boolean;
  pagination?: {
    current: number;
    pageSize: number;
    total: number;
    onChange: (page: number, pageSize: number) => void;
    onShowSizeChange: (page: number, pageSize: number) => void;
  };
  scroll?: { x?: number | true; y?: number };
  emptyText?: string;
  emptyImage?: string;
}

export const DataTable = <T extends Record<string, any>>({
  data,
  loading,
  pagination,
  scroll = { x: 1200 },
  emptyText = "暫無數據",
  emptyImage,
  ...tableProps
}: DataTableProps<T>) => {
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

  return (
    <StyledTable
      dataSource={data}
      loading={loading}
      pagination={enhancedPagination}
      scroll={scroll}
      rowKey="id"
      locale={{
        emptyText: customEmpty,
        triggerDesc: "點擊降序",
        triggerAsc: "點擊升序",
        cancelSort: "取消排序"
      }}
      {...tableProps}
    />
  );
};

export default DataTable;
