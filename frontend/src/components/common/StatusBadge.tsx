import React from 'react';
import { Tag, Badge } from 'antd';
import styled from 'styled-components';

const StyledTag = styled(Tag)`
  border-radius: 4px;
  font-weight: 500;
  border: none;
  
  &.ant-tag-status-success {
    background: #f6ffed;
    color: #52c41a;
    border: 1px solid #b7eb8f;
  }
  
  &.ant-tag-status-error {
    background: #fff2f0;
    color: #ff4d4f;
    border: 1px solid #ffccc7;
  }
  
  &.ant-tag-status-warning {
    background: #fffbe6;
    color: #faad14;
    border: 1px solid #ffe58f;
  }
  
  &.ant-tag-status-processing {
    background: #e6f7ff;
    color: #1890ff;
    border: 1px solid #91d5ff;
  }
  
  &.ant-tag-status-default {
    background: #f5f5f5;
    color: #666;
    border: 1px solid #d9d9d9;
  }
`;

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

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'middle',
  showIcon = false,
  className
}) => {
  let config: StatusConfig;

  if (typeof status === 'string') {
    // 預設狀態配置
    const defaultConfigs: Record<string, StatusConfig> = {
      'ACTIVE': { text: '啟用', color: 'success' },
      'INACTIVE': { text: '停用', color: 'error' },
      'PENDING': { text: '待處理', color: 'warning' },
      'PROCESSING': { text: '處理中', color: 'processing' },
      'COMPLETED': { text: '已完成', color: 'success' },
      'CANCELLED': { text: '已取消', color: 'error' },
      'APPROVED': { text: '已審批', color: 'success' },
      'REJECTED': { text: '已拒絕', color: 'error' },
      'DRAFT': { text: '草稿', color: 'default' },
      'PUBLISHED': { text: '已發布', color: 'success' },
      'HIGH': { text: '高', color: 'error' },
      'MEDIUM': { text: '中', color: 'warning' },
      'LOW': { text: '低', color: 'success' },
      'OPEN': { text: '開啟', color: 'success' },
      'CLOSED': { text: '關閉', color: 'error' },
      'ON': { text: '開啟', color: 'success' },
      'OFF': { text: '關閉', color: 'error' }
    };

    config = defaultConfigs[status] || { text: status, color: 'default' };
  } else {
    config = status;
  }

  return (
    <StyledTag
      color={config.color}
      className={className}
      icon={showIcon ? config.icon : undefined}
    >
      {config.text}
    </StyledTag>
  );
};

// 預定義的狀態配置
export const StatusConfigs = {
  // 用戶狀態
  USER_STATUS: {
    ACTIVE: { text: '啟用', color: 'success' as StatusType },
    INACTIVE: { text: '停用', color: 'error' as StatusType },
    PENDING: { text: '待審批', color: 'warning' as StatusType }
  },

  // 案件狀態
  CASE_STATUS: {
    OPEN: { text: '進行中', color: 'processing' as StatusType },
    CLOSED: { text: '已結案', color: 'success' as StatusType },
    PENDING: { text: '待處理', color: 'warning' as StatusType },
    SUSPENDED: { text: '暫停', color: 'default' as StatusType }
  },

  // 優先級
  PRIORITY: {
    HIGH: { text: '高', color: 'error' as StatusType },
    MEDIUM: { text: '中', color: 'warning' as StatusType },
    LOW: { text: '低', color: 'success' as StatusType }
  },

  // 財務狀態
  FINANCIAL_STATUS: {
    PAID: { text: '已付款', color: 'success' as StatusType },
    UNPAID: { text: '未付款', color: 'error' as StatusType },
    PARTIAL: { text: '部分付款', color: 'warning' as StatusType },
    OVERDUE: { text: '逾期', color: 'error' as StatusType }
  }
};

export default StatusBadge;
