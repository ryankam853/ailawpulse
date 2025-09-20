import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  message,
  Space,
  Popconfirm,
  Tag,
  Row,
  Col,
  Descriptions,
  Divider,
  Alert,
  Tooltip,
  Statistic,
  Typography,
  Switch,
  Badge
} from 'antd';
import {
  PlusOutlined,
  DeleteOutlined,
  UserOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  SearchOutlined,
  EditOutlined,
  EyeOutlined,
  ReloadOutlined,
  LockOutlined,
  UnlockOutlined
} from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import api from '../api';

import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';

const { Option } = Select;
const { TextArea } = Input;
const { Title } = Typography;

interface ExemptionUser {
  id: string;
  userId: string;
  reason?: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    username: string;
    email?: string;
    role: string;
  };
}

interface User {
  id: string;
  name: string;
  username: string;
  email?: string;
  role: string;
}

const LeaveExemptionManagement: React.FC = () => {
  const { user } = useAuth();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [exemptions, setExemptions] = useState<ExemptionUser[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // 檢查權限
  useEffect(() => {
    if (user && user.role !== 'ADMIN') {
      message.error('權限不足，只有管理員可以管理免審批用戶');
    }
  }, [user]);

  // 載入免審批用戶列表
  const loadExemptions = async () => {
    if (user?.role !== 'ADMIN') return;
    
    setLoading(true);
    try {
      const response = await api.get('/leave-requests/exemptions');
      setExemptions(response.data.exemptions);
    } catch (error) {
      message.error('載入免審批用戶列表失敗');
    } finally {
      setLoading(false);
    }
  };

  // 載入所有用戶列表
  const loadUsers = async () => {
    if (user?.role !== 'ADMIN') return;
    
    try {
      const response = await api.get('/users');
      const allUsers = response.data.users || response.data;
      // 過濾掉已經是免審批用戶的用戶
      const exemptUserIds = exemptions.map(e => e.userId);
      const availableUsers = allUsers.filter((u: User) => !exemptUserIds.includes(u.id));
      setUsers(availableUsers);
    } catch (error) {
      console.error('載入用戶列表失敗:', error);
    }
  };

  useEffect(() => {
    loadExemptions();
  }, [user]);

  useEffect(() => {
    loadUsers();
  }, [exemptions]);

  // 添加免審批用戶
  const handleAddExemption = async (values: any) => {
    try {
      await api.post('/leave-requests/exemptions', {
        userId: values.userId,
        reason: values.reason
      });
      message.success('免審批用戶設置成功');
      setModalVisible(false);
      form.resetFields();
      loadExemptions();
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || '設置免審批用戶失敗';
      message.error(errorMessage);
    }
  };

  // 移除免審批用戶
  const handleRemoveExemption = async (userId: string) => {
    try {
      await api.delete(`/leave-requests/exemptions/${userId}`);
      message.success('免審批用戶移除成功');
      loadExemptions();
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || '移除免審批用戶失敗';
      message.error(errorMessage);
    }
  };

  const columns = [
    {
      title: '用戶信息',
      key: 'user',
      render: (record: ExemptionUser) => (
        <div>
          <div style={{ fontWeight: 'bold' }}>{record.user.name}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            {record.user.username}
          </div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            {record.user.email}
          </div>
        </div>
      )
    },
    {
      title: '角色',
      dataIndex: ['user', 'role'],
      key: 'role',
      render: (role: string) => (
        <Tag color={role === 'ADMIN' ? 'red' : 'blue'}>
          {role === 'ADMIN' ? '管理員' : '職員'}
        </Tag>
      )
    },
    {
      title: '免審批原因',
      dataIndex: 'reason',
      key: 'reason',
      render: (reason: string) => reason || '管理員設置'
    },
    {
      title: '設置時間',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => new Date(date).toLocaleString()
    },
    {
      title: '操作',
      key: 'actions',
      render: (record: ExemptionUser) => (
        <Popconfirm
          title="確定要移除該用戶的免審批權限嗎？"
          description="移除後，該用戶的請假申請將需要管理員審批"
          onConfirm={() => handleRemoveExemption(record.userId)}
          okText="確定"
          cancelText="取消"
        >
          <Button
            type="primary"
            danger
            icon={<DeleteOutlined />}
            size="small"
          >
            移除
          </Button>
        </Popconfirm>
      )
    }
  ];

  if (user?.role !== 'ADMIN') {
    return (
      <div style={{ padding: '24px' }}>
        <Alert
          message="權限不足"
          description="只有管理員可以管理免審批用戶"
          type="error"
          showIcon
        />
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      {/* 側欄導覽組件 */}
      <SidebarNavigation
        modules={navigationModules}
        categories={navigationCategories}
        defaultExpandedCategories={['system']}
      />

      <Card 
        title={
          <Space>
            <CheckCircleOutlined style={{ color: '#52c41a' }} />
            免審批用戶管理
          </Space>
        }
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setModalVisible(true)}
          >
            添加免審批用戶
          </Button>
        }
      >
        <Alert
          message="免審批機制說明"
          description="免審批用戶的請假申請將自動批准，無需管理員審批。請謹慎設置免審批權限。"
          type="info"
          showIcon
          style={{ marginBottom: '16px' }}
        />

        <Table
          columns={columns}
          dataSource={exemptions}
          rowKey="id"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => 
              `第 ${range[0]}-${range[1]} 條，共 ${total} 條記錄`,
            pageSizeOptions: ['10', '20', '50'],
          }}
        />
      </Card>

      {/* 添加免審批用戶模態框 */}
      <Modal
        title="添加免審批用戶"
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
        }}
        footer={null}
        width={500}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleAddExemption}
        >
          <Form.Item
            label="選擇用戶"
            name="userId"
            rules={[{ required: true, message: '請選擇用戶' }]}
          >
            <Select
              placeholder="請選擇要設置為免審批的用戶"
              showSearch
              filterOption={(input, option) =>
                (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
              }
            >
              {users.map(user => (
                <Option key={user.id} value={user.id}>
                  {user.name} ({user.username}) - {user.role === 'ADMIN' ? '管理員' : '職員'}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label="免審批原因"
            name="reason"
          >
            <TextArea
              placeholder="請輸入設置免審批的原因（可選）"
              rows={3}
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                確認設置
              </Button>
              <Button onClick={() => {
                setModalVisible(false);
                form.resetFields();
              }}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default LeaveExemptionManagement; 