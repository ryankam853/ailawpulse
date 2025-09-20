import React from 'react';
import { Table, Space, Button, Tag, Tooltip } from 'antd';
import {
  EditOutlined,
  DeleteOutlined,
  CheckOutlined
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { Task } from '../../types/index';

interface TaskListProps {
  tasks: Task[];
  loading?: boolean;
  onEdit?: (task: Task) => void;
  onDelete?: (taskId: string) => void;
  onComplete?: (taskId: string) => void;
  pagination?: {
    current: number;
    pageSize: number;
    total: number;
    onChange: (page: number, pageSize?: number) => void;
  };
}

const TaskList: React.FC<TaskListProps> = ({
  tasks,
  loading = false,
  onEdit,
  onDelete,
  onComplete,
  pagination
}) => {
  // 獲取任務優先級顏色
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT': return 'red';
      case 'HIGH': return 'orange';
      case 'MEDIUM': return 'blue';
      case 'LOW': return 'default';
      default: return 'default';
    }
  };

  // 獲取任務狀態顏色
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'orange';
      case 'IN_PROGRESS': return 'blue';
      case 'COMPLETED': return 'green';
      default: return 'default';
    }
  };

  // 獲取任務狀態文字
  const getStatusText = (status: string) => {
    switch (status) {
      case 'PENDING': return '待辦';
      case 'IN_PROGRESS': return '進行中';
      case 'COMPLETED': return '已完成';
      default: return status;
    }
  };

  // 檢查是否逾期
  const isOverdue = (dueDate: string) => {
    return dayjs(dueDate).isBefore(dayjs(), 'day');
  };

  const columns: ColumnsType<Task> = [
    {
      title: '任務標題',
      dataIndex: 'title',
      key: 'title',
      render: (text, record) => (
        <Space direction="vertical" size={0}>
          <Space>
            <Tag color={getPriorityColor(record.priority)}>
              {record.priority}
            </Tag>
            <span style={{ fontWeight: 500 }}>{text}</span>
            {isOverdue(record.dueDate) && record.status !== 'COMPLETED' && (
              <Tag color="red">逾期</Tag>
            )}
          </Space>
          {record.description && (
            <span style={{ fontSize: '12px', color: '#666' }}>
              {record.description}
            </span>
          )}
        </Space>
      )
    },
    {
      title: '狀態',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => (
        <Tag color={getStatusColor(status)}>
          {getStatusText(status)}
        </Tag>
      )
    },
    {
      title: '截止日期',
      dataIndex: 'dueDate',
      key: 'dueDate',
      width: 150,
      render: (date) => {
        const formattedDate = dayjs(date).format('YYYY-MM-DD HH:mm');
        const isLate = isOverdue(date);
        return (
          <span style={{ color: isLate ? '#ff4d4f' : undefined }}>
            {formattedDate}
          </span>
        );
      }
    },
    {
      title: '指派對象',
      dataIndex: ['assignedTo', 'name'],
      key: 'assignedTo',
      width: 120
    },
    {
      title: '關聯案件',
      dataIndex: ['case', 'name'],
      key: 'case',
      width: 150,
      render: (text, record) => record.case ? (
        <Button type="link" size="small" style={{ padding: 0 }}>
          {text}
        </Button>
      ) : '-'
    },
    {
      title: '操作',
      key: 'actions',
      width: 120,
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="編輯">
            <Button
              icon={<EditOutlined />}
              size="small"
              onClick={() => onEdit?.(record)}
            />
          </Tooltip>
          <Tooltip title="標記完成">
            <Button
              icon={<CheckOutlined />}
              size="small"
              type={record.status === 'COMPLETED' ? 'default' : 'primary'}
              disabled={record.status === 'COMPLETED'}
              onClick={() => onComplete?.(record.id)}
            />
          </Tooltip>
          <Tooltip title="刪除">
            <Button
              icon={<DeleteOutlined />}
              size="small"
              danger
              onClick={() => onDelete?.(record.id)}
            />
          </Tooltip>
        </Space>
      )
    }
  ];

  return (
    <Table
      columns={columns}
      dataSource={tasks}
      loading={loading}
      rowKey="id"
      pagination={pagination ? {
        current: pagination.current,
        pageSize: pagination.pageSize,
        total: pagination.total,
        onChange: pagination.onChange,
        showSizeChanger: true,
        showTotal: (total, range) => `${range[0]}-${range[1]} 共 ${total} 條`,
        pageSizeOptions: ['10', '20', '50']
      } : false}
      scroll={{ x: 800 }}
    />
  );
};

export default TaskList; 