import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Button,
  Space,
  Form,
  Input,
  Select,
  DatePicker,
  message,
  Row,
  Col,
  Typography,
  Alert,
  Divider,
  Popconfirm
} from 'antd';
import {
  ArrowLeftOutlined,
  SaveOutlined,
  DeleteOutlined,
  BellOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { notificationApi } from '../api/notificationApi';
import { Notification, NotificationFormData } from '../types';

const { Title, Text } = Typography;
const { TextArea } = Input;

const NotificationEdit: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  
  const [notification, setNotification] = useState<Notification | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // 獲取通知詳情
  const fetchNotificationDetail = async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      const response = await notificationApi.getNotificationById(id);
      setNotification(response.notification);
      
      // 設置表單初始值
      form.setFieldsValue({
        title: response.notification.title,
        content: response.notification.content,
        type: response.notification.type,
        priority: response.notification.priority,
        recipientIds: response.notification.recipientId ? [response.notification.recipientId] : [],
        expiresAt: response.notification.expiresAt ? dayjs(response.notification.expiresAt) : undefined,
        metadata: response.notification.metadata ? JSON.stringify(response.notification.metadata, null, 2) : ''
      });
    } catch (error) {
      message.error('獲取通知詳情失敗');
      console.error('獲取通知詳情錯誤:', error);
    } finally {
      setLoading(false);
    }
  };

  // 保存通知
  const handleSave = async (values: any) => {
    if (!id) return;
    
    try {
      setSaving(true);
      
      // 處理表單數據
      const updateData: Partial<NotificationFormData> = {
        title: values.title,
        content: values.content,
        type: values.type,
        priority: values.priority,
        recipientIds: values.recipientIds,
        expiresAt: values.expiresAt ? values.expiresAt.toISOString() : undefined
      };

      // 處理元數據
      if (values.metadata && values.metadata.trim()) {
        try {
          updateData.metadata = JSON.parse(values.metadata);
        } catch (error) {
          message.error('元數據格式不正確，請檢查JSON格式');
          return;
        }
      }

      await notificationApi.updateNotification(id, updateData);
      message.success('通知更新成功');
      navigate(`/notifications/${id}`);
    } catch (error) {
      message.error('通知更新失敗');
      console.error('更新通知錯誤:', error);
    } finally {
      setSaving(false);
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
        <Alert
          message="通知不存在"
          description="無法找到要編輯的通知"
          type="error"
          showIcon
        />
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      {/* 頁面標題和操作 */}
      <Card style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Space>
            <Button
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate(`/notifications/${id}`)}
            >
              返回詳情
            </Button>
            <Title level={2} style={{ margin: 0 }}>
              <BellOutlined style={{ marginRight: '8px' }} />
              編輯通知
            </Title>
          </Space>
          <Space>
            <Popconfirm
              title="確定要刪除此通知嗎？"
              description="此操作無法撤銷"
              onConfirm={handleDelete}
              okText="確定"
              cancelText="取消"
              okType="danger"
            >
              <Button
                danger
                icon={<DeleteOutlined />}
              >
                刪除通知
              </Button>
            </Popconfirm>
          </Space>
        </div>
      </Card>

      {/* 編輯表單 */}
      <Card>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSave}
          initialValues={{
            type: 'SYSTEM_EVENT',
            priority: 'NORMAL'
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="title"
                label="標題"
                rules={[
                  { required: true, message: '請輸入標題' },
                  { max: 200, message: '標題不能超過200個字符' }
                ]}
              >
                <Input 
                  placeholder="請輸入通知標題"
                  showCount
                  maxLength={200}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="type"
                label="通知類型"
                rules={[{ required: true, message: '請選擇通知類型' }]}
              >
                <Select>
                  <Select.Option value="SYSTEM_EVENT">系統事件</Select.Option>
                  <Select.Option value="BUSINESS_REMINDER">業務提醒</Select.Option>
                  <Select.Option value="EXTERNAL_SERVICE">外部服務</Select.Option>
                  <Select.Option value="SECURITY_ALERT">安全警報</Select.Option>
                  <Select.Option value="PERFORMANCE_MONITOR">性能監控</Select.Option>
                  <Select.Option value="DATA_SYNC">數據同步</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="priority"
                label="優先級"
                rules={[{ required: true, message: '請選擇優先級' }]}
              >
                <Select>
                  <Select.Option value="LOW">低</Select.Option>
                  <Select.Option value="NORMAL">一般</Select.Option>
                  <Select.Option value="HIGH">高</Select.Option>
                  <Select.Option value="URGENT">緊急</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="expiresAt"
                label="過期時間"
                tooltip="設置通知的過期時間，過期後通知將自動失效"
              >
                <DatePicker
                  showTime
                  placeholder="選擇過期時間"
                  style={{ width: '100%' }}
                  disabledDate={(current) => current && current < dayjs().startOf('day')}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="content"
            label="內容"
            rules={[
              { required: true, message: '請輸入通知內容' },
              { max: 2000, message: '內容不能超過2000個字符' }
            ]}
          >
            <TextArea
              rows={6}
              placeholder="請輸入通知內容"
              showCount
              maxLength={2000}
            />
          </Form.Item>

          <Form.Item
            name="recipientIds"
            label="接收者"
            rules={[{ required: true, message: '請選擇接收者' }]}
            tooltip="選擇通知的接收者，可以選擇多個用戶"
          >
            <Select
              mode="multiple"
              placeholder="請選擇接收者"
              showSearch
              optionFilterProp="children"
              allowClear
            >
              <Select.Option value="all">所有用戶</Select.Option>
              <Select.Option value="admin">管理員</Select.Option>
              <Select.Option value="lawyer">律師</Select.Option>
              <Select.Option value="staff">員工</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="metadata"
            label="元數據"
            tooltip="額外的JSON格式數據，用於存儲通知的附加信息"
          >
            <TextArea
              rows={4}
              placeholder='{"key": "value"}'
              showCount
              maxLength={1000}
            />
          </Form.Item>

          <Divider />

          {/* 當前通知信息 */}
          <Alert
            message="當前通知信息"
            description={
              <div>
                <p><strong>創建時間：</strong>{dayjs(notification.createdAt).format('YYYY-MM-DD HH:mm:ss')}</p>
                <p><strong>創建者：</strong>{notification.sender?.name || '系統'}</p>
                <p><strong>當前狀態：</strong>{notification.status}</p>
                <p><strong>已讀狀態：</strong>{notification.isRead ? '已讀' : '未讀'}</p>
                {notification.readAt && (
                  <p><strong>已讀時間：</strong>{dayjs(notification.readAt).format('YYYY-MM-DD HH:mm:ss')}</p>
                )}
              </div>
            }
            type="info"
            showIcon
            style={{ marginBottom: '24px' }}
          />

          <Form.Item>
            <Space size="large">
              <Button
                type="primary"
                htmlType="submit"
                icon={<SaveOutlined />}
                loading={saving}
                size="large"
              >
                保存更改
              </Button>
              <Button
                onClick={() => navigate(`/notifications/${id}`)}
                size="large"
              >
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      {/* 編輯提示 */}
      <Card style={{ marginTop: '24px' }}>
        <Alert
          message="編輯注意事項"
          description={
            <div>
              <p>• 修改通知內容後，已發送的通知狀態不會改變</p>
              <p>• 修改接收者後，新接收者將收到通知</p>
              <p>• 設置過期時間後，過期通知將自動失效</p>
              <p>• 元數據必須是有效的JSON格式</p>
              <p>• 刪除通知操作無法撤銷，請謹慎操作</p>
            </div>
          }
          type="warning"
          showIcon
        />
      </Card>
    </div>
  );
};

export default NotificationEdit;
