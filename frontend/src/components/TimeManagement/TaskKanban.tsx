/* eslint-disable react/prop-types */
import React from 'react';
import { Row, Col, Card, Tag, Space, Button, Tooltip } from 'antd';
import {
  EditOutlined,
  DeleteOutlined,
  CheckOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { Task } from '../../types/index';

interface TaskKanbanProps {
  tasks: Task[];
  loading?: boolean;
  onEdit?: (task: Task) => void;
  onDelete?: (taskId: string) => void;
  onComplete?: (taskId: string) => void;
  onStatusChange?: (taskId: string, newStatus: string) => void;
}

const TaskKanban: React.FC<TaskKanbanProps> = ({
  tasks,
  loading = false,
  onEdit,
  onDelete,
  onComplete,
  onStatusChange
}) => {
  // 按狀態分組任務
  const pendingTasks = tasks.filter(task => task.status === 'PENDING');
  const inProgressTasks = tasks.filter(task => task.status === 'IN_PROGRESS');
  const completedTasks = tasks.filter(task => task.status === 'COMPLETED');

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

  // 檢查是否逾期
  const isOverdue = (dueDate: string) => {
    return dayjs(dueDate).isBefore(dayjs(), 'day');
  };

  // 任務卡片組件
  // eslint-disable-next-line react/prop-types
  const TaskCard: React.FC<{ task: Task }> = ({ task }) => (
    <Card
      size="small"
      style={{
        marginBottom: 8,
        cursor: 'pointer',
        border: isOverdue(task.dueDate) && task.status !== 'COMPLETED' ? '1px solid #ff4d4f' : undefined
      }}
      bodyStyle={{ padding: 12 }}
      hoverable
    >
      <Space direction="vertical" size={4} style={{ width: '100%' }}>
        {/* 標題和優先級 */}
        <Space style={{ width: '100%', justifyContent: 'space-between' }}>
          <span style={{ fontWeight: 500, fontSize: '14px' }}>
            {task.title}
          </span>
          <Tag color={getPriorityColor(task.priority)}>
            {task.priority}
          </Tag>
        </Space>

        {/* 描述 */}
        {task.description && (
          <div style={{ fontSize: '12px', color: '#666', lineHeight: '1.4' }}>
            {task.description.length > 50 
              ? `${task.description.substring(0, 50)}...` 
              : task.description
            }
          </div>
        )}

        {/* 截止日期 */}
        <Space style={{ fontSize: '12px', color: isOverdue(task.dueDate) ? '#ff4d4f' : '#666' }}>
          <ClockCircleOutlined />
          {dayjs(task.dueDate).format('MM-DD HH:mm')}
                     {isOverdue(task.dueDate) && task.status !== 'COMPLETED' && (
             <Tag color="red">逾期</Tag>
           )}
        </Space>

        {/* 指派人員和案件 */}
        <div style={{ fontSize: '12px', color: '#666' }}>
          {task.assignedTo && (
            <div>指派: {task.assignedTo.name}</div>
          )}
          {task.case && (
            <div>案件: {task.case.name}</div>
          )}
        </div>

        {/* 操作按鈕 */}
        <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
          <Tooltip title="編輯">
            <Button
              size="small"
              icon={<EditOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                onEdit?.(task);
              }}
            />
          </Tooltip>
          {task.status !== 'COMPLETED' && (
            <Tooltip title="標記完成">
              <Button
                size="small"
                type="primary"
                icon={<CheckOutlined />}
                onClick={(e) => {
                  e.stopPropagation();
                  onComplete?.(task.id);
                }}
              />
            </Tooltip>
          )}
          <Tooltip title="刪除">
            <Button
              size="small"
              danger
              icon={<DeleteOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                onDelete?.(task.id);
              }}
            />
          </Tooltip>
        </Space>
      </Space>
    </Card>
  );

  // 看板列組件
  const KanbanColumn: React.FC<{
    title: string;
    count: number;
    tasks: Task[];
    color: string;
    status: string;
  }> = ({ title, count, tasks, color, status }) => (
    <Card
      title={
        <Space>
          <span style={{ color }}>{title}</span>
          <Tag color={color}>{count}</Tag>
        </Space>
      }
      size="small"
      style={{ height: '600px' }}
      bodyStyle={{ 
        padding: 8, 
        height: 'calc(100% - 57px)', 
        overflowY: 'auto' 
      }}
    >
      {tasks.map(task => (
        <TaskCard key={task.id} task={task} />
      ))}
      {tasks.length === 0 && (
        <div style={{ 
          textAlign: 'center', 
          color: '#999', 
          padding: '40px 0',
          fontSize: '14px'
        }}>
          暫無任務
        </div>
      )}
    </Card>
  );

  return (
    <Row gutter={16}>
      <Col span={8}>
        <KanbanColumn
          title="待辦"
          count={pendingTasks.length}
          tasks={pendingTasks}
          color="#fa8c16"
          status="PENDING"
        />
      </Col>
      <Col span={8}>
        <KanbanColumn
          title="進行中"
          count={inProgressTasks.length}
          tasks={inProgressTasks}
          color="#1890ff"
          status="IN_PROGRESS"
        />
      </Col>
      <Col span={8}>
        <KanbanColumn
          title="已完成"
          count={completedTasks.length}
          tasks={completedTasks}
          color="#52c41a"
          status="COMPLETED"
        />
      </Col>
    </Row>
  );
};

export default TaskKanban; 