import React from 'react';
import { Button, Space, Popconfirm, Tooltip, ButtonProps } from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  DownloadOutlined,
  UploadOutlined,
  ReloadOutlined,
  ExportOutlined,
  ImportOutlined
} from '@ant-design/icons';
import styled from 'styled-components';

const ActionSpace = styled(Space)`
  .ant-btn {
    border-radius: 6px;
    font-weight: 500;
  }
`;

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

export const ActionButtons: React.FC<ActionButtonsProps> = ({
  actions,
  size = 'middle',
  direction = 'horizontal',
  wrap = true
}) => {
  const renderButton = (action: ActionButton) => {
    const buttonProps: ButtonProps = {
      type: action.type,
      icon: action.icon,
      onClick: action.onClick,
      disabled: action.disabled,
      loading: action.loading,
      danger: action.danger,
      size
    };

    let button = (
      <Button {...buttonProps}>
        {action.text}
      </Button>
    );

    // 如果有確認對話框
    if (action.confirm) {
      button = (
        <Popconfirm
          title={action.confirm.title}
          description={action.confirm.description}
          onConfirm={action.onClick}
          okText={action.confirm.okText || '確定'}
          cancelText={action.confirm.cancelText || '取消'}
        >
          {button}
        </Popconfirm>
      );
    }

    // 如果有工具提示
    if (action.tooltip) {
      button = (
        <Tooltip title={action.tooltip}>
          {button}
        </Tooltip>
      );
    }

    return button;
  };

  return (
    <ActionSpace size={size} direction={direction} wrap={wrap}>
      {actions.map(renderButton)}
    </ActionSpace>
  );
};

// 預定義的常用按鈕
export const CommonActions = {
  Add: (onClick: () => void, disabled = false): ActionButton => ({
    key: 'add',
    type: 'primary',
    icon: <PlusOutlined />,
    text: '新增',
    onClick,
    disabled
  }),

  Edit: (onClick: () => void, disabled = false): ActionButton => ({
    key: 'edit',
    type: 'default',
    icon: <EditOutlined />,
    text: '編輯',
    onClick,
    disabled
  }),

  Delete: (onClick: () => void, disabled = false): ActionButton => ({
    key: 'delete',
    type: 'default',
    icon: <DeleteOutlined />,
    text: '刪除',
    onClick,
    disabled,
    danger: true,
    confirm: {
      title: '確定要刪除嗎？',
      description: '此操作無法撤銷',
      okText: '確定刪除',
      cancelText: '取消'
    }
  }),

  View: (onClick: () => void, disabled = false): ActionButton => ({
    key: 'view',
    type: 'default',
    icon: <EyeOutlined />,
    text: '查看',
    onClick,
    disabled
  }),

  Refresh: (onClick: () => void, loading = false): ActionButton => ({
    key: 'refresh',
    type: 'default',
    icon: <ReloadOutlined />,
    text: '刷新',
    onClick,
    loading
  }),

  Export: (onClick: () => void, disabled = false): ActionButton => ({
    key: 'export',
    type: 'default',
    icon: <ExportOutlined />,
    text: '導出',
    onClick,
    disabled
  }),

  Import: (onClick: () => void, disabled = false): ActionButton => ({
    key: 'import',
    type: 'default',
    icon: <ImportOutlined />,
    text: '導入',
    onClick,
    disabled
  })
};

export default ActionButtons;
