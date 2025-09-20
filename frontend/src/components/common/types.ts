import { TableProps } from 'antd';
import React from 'react';

// BaseLayout 類型
export interface BaseLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  fullWidth?: boolean;
}

// DataTable 類型
export interface DataTableProps<T = any> extends Omit<TableProps<T>, 'pagination'> {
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

// SearchForm 類型
export interface SearchField {
  key: string;
  label: string;
  type: 'input' | 'select' | 'date' | 'range' | 'textarea';
  placeholder?: string;
  options?: { label: string; value: any }[];
  span?: number;
  rules?: any[];
  allowClear?: boolean;
  showSearch?: boolean;
}

export interface SearchFormProps {
  fields: SearchField[];
  onSearch: (values: any) => void;
  onReset?: () => void;
  loading?: boolean;
  defaultValues?: Record<string, any>;
  showReset?: boolean;
  searchText?: string;
  resetText?: string;
}

// ActionButtons 類型
export interface ActionButton {
  key: string;
  type: 'primary' | 'default' | 'dashed' | 'link' | 'text';
  icon?: React.ReactNode;
  text: string;
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  danger?: boolean;
  tooltip?: string;
  confirm?: {
    title: string;
    description?: string;
    okText?: string;
    cancelText?: string;
  };
}

export interface ActionButtonsProps {
  actions: ActionButton[];
  size?: 'small' | 'middle' | 'large';
  direction?: 'horizontal' | 'vertical';
  wrap?: boolean;
}

// StatusBadge 類型
export type StatusType = 'success' | 'error' | 'warning' | 'processing' | 'default';

export interface StatusConfig {
  text: string;
  color: StatusType;
  icon?: React.ReactNode;
}

export interface StatusBadgeProps {
  status: string | StatusConfig;
  size?: 'small' | 'middle' | 'large';
  showIcon?: boolean;
  className?: string;
}
