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
  ImportOutlined,
  FileOutlined,
  LinkOutlined,
  SearchOutlined,
  SettingOutlined,
  UserOutlined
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
    type: 'primary',
    icon: <EditOutlined />,
    text: '編輯',
    onClick,
    disabled,
    tooltip: '編輯信息'
  }),

  Delete: (onClick: () => void, disabled = false, confirmTitle = '確定要刪除嗎？'): ActionButton => ({
    key: 'delete',
    type: 'primary',
    icon: <DeleteOutlined />,
    text: '刪除',
    onClick,
    disabled,
    danger: true,
    tooltip: '刪除項目',
    confirm: {
      title: confirmTitle,
      description: '此操作無法撤銷，請謹慎操作！',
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
    disabled,
    tooltip: '查看詳情'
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
  }),

  // 文件管理按鈕
  Documents: (onClick: () => void, disabled = false): ActionButton => ({
    key: 'documents',
    type: 'link',
    icon: <FileOutlined />,
    text: '文件管理',
    onClick,
    disabled,
    tooltip: '管理相關文件'
  }),

  // 個人文件按鈕
  PersonalDocuments: (onClick: () => void, disabled = false): ActionButton => ({
    key: 'personalDocuments',
    type: 'link',
    icon: <FileOutlined />,
    text: '個人文件',
    onClick,
    disabled,
    tooltip: '管理個人文件'
  }),

  // 關聯案件按鈕
  RelatedCases: (onClick: () => void, disabled = false): ActionButton => ({
    key: 'relatedCases',
    type: 'link',
    icon: <LinkOutlined />,
    text: '關聯案件',
    onClick,
    disabled,
    tooltip: '查看關聯案件'
  }),

  // 下載按鈕
  Download: (onClick: () => void, disabled = false): ActionButton => ({
    key: 'download',
    type: 'link',
    icon: <DownloadOutlined />,
    text: '下載',
    onClick,
    disabled,
    tooltip: '下載文件'
  }),

  // 上傳按鈕
  Upload: (onClick: () => void, disabled = false): ActionButton => ({
    key: 'upload',
    type: 'primary',
    icon: <UploadOutlined />,
    text: '上傳',
    onClick,
    disabled,
    tooltip: '上傳文件'
  }),

  // 搜索按鈕
  Search: (onClick: () => void, disabled = false): ActionButton => ({
    key: 'search',
    type: 'default',
    icon: <SearchOutlined />,
    text: '搜索',
    onClick,
    disabled,
    tooltip: '搜索內容'
  }),

  // 設置按鈕
  Settings: (onClick: () => void, disabled = false): ActionButton => ({
    key: 'settings',
    type: 'default',
    icon: <SettingOutlined />,
    text: '設置',
    onClick,
    disabled,
    tooltip: '系統設置'
  })
};

export default ActionButtons;
