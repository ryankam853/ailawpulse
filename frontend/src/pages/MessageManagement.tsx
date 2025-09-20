import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Space,
  Card,
  Tag,
  Badge,
  Popconfirm,
  message as antMessage,
  Row,
  Col,
  Statistic,
  Tooltip,
  Switch,
  Checkbox,
  Typography,
  Divider,
  Avatar,
  List,
  Empty,
  Spin
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  SendOutlined,
  StarOutlined,
  StarFilled,
  ExclamationCircleOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  UserOutlined,
  BellOutlined,
  InboxOutlined,
  SearchOutlined,
  FilterOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { Option } = Select;

interface Message {
  id: string;
  title: string;
  content: string;
  type: 'INTERNAL' | 'ANNOUNCEMENT' | 'NOTIFICATION' | 'REMINDER' | 'URGENT';
  status: 'UNREAD' | 'READ' | 'ARCHIVED' | 'DELETED';
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  senderId: string;
  receiverId?: string;
  isPublic: boolean;
  isUrgent: boolean;
  isPinned: boolean;
  readAt?: string;
  createdAt: string;
  updatedAt: string;
  sender: {
    id: string;
    name: string;
    username: string;
  };
  receiver?: {
    id: string;
    name: string;
    username: string;
  };
}

interface MessageStats {
  total: number;
  unread: number;
  urgent: number;
  pinned: number;
}

interface User {
  id: string;
  name: string;
  username: string;
  email?: string;
  role: string;
}

const MessageManagement: React.FC = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<MessageStats>({ total: 0, unread: 0, urgent: 0, pinned: 0 });
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [filters, setFilters] = useState({
    status: '',
    type: '',
    priority: '',
    search: '',
    isPublic: undefined,
    isUrgent: undefined,
    isPinned: undefined
  });
  const [selectedRowKeys, setSelectedRowKeys] = useState<string[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);

  // 獲取消息列表
  const fetchMessages = async (page = 1, pageSize = 10) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: pageSize.toString(),
        ...Object.fromEntries(Object.entries(filters).filter(([_, value]) => value !== '' && value !== undefined))
      });

      const response = await api.get(`/messages?${params}`);
      setMessages(response.data.messages);
      setPagination({
        current: response.data.pagination.page,
        pageSize: response.data.pagination.limit,
        total: response.data.pagination.total
      });
    } catch (error) {
      antMessage.error('獲取消息列表失敗');
    } finally {
      setLoading(false);
    }
  };

  // 獲取消息統計
  const fetchStats = async () => {
    try {
      const response = await api.get('/messages/stats/overview');
      setStats(response.data);
    } catch (error) {
      console.error('獲取統計失敗:', error);
    }
  };

  // 獲取用戶列表
  const fetchUsers = async () => {
    try {
      setUsersLoading(true);
      const response = await api.getUsersForSelection();
      const userList = response.users || response.data?.users || response;
      setUsers(Array.isArray(userList) ? userList : []);
    } catch (error) {
      console.error('獲取用戶列表失敗:', error);
      antMessage.error('獲取用戶列表失敗');
      setUsers([]);
    } finally {
      setUsersLoading(false);
    }
  };

  // 創建消息
  const handleCreateMessage = async (values: any) => {
    try {
      await api.post('/messages', values);
      antMessage.success('消息創建成功');
      setModalVisible(false);
      form.resetFields();
      fetchMessages();
      fetchStats();
    } catch (error) {
      antMessage.error('創建消息失敗');
    }
  };

  // 更新消息
  const handleUpdateMessage = async (values: any) => {
    if (!selectedMessage) return;
    try {
      await api.put(`/messages/${selectedMessage.id}`, values);
      antMessage.success('消息更新成功');
      setModalVisible(false);
      setSelectedMessage(null);
      form.resetFields();
      fetchMessages();
    } catch (error) {
      antMessage.error('更新消息失敗');
    }
  };

  // 刪除消息
  const handleDeleteMessage = async (id: string) => {
    try {
      await api.delete(`/messages/${id}`);
      antMessage.success('消息刪除成功');
      fetchMessages();
      fetchStats();
    } catch (error) {
      antMessage.error('刪除消息失敗');
    }
  };

  // 標記為已讀
  const handleMarkAsRead = async (id: string) => {
    try {
      await api.put(`/messages/${id}/read`);
      fetchMessages();
      fetchStats();
    } catch (error) {
      antMessage.error('標記為已讀失敗');
    }
  };

  // 標記為已歸檔
  const handleMarkAsArchived = async (id: string) => {
    try {
      await api.put(`/messages/${id}/archive`);
      antMessage.success('消息已歸檔');
      fetchMessages();
      fetchStats();
    } catch (error) {
      antMessage.error('歸檔消息失敗');
    }
  };

  // 批量標記為已讀
  const handleBatchMarkAsRead = async () => {
    if (selectedRowKeys.length === 0) {
      antMessage.warning('請選擇要標記的消息');
      return;
    }
    try {
      await api.post('/messages/batch/read', { messageIds: selectedRowKeys });
      antMessage.success('批量標記成功');
      setSelectedRowKeys([]);
      fetchMessages();
      fetchStats();
    } catch (error) {
      antMessage.error('批量標記失敗');
    }
  };

  // 查看消息詳情
  const handleViewMessage = async (id: string) => {
    try {
      const response = await api.get(`/messages/${id}`);
      setSelectedMessage(response.data);
      setDetailModalVisible(true);
    } catch (error) {
      antMessage.error('獲取消息詳情失敗');
    }
  };

  // 編輯消息
  const handleEditMessage = (message: Message) => {
    setSelectedMessage(message);
    form.setFieldsValue({
      title: message.title,
      content: message.content,
      type: message.type,
      priority: message.priority,
      receiverId: message.receiverId,
      isPublic: message.isPublic,
      isUrgent: message.isUrgent,
      isPinned: message.isPinned
    });
    setModalVisible(true);
  };

  // 處理表格變化
  const handleTableChange = (pagination: any, filters: any, sorter: any) => {
    fetchMessages(pagination.current, pagination.pageSize);
  };

  // 處理篩選
  const handleFilterChange = (key: string, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    fetchMessages(1, pagination.pageSize);
  };

  // 重置篩選
  const handleResetFilters = () => {
    setFilters({
      status: '',
      type: '',
      priority: '',
      search: '',
      isPublic: undefined,
      isUrgent: undefined,
      isPinned: undefined
    });
    fetchMessages(1, pagination.pageSize);
  };

  useEffect(() => {
    fetchMessages();
    fetchStats();
    fetchUsers();
  }, []);

  // 表格列定義
  const columns = [
    {
      title: '標題',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: Message) => (
        <Space>
          {record.isPinned && <StarFilled style={{ color: '#faad14' }} />}
          {record.isUrgent && <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />}
          {record.status === 'UNREAD' && <Badge status="processing" />}
          <Text strong={record.status === 'UNREAD'}>{text}</Text>
        </Space>
      )
    },
    {
      title: '類型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => {
        const typeMap = {
          INTERNAL: { color: 'blue', text: '內部消息' },
          ANNOUNCEMENT: { color: 'green', text: '公告' },
          NOTIFICATION: { color: 'orange', text: '通知' },
          REMINDER: { color: 'purple', text: '提醒' },
          URGENT: { color: 'red', text: '緊急' }
        };
        const config = typeMap[type as keyof typeof typeMap];
        return <Tag color={config.color}>{config.text}</Tag>;
      }
    },
    {
      title: '優先級',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority: string) => {
        const priorityMap = {
          LOW: { color: 'default', text: '低' },
          NORMAL: { color: 'blue', text: '一般' },
          HIGH: { color: 'orange', text: '高' },
          URGENT: { color: 'red', text: '緊急' }
        };
        const config = priorityMap[priority as keyof typeof priorityMap];
        return <Tag color={config.color}>{config.text}</Tag>;
      }
    },
    {
      title: '發送者',
      dataIndex: 'sender',
      key: 'sender',
      render: (sender: any) => (
        <Space>
          <Avatar size="small" icon={<UserOutlined />} />
          <Text>{sender.name}</Text>
        </Space>
      )
    },
    {
      title: '接收者',
      dataIndex: 'receiver',
      key: 'receiver',
      render: (receiver: any, record: Message) => {
        if (record.isPublic) {
          return <Tag color="green">公開</Tag>;
        }
        return receiver ? (
          <Space>
            <Avatar size="small" icon={<UserOutlined />} />
            <Text>{receiver.name}</Text>
          </Space>
        ) : (
          <Text type="secondary">-</Text>
        );
      }
    },
    {
      title: '狀態',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const statusMap = {
          UNREAD: { color: 'red', text: '未讀', icon: <ClockCircleOutlined /> },
          READ: { color: 'green', text: '已讀', icon: <CheckCircleOutlined /> },
          ARCHIVED: { color: 'default', text: '已歸檔', icon: <InboxOutlined /> }
        };
        const config = statusMap[status as keyof typeof statusMap];
        return (
          <Tag color={config.color} icon={config.icon}>
            {config.text}
          </Tag>
        );
      }
    },
    {
      title: '創建時間',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => new Date(date).toLocaleString('zh-TW')
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Message) => (
        <Space>
          <Tooltip title="查看詳情">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => handleViewMessage(record.id)}
            />
          </Tooltip>
          {record.senderId === user?.id && (
            <Tooltip title="編輯">
              <Button
                type="text"
                icon={<EditOutlined />}
                onClick={() => handleEditMessage(record)}
              />
            </Tooltip>
          )}
          {record.status === 'UNREAD' && record.receiverId === user?.id && (
            <Tooltip title="標記為已讀">
              <Button
                type="text"
                icon={<CheckCircleOutlined />}
                onClick={() => handleMarkAsRead(record.id)}
              />
            </Tooltip>
          )}
          {record.status !== 'ARCHIVED' && (
            <Tooltip title="歸檔">
              <Button
                type="text"
                icon={<InboxOutlined />}
                onClick={() => handleMarkAsArchived(record.id)}
              />
            </Tooltip>
          )}
          <Popconfirm
            title="確定要刪除這條消息嗎？"
            onConfirm={() => handleDeleteMessage(record.id)}
            okText="確定"
            cancelText="取消"
          >
            <Tooltip title="刪除">
              <Button type="text" danger icon={<DeleteOutlined />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <>
      <SidebarNavigation
        modules={navigationModules}
        categories={navigationCategories}
        userPermissions={user?.role === 'ADMIN' ? ['ADMIN'] : []}
        onModuleClick={(module) => {
          console.log('模塊點擊:', module.name);
        }}
        onCategoryToggle={(categoryId) => {
          console.log('分類切換:', categoryId);
        }}
      />
      <div style={{ padding: '24px' }}>
        <Title level={2}>
          <BellOutlined style={{ marginRight: '8px' }} />
          消息管理
        </Title>

      {/* 統計卡片 */}
      <Row gutter={16} style={{ marginBottom: '24px' }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="總消息數"
              value={stats.total}
              prefix={<InboxOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="未讀消息"
              value={stats.unread}
              valueStyle={{ color: '#cf1322' }}
              prefix={<BellOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="緊急消息"
              value={stats.urgent}
              valueStyle={{ color: '#fa541c' }}
              prefix={<ExclamationCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="置頂消息"
              value={stats.pinned}
              valueStyle={{ color: '#faad14' }}
              prefix={<StarFilled />}
            />
          </Card>
        </Col>
      </Row>

      {/* 篩選和操作區域 */}
      <Card style={{ marginBottom: '16px' }}>
        <Row gutter={16} align="middle">
          <Col span={6}>
            <Input
              placeholder="搜尋標題或內容"
              prefix={<SearchOutlined />}
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              allowClear
            />
          </Col>
          <Col span={4}>
            <Select
              placeholder="消息類型"
              style={{ width: '100%' }}
              value={filters.type}
              onChange={(value) => handleFilterChange('type', value)}
              allowClear
            >
              <Option value="INTERNAL">內部消息</Option>
              <Option value="ANNOUNCEMENT">公告</Option>
              <Option value="NOTIFICATION">通知</Option>
              <Option value="REMINDER">提醒</Option>
              <Option value="URGENT">緊急</Option>
            </Select>
          </Col>
          <Col span={4}>
            <Select
              placeholder="消息狀態"
              style={{ width: '100%' }}
              value={filters.status}
              onChange={(value) => handleFilterChange('status', value)}
              allowClear
            >
              <Option value="UNREAD">未讀</Option>
              <Option value="READ">已讀</Option>
              <Option value="ARCHIVED">已歸檔</Option>
            </Select>
          </Col>
          <Col span={4}>
            <Select
              placeholder="優先級"
              style={{ width: '100%' }}
              value={filters.priority}
              onChange={(value) => handleFilterChange('priority', value)}
              allowClear
            >
              <Option value="LOW">低</Option>
              <Option value="NORMAL">一般</Option>
              <Option value="HIGH">高</Option>
              <Option value="URGENT">緊急</Option>
            </Select>
          </Col>
          <Col span={6}>
            <Space>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => {
                  setSelectedMessage(null);
                  form.resetFields();
                  setModalVisible(true);
                }}
              >
                發送消息
              </Button>
              <Button
                icon={<ReloadOutlined />}
                onClick={() => {
                  fetchMessages();
                  fetchStats();
                }}
              >
                刷新
              </Button>
              <Button
                icon={<FilterOutlined />}
                onClick={handleResetFilters}
              >
                重置篩選
              </Button>
              {selectedRowKeys.length > 0 && (
                <Button
                  type="default"
                  onClick={handleBatchMarkAsRead}
                >
                  批量標記已讀 ({selectedRowKeys.length})
                </Button>
              )}
            </Space>
          </Col>
        </Row>
      </Card>

      {/* 消息列表 */}
      <Card>
        <Table
          columns={columns}
          dataSource={messages}
          rowKey="id"
          loading={loading}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `第 ${range[0]}-${range[1]} 條，共 ${total} 條`
          }}
          onChange={handleTableChange}
          rowSelection={{
            selectedRowKeys,
            onChange: (selectedRowKeys: React.Key[]) => setSelectedRowKeys(selectedRowKeys as string[]),
            getCheckboxProps: (record: Message) => ({
              disabled: record.status === 'READ' || record.senderId === user?.id
            })
          }}
          locale={{
            emptyText: (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="暫無消息"
              />
            )
          }}
        />
      </Card>

      {/* 創建/編輯消息模態框 */}
      <Modal
        title={selectedMessage ? '編輯消息' : '發送新消息'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setSelectedMessage(null);
          form.resetFields();
        }}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={selectedMessage ? handleUpdateMessage : handleCreateMessage}
        >
          <Form.Item
            name="title"
            label="標題"
            rules={[{ required: true, message: '請輸入標題' }]}
          >
            <Input placeholder="請輸入消息標題" />
          </Form.Item>

          <Form.Item
            name="content"
            label="內容"
            rules={[{ required: true, message: '請輸入內容' }]}
          >
            <TextArea
              rows={6}
              placeholder="請輸入消息內容"
              showCount
              maxLength={1000}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="type"
                label="消息類型"
                initialValue="INTERNAL"
              >
                <Select>
                  <Option value="INTERNAL">內部消息</Option>
                  <Option value="ANNOUNCEMENT">公告</Option>
                  <Option value="NOTIFICATION">通知</Option>
                  <Option value="REMINDER">提醒</Option>
                  <Option value="URGENT">緊急</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="priority"
                label="優先級"
                initialValue="NORMAL"
              >
                <Select>
                  <Option value="LOW">低</Option>
                  <Option value="NORMAL">一般</Option>
                  <Option value="HIGH">高</Option>
                  <Option value="URGENT">緊急</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="receiverId"
            label="接收者"
          >
            <Select
              placeholder="選擇接收者（留空為公開消息）"
              allowClear
              showSearch
              loading={usersLoading}
              filterOption={(input, option) =>
                (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
              }
            >
              {users.map(userItem => (
                <Option key={userItem.id} value={userItem.id}>
                  {userItem.name} ({userItem.username})
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="isPublic"
                label="公開消息"
                valuePropName="checked"
                initialValue={false}
              >
                <Switch />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="isUrgent"
                label="緊急消息"
                valuePropName="checked"
                initialValue={false}
              >
                <Switch />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="isPinned"
                label="置頂消息"
                valuePropName="checked"
                initialValue={false}
              >
                <Switch />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" icon={<SendOutlined />}>
                {selectedMessage ? '更新' : '發送'}
              </Button>
              <Button onClick={() => {
                setModalVisible(false);
                setSelectedMessage(null);
                form.resetFields();
              }}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 消息詳情模態框 */}
      <Modal
        title="消息詳情"
        open={detailModalVisible}
        onCancel={() => {
          setDetailModalVisible(false);
          setSelectedMessage(null);
        }}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            關閉
          </Button>
        ]}
        width={600}
      >
        {selectedMessage && (
          <div>
            <Row gutter={16} style={{ marginBottom: '16px' }}>
              <Col span={12}>
                <Text strong>標題：</Text>
                <Text>{selectedMessage.title}</Text>
              </Col>
              <Col span={12}>
                <Text strong>類型：</Text>
                <Tag color="blue">
                  {selectedMessage.type === 'INTERNAL' ? '內部消息' :
                   selectedMessage.type === 'ANNOUNCEMENT' ? '公告' :
                   selectedMessage.type === 'NOTIFICATION' ? '通知' :
                   selectedMessage.type === 'REMINDER' ? '提醒' : '緊急'}
                </Tag>
              </Col>
            </Row>

            <Row gutter={16} style={{ marginBottom: '16px' }}>
              <Col span={12}>
                <Text strong>發送者：</Text>
                <Text>{selectedMessage.sender.name}</Text>
              </Col>
              <Col span={12}>
                <Text strong>接收者：</Text>
                {selectedMessage.isPublic ? (
                  <Tag color="green">公開</Tag>
                ) : selectedMessage.receiver ? (
                  <Text>{selectedMessage.receiver.name}</Text>
                ) : (
                  <Text type="secondary">-</Text>
                )}
              </Col>
            </Row>

            <Row gutter={16} style={{ marginBottom: '16px' }}>
              <Col span={12}>
                <Text strong>狀態：</Text>
                <Tag color={selectedMessage.status === 'UNREAD' ? 'red' : 'green'}>
                  {selectedMessage.status === 'UNREAD' ? '未讀' :
                   selectedMessage.status === 'READ' ? '已讀' : '已歸檔'}
                </Tag>
              </Col>
              <Col span={12}>
                <Text strong>優先級：</Text>
                <Tag color="blue">
                  {selectedMessage.priority === 'LOW' ? '低' :
                   selectedMessage.priority === 'NORMAL' ? '一般' :
                   selectedMessage.priority === 'HIGH' ? '高' : '緊急'}
                </Tag>
              </Col>
            </Row>

            <Divider />

            <div style={{ marginBottom: '16px' }}>
              <Text strong>內容：</Text>
              <Paragraph style={{ marginTop: '8px', whiteSpace: 'pre-wrap' }}>
                {selectedMessage.content}
              </Paragraph>
            </div>

            <Row gutter={16}>
              <Col span={12}>
                <Text strong>創建時間：</Text>
                <Text>{new Date(selectedMessage.createdAt).toLocaleString('zh-TW')}</Text>
              </Col>
              <Col span={12}>
                <Text strong>更新時間：</Text>
                <Text>{new Date(selectedMessage.updatedAt).toLocaleString('zh-TW')}</Text>
              </Col>
            </Row>

            {selectedMessage.readAt && (
              <Row style={{ marginTop: '8px' }}>
                <Col span={24}>
                  <Text strong>閱讀時間：</Text>
                  <Text>{new Date(selectedMessage.readAt).toLocaleString('zh-TW')}</Text>
                </Col>
              </Row>
            )}
          </div>
        )}
      </Modal>
      </div>
    </>
  );
};

export default MessageManagement; 