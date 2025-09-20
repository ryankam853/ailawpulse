import React, { useState, useEffect } from 'react';
import {
  Card,
  List,
  Badge,
  Tag,
  Button,
  Space,
  Typography,
  Tooltip,
  Empty,
  Spin,
  message
} from 'antd';
import {
  BellOutlined,
  CheckOutlined,
  ExclamationCircleOutlined,
  InfoCircleOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { notificationApi } from '../api/notificationApi';
import { Notification } from '../types';

const { Title, Text } = Typography;

interface NotificationReminderProps {
  maxItems?: number;
  showTitle?: boolean;
  compact?: boolean;
}

const NotificationReminder: React.FC<NotificationReminderProps> = ({
  maxItems = 5,
  showTitle = true,
  compact = false
}) => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // 獲取未讀通知
  const fetchUnreadNotifications = async () => {
    try {
      setLoading(true);
      const response = await notificationApi.getNotifications({
        page: 1,
        limit: maxItems,
        isRead: false
      });
      setNotifications(response.notifications);
      setUnreadCount(response.pagination.total);
    } catch (error) {
      console.error('獲取未讀通知錯誤:', error);
    } finally {
      setLoading(false);
    }
  };

  // 標記為已讀
  const handleMarkAsRead = async (id: string) => {
    try {
      await notificationApi.markAsRead(id);
      message.success('已標記為已讀');
      fetchUnreadNotifications();
    } catch (error) {
      message.error('操作失敗');
    }
  };

  // 標記所有為已讀
  const handleMarkAllAsRead = async () => {
    try {
      await notificationApi.markAllAsRead();
      message.success('已標記所有通知為已讀');
      fetchUnreadNotifications();
    } catch (error) {
      message.error('操作失敗');
    }
  };

  // 初始化
  useEffect(() => {
    fetchUnreadNotifications();
  }, [maxItems]);

  // 獲取通知類型配置
  const getTypeConfig = (type: string) => {
    const typeMap: Record<string, { color: string; text: string; icon: React.ReactNode }> = {
      SYSTEM_EVENT: { color: 'blue', text: '系統', icon: <InfoCircleOutlined /> },
      BUSINESS_REMINDER: { color: 'green', text: '業務', icon: <BellOutlined /> },
      EXTERNAL_SERVICE: { color: 'orange', text: '外部', icon: <BellOutlined /> },
      SECURITY_ALERT: { color: 'red', text: '安全', icon: <ExclamationCircleOutlined /> },
      PERFORMANCE_MONITOR: { color: 'purple', text: '性能', icon: <InfoCircleOutlined /> },
      DATA_SYNC: { color: 'cyan', text: '同步', icon: <InfoCircleOutlined /> }
    };
    return typeMap[type] || { color: 'default', text: type, icon: <InfoCircleOutlined /> };
  };

  // 獲取優先級配置
  const getPriorityConfig = (priority: string) => {
    const priorityMap: Record<string, { color: string; text: string }> = {
      LOW: { color: 'default', text: '低' },
      NORMAL: { color: 'blue', text: '一般' },
      HIGH: { color: 'orange', text: '高' },
      URGENT: { color: 'red', text: '緊急' }
    };
    return priorityMap[priority] || { color: 'default', text: priority };
  };

  // 格式化時間
  const formatTime = (date: string) => {
    const now = dayjs();
    const notificationDate = dayjs(date);
    const diffHours = now.diff(notificationDate, 'hour');
    const diffDays = now.diff(notificationDate, 'day');

    if (diffHours < 1) {
      return '剛剛';
    } else if (diffHours < 24) {
      return `${diffHours}小時前`;
    } else if (diffDays < 7) {
      return `${diffDays}天前`;
    } else {
      return notificationDate.format('MM-DD');
    }
  };

  // 渲染通知項目
  const renderNotificationItem = (notification: Notification) => {
    const typeConfig = getTypeConfig(notification.type);
    const priorityConfig = getPriorityConfig(notification.priority);
    const isUrgent = notification.priority === 'URGENT' || notification.priority === 'HIGH';

    return (
      <List.Item
        key={notification.id}
        style={{
          padding: compact ? '8px 0' : '12px 0',
          borderBottom: '1px solid #f0f0f0'
        }}
        actions={[
          <Tooltip key="mark-read" title="標記為已讀">
            <Button
              type="text"
              size="small"
              icon={<CheckOutlined />}
              onClick={() => handleMarkAsRead(notification.id)}
            />
          </Tooltip>
        ]}
      >
        <List.Item.Meta
          avatar={
            <Badge count={isUrgent ? '!' : undefined} offset={[-5, 5]}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  backgroundColor: isUrgent ? '#ff4d4f' : '#1890ff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white'
                }}
              >
                {typeConfig.icon}
              </div>
            </Badge>
          }
          title={
            <Space>
              <Text
                strong={!notification.isRead}
                style={{
                  color: isUrgent ? '#ff4d4f' : undefined,
                  cursor: 'pointer'
                }}
                onClick={() => navigate(`/notifications/${notification.id}`)}
              >
                {notification.title}
              </Text>
              <Tag color={typeConfig.color} style={{ fontSize: '12px' }}>
                {typeConfig.text}
              </Tag>
              <Tag color={priorityConfig.color} style={{ fontSize: '12px' }}>
                {priorityConfig.text}
              </Tag>
            </Space>
          }
          description={
            <div>
              <Text type="secondary" style={{ fontSize: '12px' }}>
                {notification.content.length > 100
                  ? `${notification.content.substring(0, 100)}...`
                  : notification.content}
              </Text>
              <div style={{ marginTop: '4px' }}>
                <Text type="secondary" style={{ fontSize: '11px' }}>
                  <ClockCircleOutlined style={{ marginRight: '4px' }} />
                  {formatTime(notification.createdAt)}
                </Text>
              </div>
            </div>
          }
        />
      </List.Item>
    );
  };

  if (compact) {
    return (
      <div>
        {loading ? (
          <Spin size="small" />
        ) : (
          <Space>
            <Badge count={unreadCount} size="small">
              <BellOutlined style={{ fontSize: '16px' }} />
            </Badge>
            {unreadCount > 0 && (
              <Text type="secondary" style={{ fontSize: '12px' }}>
                {unreadCount} 條未讀
              </Text>
            )}
          </Space>
        )}
      </div>
    );
  }

  return (
    <Card
      title={
        showTitle ? (
          <Space>
            <BellOutlined />
            <span>通知提醒</span>
            {unreadCount > 0 && (
              <Badge count={unreadCount} size="small" />
            )}
          </Space>
        ) : undefined
      }
      size="small"
      extra={
        unreadCount > 0 ? (
          <Button
            type="text"
            size="small"
            icon={<CheckOutlined />}
            onClick={handleMarkAllAsRead}
          >
            全部已讀
          </Button>
        ) : undefined
      }
      bodyStyle={{ padding: compact ? '8px' : '12px' }}
    >
      {loading ? (
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <Spin />
        </div>
      ) : notifications.length > 0 ? (
        <List
          dataSource={notifications}
          renderItem={renderNotificationItem}
          size="small"
          style={{ maxHeight: '400px', overflow: 'auto' }}
        />
      ) : (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="暫無未讀通知"
          style={{ padding: '20px 0' }}
        />
      )}
      
      {unreadCount > maxItems && (
        <div style={{ textAlign: 'center', marginTop: '12px' }}>
          <Button
            type="link"
            size="small"
            onClick={() => navigate('/notifications')}
          >
            查看全部 ({unreadCount} 條)
          </Button>
        </div>
      )}
    </Card>
  );
};

export default NotificationReminder;
