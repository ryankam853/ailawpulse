import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Input,
  Select,
  Modal,
  Form,
  message,
  Card,
  Row,
  Col,
  Tag,
  Space,
  Popconfirm,
  Tooltip,
  Statistic,
  Divider,
  Typography,
  Switch,
  Badge
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  ReloadOutlined,
  BankOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';
import axios from 'axios';
import { Industry } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';

const { Title, Text } = Typography;
const { TextArea } = Input;

const IndustryManagement: React.FC = () => {
  const [industries, setIndustries] = useState<Industry[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingIndustry, setEditingIndustry] = useState<Industry | null>(null);
  const [form] = Form.useForm();

  // 創建 API 實例
  const api = axios.create({
    baseURL: 'http://localhost:3000/api',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // 請求攔截器
  api.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // 獲取行業列表
  const fetchIndustries = async () => {
    try {
      setLoading(true);
      const response = await api.get('/industries');
      setIndustries(response.data);
    } catch (error) {
      message.error('獲取行業列表失敗');
    } finally {
      setLoading(false);
    }
  };

  // 初始化數據
  useEffect(() => {
    fetchIndustries();
  }, []);

  // 打開新增/編輯模態框
  const showModal = (industry?: Industry) => {
    setEditingIndustry(industry || null);
    if (industry) {
      form.setFieldsValue(industry);
    } else {
      form.resetFields();
    }
    setModalVisible(true);
  };

  // 關閉模態框
  const handleCancel = () => {
    setModalVisible(false);
    setEditingIndustry(null);
    form.resetFields();
  };

  // 提交表單
  const handleSubmit = async (values: any) => {
    try {
      if (editingIndustry) {
        await api.put(`/industries/${editingIndustry.id}`, values);
        message.success('行業更新成功');
      } else {
        await api.post('/industries', values);
        message.success('行業創建成功');
      }
      handleCancel();
      fetchIndustries();
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失敗');
    }
  };

  // 刪除行業
  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/industries/${id}`);
      message.success('行業刪除成功');
      fetchIndustries();
    } catch (error: any) {
      message.error(error.response?.data?.message || '刪除失敗');
    }
  };

  // 表格列定義
  const columns = [
    {
      title: '行業名稱',
      dataIndex: 'name',
      key: 'name',
      render: (text: string) => (
        <Text strong>{text}</Text>
      )
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      render: (text: string) => text || '-'
    },
    {
      title: '狀態',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive: boolean) => (
        <Badge 
          status={isActive ? 'success' : 'default'} 
          text={isActive ? '啟用' : '停用'} 
        />
      )
    },
    {
      title: '卡片數量',
      dataIndex: '_count',
      key: 'cardCount',
      render: (_count: any) => (
        <Statistic
          value={_count?.businessCards || 0}
          valueStyle={{ fontSize: '16px' }}
        />
      )
    },
    {
      title: '創建時間',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => new Date(date).toLocaleDateString()
    },
    {
      title: '操作',
      key: 'action',
      render: (record: Industry) => (
        <Space>
          <Tooltip title="編輯">
            <Button 
              type="text" 
              icon={<EditOutlined />} 
              onClick={() => showModal(record)}
            />
          </Tooltip>
          <Popconfirm
            title="確定要刪除這個行業嗎？"
            description="刪除行業將影響相關的卡片分類"
            onConfirm={() => handleDelete(record.id)}
            okText="確定"
            cancelText="取消"
          >
            <Tooltip title="刪除">
                             <Button 
                 type="text" 
                 danger 
                 icon={<DeleteOutlined />} 
                 disabled={(record._count?.businessCards || 0) > 0}
               />
            </Tooltip>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2}>
        <BankOutlined style={{ marginRight: '8px' }} />
        行業管理
      </Title>

      {/* 統計信息 */}
      <Row gutter={16} style={{ marginBottom: '24px' }}>
        <Col span={8}>
          <Card>
            <Statistic
              title="總行業數"
              value={industries.length}
              prefix={<BankOutlined />}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="啟用行業"
              value={industries.filter(i => i.isActive).length}
              prefix={<BankOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="停用行業"
              value={industries.filter(i => !i.isActive).length}
              prefix={<BankOutlined />}
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 操作按鈕 */}
      <Card style={{ marginBottom: '16px' }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={4} style={{ margin: 0 }}>
              行業列表
            </Title>
          </Col>
          <Col>
            <Space>
              <Button 
                icon={<ReloadOutlined />} 
                onClick={fetchIndustries}
              >
                刷新
              </Button>
              <Button 
                type="primary" 
                icon={<PlusOutlined />}
                onClick={() => showModal()}
              >
                新增行業
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* 行業列表 */}
      <Card>
        <Table
          columns={columns}
          dataSource={industries}
          rowKey="id"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => 
              `第 ${range[0]}-${range[1]} 條，共 ${total} 條`
          }}
        />
      </Card>

      {/* 新增/編輯模態框 */}
      <Modal
        title={editingIndustry ? '編輯行業' : '新增行業'}
        open={modalVisible}
        onCancel={handleCancel}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="name"
            label="行業名稱"
            rules={[{ required: true, message: '請輸入行業名稱' }]}
          >
            <Input placeholder="請輸入行業名稱" />
          </Form.Item>

          <Form.Item
            name="description"
            label="描述"
          >
            <TextArea 
              rows={3} 
              placeholder="請輸入行業描述" 
            />
          </Form.Item>

          <Form.Item
            name="isActive"
            label="狀態"
            initialValue={true}
          >
            <Select>
              <Select.Option value={true}>啟用</Select.Option>
              <Select.Option value={false}>停用</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item style={{ textAlign: 'right', marginBottom: 0 }}>
            <Space>
              <Button onClick={handleCancel}>
                取消
              </Button>
              <Button type="primary" htmlType="submit">
                {editingIndustry ? '更新' : '創建'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 側欄導覽組件 */}
      <SidebarNavigation
        modules={navigationModules}
        categories={navigationCategories}
        defaultExpandedCategories={['system']}
      />
    </div>
  );
};

export default IndustryManagement; 