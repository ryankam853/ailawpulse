import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Button,
  Space,
  Tag,
  Typography,
  Descriptions,
  Timeline,
  message,
  Popconfirm,
  Row,
  Col,
  Divider,
  Alert,
  Badge,
  Statistic,
  Empty
} from 'antd';
import {
  ArrowLeftOutlined,
  EditOutlined,
  DeleteOutlined,
  CheckOutlined,
  BellOutlined,
  UserOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { notificationApi } from '../api/notificationApi';
import { Notification } from '../types';

const { Title, Text, Paragraph } = Typography;

const NotificationDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [notification, setNotification] = useState<Notification | null>(null);
  const [loading, setLoading] = useState(true);

  // 獲取通知詳情
  const fetchNotificationDetail = async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      const response = await notificationApi.getNotificationById(id);
      setNotification(response.notification);
    } catch (error) {
      message.error('獲取通知詳情失敗');
      console.error('獲取通知詳情錯誤:', error);
    } finally {
      setLoading(false);
    }
  };

  // 標記為已讀
  const handleMarkAsRead = async () => {
    if (!notification || !id) return;
    
    try {
      await notificationApi.markAsRead(id);
      message.success('已標記為已讀');
      fetchNotificationDetail();
    } catch (error) {
      message.error('操作失敗');
    }
  };

  // 刪除通知
  const handleDelete = async () => {
    if (!id) return;
    
    try {
      await notificationApi.deleteNotification(id);
      message.success('通知刪除成功');
      navigate('/notifications');
    } catch (error) {
      message.error('通知刪除失敗');
    }
  };

  // 初始化
  useEffect(() => {
    fetchNotificationDetail();
  }, [id]);

  if (loading) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <div>載入中...</div>
      </div>
    );
  }

  if (!notification) {
    return (
      <div style={{ padding: '24px' }}>
        <Empty description="通知不存在" />
      </div>
    );
  }

  // 通知類型配置
  const typeConfig = {
    SYSTEM_EVENT: { color: 'blue', text: '系統事件', icon: <InfoCircleOutlined /> },
    BUSINESS_REMINDER: { color: 'green', text: '業務提醒', icon: <BellOutlined /> },
    EXTERNAL_SERVICE: { color: 'orange', text: '外部服務', icon: <BellOutlined /> },
    SECURITY_ALERT: { color: 'red', text: '安全警報', icon: <ExclamationCircleOutlined /> },
    PERFORMANCE_MONITOR: { color: 'purple', text: '性能監控', icon: <InfoCircleOutlined /> },
    DATA_SYNC: { color: 'cyan', text: '數據同步', icon: <InfoCircleOutlined /> }
  };

  // 優先級配置
  const priorityConfig = {
    LOW: { color: 'default', text: '低', level: 1 },
    NORMAL: { color: 'blue', text: '一般', level: 2 },
    HIGH: { color: 'orange', text: '高', level: 3 },
    URGENT: { color: 'red', text: '緊急', level: 4 }
  };

  // 狀態配置
  const statusConfig = {
    PENDING: { color: 'processing', text: '待發送', icon: <ClockCircleOutlined /> },
    SENT: { color: 'success', text: '已發送', icon: <CheckOutlined /> },
    DELIVERED: { color: 'success', text: '已送達', icon: <CheckOutlined /> },
    READ: { color: 'default', text: '已讀取', icon: <CheckOutlined /> },
    FAILED: { color: 'error', text: '發送失敗', icon: <ExclamationCircleOutlined /> }
  };

  const currentType = typeConfig[notification.type as keyof typeof typeConfig] || typeConfig.SYSTEM_EVENT;
  const currentPriority = priorityConfig[notification.priority as keyof typeof priorityConfig] || priorityConfig.NORMAL;
  const currentStatus = statusConfig[notification.status as keyof typeof statusConfig] || statusConfig.PENDING;

  return (
    <div style={{ padding: '24px' }}>
      {/* 頁面標題和操作 */}
      <Card style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Space>
            <Button
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate('/notifications')}
            >
              返回列表
            </Button>
            <Title level={2} style={{ margin: 0 }}>
              <BellOutlined style={{ marginRight: '8px' }} />
              通知詳情
            </Title>
          </Space>
          <Space>
            {!notification.isRead && notification.recipientId && (
              <Button
                type="primary"
                icon={<CheckOutlined />}
                onClick={handleMarkAsRead}
              >
                標記為已讀
              </Button>
            )}
            <Button
              icon={<EditOutlined />}
              onClick={() => navigate(`/notifications/${id}/edit`)}
            >
              編輯
            </Button>
            <Popconfirm
              title="確定要刪除這條通知嗎？"
              onConfirm={handleDelete}
              okText="確定"
              cancelText="取消"
            >
              <Button
                danger
                icon={<DeleteOutlined />}
              >
                刪除
              </Button>
            </Popconfirm>
          </Space>
        </div>
      </Card>

      <Row gutter={24}>
        {/* 主要信息 */}
        <Col span={16}>
          <Card title="通知信息" style={{ marginBottom: '24px' }}>
            <Descriptions column={2} bordered>
              <Descriptions.Item label="標題" span={2}>
                <Space>
                  {!notification.isRead && <Badge status="processing" />}
                  <Text strong style={{ fontSize: '16px' }}>
                    {notification.title}
                  </Text>
                </Space>
              </Descriptions.Item>
              
              <Descriptions.Item label="通知類型">
                <Tag color={currentType.color} icon={currentType.icon}>
                  {currentType.text}
                </Tag>
              </Descriptions.Item>
              
              <Descriptions.Item label="優先級">
                <Tag color={currentPriority.color}>
                  {currentPriority.text}
                </Tag>
              </Descriptions.Item>
              
              <Descriptions.Item label="狀態">
                <Tag color={currentStatus.color} icon={currentStatus.icon}>
                  {currentStatus.text}
                </Tag>
              </Descriptions.Item>
              
              <Descriptions.Item label="已讀狀態">
                <Tag color={notification.isRead ? 'success' : 'processing'}>
                  {notification.isRead ? '已讀' : '未讀'}
                </Tag>
              </Descriptions.Item>
              
              <Descriptions.Item label="內容" span={2}>
                <Paragraph style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                  {notification.content}
                </Paragraph>
              </Descriptions.Item>
            </Descriptions>
          </Card>

          {/* 元數據信息 */}
          {notification.metadata && (
            <Card title="附加信息" style={{ marginBottom: '24px' }}>
              <pre style={{ 
                background: '#f5f5f5', 
                padding: '16px', 
                borderRadius: '6px',
                overflow: 'auto'
              }}>
                {JSON.stringify(notification.metadata, null, 2)}
              </pre>
            </Card>
          )}
        </Col>

        {/* 側邊欄信息 */}
        <Col span={8}>
          {/* 統計信息 */}
          <Card title="統計信息" style={{ marginBottom: '24px' }}>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Statistic
                  title="優先級等級"
                  value={currentPriority.level}
                  suffix={`/ 4`}
                  valueStyle={{ color: currentPriority.color }}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="創建天數"
                  value={dayjs().diff(dayjs(notification.createdAt), 'day')}
                  suffix="天"
                />
              </Col>
            </Row>
          </Card>

          {/* 時間信息 */}
          <Card title="時間信息" style={{ marginBottom: '24px' }}>
            <Timeline>
              <Timeline.Item 
                color="green"
                dot={<ClockCircleOutlined />}
              >
                <div>
                  <Text strong>創建時間</Text>
                  <br />
                  <Text type="secondary">
                    {dayjs(notification.createdAt).format('YYYY-MM-DD HH:mm:ss')}
                  </Text>
                </div>
              </Timeline.Item>
              
              {notification.updatedAt && notification.updatedAt !== notification.createdAt && (
                <Timeline.Item 
                  color="blue"
                  dot={<ClockCircleOutlined />}
                >
                  <div>
                    <Text strong>更新時間</Text>
                    <br />
                    <Text type="secondary">
                      {dayjs(notification.updatedAt).format('YYYY-MM-DD HH:mm:ss')}
                    </Text>
                  </div>
                </Timeline.Item>
              )}
              
              {notification.readAt && (
                <Timeline.Item 
                  color="green"
                  dot={<CheckOutlined />}
                >
                  <div>
                    <Text strong>已讀時間</Text>
                    <br />
                    <Text type="secondary">
                      {dayjs(notification.readAt).format('YYYY-MM-DD HH:mm:ss')}
                    </Text>
                  </div>
                </Timeline.Item>
              )}
              
              {notification.expiresAt && (
                <Timeline.Item 
                  color={dayjs(notification.expiresAt).isBefore(dayjs()) ? 'red' : 'orange'}
                  dot={<ClockCircleOutlined />}
                >
                  <div>
                    <Text strong>過期時間</Text>
                    <br />
                    <Text type="secondary">
                      {dayjs(notification.expiresAt).format('YYYY-MM-DD HH:mm:ss')}
                    </Text>
                    <br />
                    {dayjs(notification.expiresAt).isBefore(dayjs()) ? (
                      <Text type="danger">已過期</Text>
                    ) : (
                      <Text type="warning">
                        還有 {dayjs(notification.expiresAt).diff(dayjs(), 'day')} 天過期
                      </Text>
                    )}
                  </div>
                </Timeline.Item>
              )}
            </Timeline>
          </Card>

          {/* 用戶信息 */}
          <Card title="用戶信息">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="發送者">
                <Space>
                  <UserOutlined />
                  <Text>
                    {notification.sender?.name || '系統'}
                  </Text>
                </Space>
              </Descriptions.Item>
              
              <Descriptions.Item label="接收者">
                <Space>
                  <UserOutlined />
                  <Text>
                    {notification.recipient?.name || '所有用戶'}
                  </Text>
                </Space>
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
      </Row>

      {/* 操作歷史 */}
      <Card title="操作歷史" style={{ marginTop: '24px' }}>
        <Timeline>
          <Timeline.Item color="green">
            <div>
              <Text strong>通知創建</Text>
              <br />
              <Text type="secondary">
                {dayjs(notification.createdAt).format('YYYY-MM-DD HH:mm:ss')} - 
                由 {notification.sender?.name || '系統'} 創建
              </Text>
            </div>
          </Timeline.Item>
          
          {notification.status !== 'PENDING' && (
            <Timeline.Item color="blue">
              <div>
                <Text strong>通知發送</Text>
                <br />
                <Text type="secondary">
                  狀態變更為 {currentStatus.text}
                </Text>
              </div>
            </Timeline.Item>
          )}
          
          {notification.isRead && (
            <Timeline.Item color="green">
              <div>
                <Text strong>標記為已讀</Text>
                <br />
                <Text type="secondary">
                  {dayjs(notification.readAt).format('YYYY-MM-DD HH:mm:ss')} - 
                  由 {notification.recipient?.name} 標記
                </Text>
              </div>
            </Timeline.Item>
          )}
        </Timeline>
      </Card>

      {/* 相關通知提示 */}
      <Card title="相關功能" style={{ marginTop: '24px' }}>
        <Alert
          message="通知管理功能"
          description={
            <div>
              <p>• 您可以編輯此通知的內容和設置</p>
              <p>• 可以刪除此通知（請謹慎操作）</p>
              <p>• 可以查看其他相關通知</p>
              <p>• 可以創建新的通知</p>
            </div>
          }
          type="info"
          showIcon
        />
      </Card>
    </div>
  );
};

export default NotificationDetail;
