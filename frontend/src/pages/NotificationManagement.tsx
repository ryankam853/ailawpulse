import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Tag,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  message,
  Popconfirm,
  Tooltip,
  Alert,
  Badge,
  Typography,
  Descriptions,
  Statistic,
  Row,
  Col,
  Divider,
  InputNumber,
  Switch
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  FilterOutlined,
  BellOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  CheckOutlined,
  SendOutlined,
  FormOutlined,
  ReloadOutlined,
  SettingOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { notificationApi } from '../api/notificationApi';
import { 
  Notification, 
  NotificationFormData, 
  NotificationStats,
  NotificationTemplate 
} from '../types';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { RangePicker } = DatePicker;

const NotificationManagement: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [templateForm] = Form.useForm();

  // 狀態管理
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<NotificationStats | null>(null);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });

  // 模態框狀態
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [templateModalVisible, setTemplateModalVisible] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<NotificationTemplate | null>(null);

  // 篩選狀態
  const [filters, setFilters] = useState({
    type: '',
    priority: '',
    status: '',
    isRead: undefined,
    search: '',
    startDate: '',
    endDate: ''
  });

  // 獲取通知列表
  const fetchNotifications = async (page = 1, pageSize = 10) => {
    try {
      setLoading(true);
      const params = {
        page,
        limit: pageSize,
        ...filters
      };
      
      const response = await notificationApi.getNotifications(params);
      setNotifications(response.notifications);
      setPagination({
        current: response.pagination.page,
        pageSize: response.pagination.limit,
        total: response.pagination.total
      });
    } catch (error) {
      message.error('獲取通知列表失敗');
      console.error('獲取通知列表錯誤:', error);
    } finally {
      setLoading(false);
    }
  };

  // 獲取統計數據
  const fetchStats = async () => {
    try {
      const response = await notificationApi.getNotificationStats('7d');
      setStats(response.stats);
    } catch (error) {
      console.error('獲取統計數據錯誤:', error);
    }
  };

  // 初始化
  useEffect(() => {
    fetchNotifications();
    fetchStats();
  }, []);

  // 處理篩選變化
  const handleFilterChange = (key: string, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    setPagination(prev => ({ ...prev, current: 1 }));
    fetchNotifications(1, pagination.pageSize);
  };

  // 處理分頁變化
  const handleTableChange = (pagination: any, filters: any, sorter: any) => {
    if (pagination.current && pagination.pageSize) {
      fetchNotifications(pagination.current, pagination.pageSize);
    }
  };

  // 創建通知
  const handleCreate = async (values: NotificationFormData) => {
    try {
      await notificationApi.createNotification(values);
      message.success('通知創建成功');
      setCreateModalVisible(false);
      form.resetFields();
      fetchNotifications();
      fetchStats();
    } catch (error) {
      message.error('通知創建失敗');
    }
  };

  // 發送通知
  const handleSend = async (values: NotificationFormData) => {
    try {
      await notificationApi.sendNotification(values);
      message.success('通知發送成功');
      setCreateModalVisible(false);
      form.resetFields();
      fetchNotifications();
      fetchStats();
    } catch (error) {
      message.error('通知發送失敗');
    }
  };

  // 標記為已讀
  const handleMarkAsRead = async (id: string) => {
    try {
      await notificationApi.markAsRead(id);
      message.success('已標記為已讀');
      fetchNotifications();
      fetchStats();
    } catch (error) {
      message.error('操作失敗');
    }
  };

  // 標記所有為已讀
  const handleMarkAllAsRead = async () => {
    try {
      const response = await notificationApi.markAllAsRead();
      message.success(`已標記 ${response.updatedCount} 條通知為已讀`);
      fetchNotifications();
      fetchStats();
    } catch (error) {
      message.error('操作失敗');
    }
  };

  // 刪除通知
  const handleDelete = async (id: string) => {
    try {
      await notificationApi.deleteNotification(id);
      message.success('通知刪除成功');
      fetchNotifications();
      fetchStats();
    } catch (error) {
      message.error('通知刪除失敗');
    }
  };

  // 使用模板
  const handleUseTemplate = (template: NotificationTemplate) => {
    setSelectedTemplate(template);
    setTemplateModalVisible(true);
  };

  // 處理模板變量
  const handleTemplateSubmit = (values: Record<string, any>) => {
    if (!selectedTemplate) return;

    const title = selectedTemplate.title.replace(/\{(\w+)\}/g, (match, key) => values[key] || match);
    const content = selectedTemplate.content.replace(/\{(\w+)\}/g, (match, key) => values[key] || match);

    form.setFieldsValue({
      title,
      content,
      type: selectedTemplate.type,
      priority: selectedTemplate.priority
    });

    setTemplateModalVisible(false);
    setCreateModalVisible(true);
  };

  // 表格列定義
  const columns = [
    {
      title: '標題',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: Notification) => (
        <Space>
          {!record.isRead && <Badge status="processing" />}
          <Text strong={!record.isRead}>{text}</Text>
        </Space>
      )
    },
    {
      title: '類型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => {
        const typeMap: Record<string, { color: string; text: string }> = {
          SYSTEM_EVENT: { color: 'blue', text: '系統事件' },
          BUSINESS_REMINDER: { color: 'green', text: '業務提醒' },
          EXTERNAL_SERVICE: { color: 'orange', text: '外部服務' },
          SECURITY_ALERT: { color: 'red', text: '安全警報' },
          PERFORMANCE_MONITOR: { color: 'purple', text: '性能監控' },
          DATA_SYNC: { color: 'cyan', text: '數據同步' }
        };
        const config = typeMap[type] || { color: 'default', text: type };
        return <Tag color={config.color}>{config.text}</Tag>;
      }
    },
    {
      title: '優先級',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority: string) => {
        const priorityMap: Record<string, { color: string; text: string }> = {
          LOW: { color: 'default', text: '低' },
          NORMAL: { color: 'blue', text: '一般' },
          HIGH: { color: 'orange', text: '高' },
          URGENT: { color: 'red', text: '緊急' }
        };
        const config = priorityMap[priority] || { color: 'default', text: priority };
        return <Tag color={config.color}>{config.text}</Tag>;
      }
    },
    {
      title: '狀態',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const statusMap: Record<string, { color: string; text: string }> = {
          PENDING: { color: 'processing', text: '待發送' },
          SENT: { color: 'success', text: '已發送' },
          DELIVERED: { color: 'success', text: '已送達' },
          READ: { color: 'default', text: '已讀取' },
          FAILED: { color: 'error', text: '發送失敗' }
        };
        const config = statusMap[status] || { color: 'default', text: status };
        return <Tag color={config.color}>{config.text}</Tag>;
      }
    },
    {
      title: '發送者',
      dataIndex: 'sender',
      key: 'sender',
      render: (sender: any) => sender?.name || '系統'
    },
    {
      title: '接收者',
      dataIndex: 'recipient',
      key: 'recipient',
      render: (recipient: any) => recipient?.name || '所有用戶'
    },
    {
      title: '創建時間',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm')
    },
    {
      title: '操作',
      key: 'action',
      render: (_text: any, record: Notification) => (
        <Space size="small">
          <Tooltip title="查看詳情">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => navigate(`/notifications/${record.id}`)}
            />
          </Tooltip>
          {!record.isRead && record.recipientId && (
            <Tooltip title="標記為已讀">
              <Button
                type="text"
                icon={<CheckOutlined />}
                onClick={() => handleMarkAsRead(record.id)}
              />
            </Tooltip>
          )}
          <Tooltip title="編輯">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => navigate(`/notifications/${record.id}/edit`)}
            />
          </Tooltip>
          <Popconfirm
            title="確定要刪除這條通知嗎？"
            onConfirm={() => handleDelete(record.id)}
            okText="確定"
            cancelText="取消"
          >
            <Tooltip title="刪除">
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <Title level={2} style={{ margin: 0 }}>
            <BellOutlined style={{ marginRight: '8px' }} />
            通知管理
          </Title>
          <Space>
            <Button
              icon={<FormOutlined />}
              onClick={() => setTemplateModalVisible(true)}
            >
              使用模板
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setCreateModalVisible(true)}
            >
              創建通知
            </Button>
          </Space>
        </div>

        {/* 統計卡片 */}
        {stats && (
          <Row gutter={16} style={{ marginBottom: '24px' }}>
            <Col span={6}>
              <Card>
                <Statistic
                  title="總通知數"
                  value={stats.totalCount}
                  prefix={<BellOutlined />}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic
                  title="未讀通知"
                  value={stats.unreadCount}
                  prefix={<Badge count={stats.unreadCount} />}
                  valueStyle={{ color: stats.unreadCount > 0 ? '#cf1322' : '#3f8600' }}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic
                  title="高優先級"
                  value={stats.priorityStats.find(p => p.priority === 'HIGH')?.count || 0}
                  valueStyle={{ color: '#cf1322' }}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic
                  title="緊急通知"
                  value={stats.priorityStats.find(p => p.priority === 'URGENT')?.count || 0}
                  valueStyle={{ color: '#cf1322' }}
                />
              </Card>
            </Col>
          </Row>
        )}

        {/* 篩選器 */}
        <Card style={{ marginBottom: '16px' }}>
          <Row gutter={16} align="middle">
            <Col span={6}>
              <Input
                placeholder="搜索標題或內容"
                prefix={<SearchOutlined />}
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                allowClear
              />
            </Col>
            <Col span={4}>
              <Select
                placeholder="通知類型"
                value={filters.type}
                onChange={(value) => handleFilterChange('type', value)}
                allowClear
                style={{ width: '100%' }}
              >
                <Select.Option value="SYSTEM_EVENT">系統事件</Select.Option>
                <Select.Option value="BUSINESS_REMINDER">業務提醒</Select.Option>
                <Select.Option value="EXTERNAL_SERVICE">外部服務</Select.Option>
                <Select.Option value="SECURITY_ALERT">安全警報</Select.Option>
                <Select.Option value="PERFORMANCE_MONITOR">性能監控</Select.Option>
                <Select.Option value="DATA_SYNC">數據同步</Select.Option>
              </Select>
            </Col>
            <Col span={4}>
              <Select
                placeholder="優先級"
                value={filters.priority}
                onChange={(value) => handleFilterChange('priority', value)}
                allowClear
                style={{ width: '100%' }}
              >
                <Select.Option value="LOW">低</Select.Option>
                <Select.Option value="NORMAL">一般</Select.Option>
                <Select.Option value="HIGH">高</Select.Option>
                <Select.Option value="URGENT">緊急</Select.Option>
              </Select>
            </Col>
            <Col span={4}>
              <Select
                placeholder="狀態"
                value={filters.status}
                onChange={(value) => handleFilterChange('status', value)}
                allowClear
                style={{ width: '100%' }}
              >
                <Select.Option value="PENDING">待發送</Select.Option>
                <Select.Option value="SENT">已發送</Select.Option>
                <Select.Option value="DELIVERED">已送達</Select.Option>
                <Select.Option value="READ">已讀取</Select.Option>
                <Select.Option value="FAILED">發送失敗</Select.Option>
              </Select>
            </Col>
            <Col span={4}>
              <Select
                placeholder="已讀狀態"
                value={filters.isRead}
                onChange={(value) => handleFilterChange('isRead', value)}
                allowClear
                style={{ width: '100%' }}
              >
                <Select.Option value={true}>已讀</Select.Option>
                <Select.Option value={false}>未讀</Select.Option>
              </Select>
            </Col>
            <Col span={2}>
              <Button
                icon={<ReloadOutlined />}
                onClick={() => {
                  setFilters({
                    type: '',
                    priority: '',
                    status: '',
                    isRead: undefined,
                    search: '',
                    startDate: '',
                    endDate: ''
                  });
                  fetchNotifications();
                }}
              >
                重置
              </Button>
            </Col>
          </Row>
        </Card>

        {/* 操作按鈕 */}
        <div style={{ marginBottom: '16px' }}>
          <Space>
            <Button
              icon={<CheckOutlined />}
              onClick={handleMarkAllAsRead}
              disabled={!stats?.unreadCount}
            >
              全部標記為已讀
            </Button>
            <Button
              icon={<SendOutlined />}
              onClick={() => setCreateModalVisible(true)}
            >
              發送通知
            </Button>
          </Space>
        </div>

        {/* 通知列表 */}
        <Table
          columns={columns}
          dataSource={notifications}
          rowKey="id"
          loading={loading}
          pagination={{
            ...pagination,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `第 ${range[0]}-${range[1]} 條，共 ${total} 條`
          }}
          onChange={handleTableChange}
        />
      </Card>

      {/* 創建/編輯通知模態框 */}
      <Modal
        title="創建通知"
        open={createModalVisible}
        onCancel={() => setCreateModalVisible(false)}
        footer={null}
        width={800}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreate}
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
                rules={[{ required: true, message: '請輸入標題' }]}
              >
                <Input placeholder="請輸入通知標題" />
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
              >
                <DatePicker
                  showTime
                  placeholder="選擇過期時間"
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="content"
            label="內容"
            rules={[{ required: true, message: '請輸入通知內容' }]}
          >
            <TextArea
              rows={4}
              placeholder="請輸入通知內容"
            />
          </Form.Item>

          <Form.Item
            name="recipientIds"
            label="接收者"
            rules={[{ required: true, message: '請選擇接收者' }]}
          >
            <Select
              mode="multiple"
              placeholder="請選擇接收者"
              showSearch
              optionFilterProp="children"
            >
              <Select.Option value="all">所有用戶</Select.Option>
              <Select.Option value="admin">管理員</Select.Option>
              <Select.Option value="lawyer">律師</Select.Option>
              <Select.Option value="staff">員工</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                創建通知
              </Button>
              <Button onClick={() => setCreateModalVisible(false)}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 模板選擇模態框 */}
      <Modal
        title="選擇通知模板"
        open={templateModalVisible}
        onCancel={() => setTemplateModalVisible(false)}
        footer={null}
        width={600}
      >
        <div>
          <Alert
            message="選擇模板後，您可以自定義變量內容"
            type="info"
            style={{ marginBottom: '16px' }}
          />
          
          <Row gutter={[16, 16]}>
            {[
              {
                id: 'CASE_DEADLINE_REMINDER',
                name: '案件截止提醒',
                title: '案件截止提醒 - {caseName}',
                content: '案件 {caseName} 將於 {deadline} 截止，請及時處理。',
                type: 'BUSINESS_REMINDER',
                priority: 'HIGH',
                variables: ['caseName', 'deadline'],
                description: '提醒律師案件即將截止',
                color: 'green'
              },
              {
                id: 'PAYMENT_DUE_REMINDER',
                name: '付款到期提醒',
                title: '付款到期提醒 - {clientName}',
                content: '客戶 {clientName} 的付款 {amount} 將於 {dueDate} 到期，請及時跟進。',
                type: 'BUSINESS_REMINDER',
                priority: 'HIGH',
                variables: ['clientName', 'amount', 'dueDate'],
                description: '提醒客戶付款即將到期',
                color: 'orange'
              },
              {
                id: 'SYSTEM_MAINTENANCE',
                name: '系統維護通知',
                title: '系統維護通知',
                content: '系統將於 {startTime} 進行維護，預計維護時間 {duration}，期間可能無法正常使用。',
                type: 'SYSTEM_EVENT',
                priority: 'NORMAL',
                variables: ['startTime', 'duration'],
                description: '系統維護相關通知',
                color: 'blue'
              },
              {
                id: 'NEW_USER_REGISTRATION',
                name: '新用戶註冊通知',
                title: '新用戶註冊 - {userName}',
                content: '新用戶 {userName} 已註冊，請及時審核其權限設置。',
                type: 'SYSTEM_EVENT',
                priority: 'NORMAL',
                variables: ['userName'],
                description: '新用戶註冊提醒',
                color: 'purple'
              },
              {
                id: 'SECURITY_ALERT',
                name: '安全警報',
                title: '安全警報 - {alertType}',
                content: '檢測到 {alertType} 安全事件，請立即檢查系統安全狀態。',
                type: 'SECURITY_ALERT',
                priority: 'URGENT',
                variables: ['alertType'],
                description: '系統安全相關警報',
                color: 'red'
              }
            ].map(template => (
              <Col span={12} key={template.id}>
                <Card
                  hoverable
                  onClick={() => handleUseTemplate(template as NotificationTemplate)}
                  style={{ cursor: 'pointer' }}
                >
                  <div style={{ textAlign: 'center' }}>
                    <BellOutlined style={{ fontSize: '24px', color: template.color, marginBottom: '8px' }} />
                    <div>
                      <Text strong>{template.name}</Text>
                    </div>
                    <div>
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        {template.description}
                      </Text>
                    </div>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </Modal>
    </div>
  );
};

export default NotificationManagement;
