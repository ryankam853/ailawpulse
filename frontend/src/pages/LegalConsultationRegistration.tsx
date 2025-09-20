import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Space,
  Card,
  Row,
  Col,
  Statistic,
  Tag,
  message,
  Popconfirm,
  Tooltip,
  Switch
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  ReloadOutlined,
  UserOutlined,
  PhoneOutlined
} from '@ant-design/icons';
import axios from 'axios';
import dayjs from 'dayjs';

import { useAuth } from '../contexts/AuthContext';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';

// 創建 axios 實例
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

// 響應攔截器
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

const { Option } = Select;
const { TextArea } = Input;

interface LegalConsultationRegistration {
  id: string;
  clientName: string;
  idNumber: string;
  phoneNumber: string;
  consultationType: 'WALK_IN' | 'PHONE' | 'ONLINE' | 'REFERRAL' | 'OTHER';
  consultationMatter: string;
  notes?: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FOLLOW_UP' | 'CONVERTED' | 'CLOSED';
  followUpDate?: string;
  followUpNotes?: string;
  potentialClient: boolean;
  convertedToClient: boolean;
  convertedCaseId?: string;
  createdAt: string;
  createdBy?: { id: string; name: string };
  updatedBy?: { id: string; name: string };
  convertedCase?: { id: string; name: string; caseNumber: string };
}

const LegalConsultationRegistration: React.FC = () => {
  const [consultations, setConsultations] = useState<LegalConsultationRegistration[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<LegalConsultationRegistration | null>(null);
  const [form] = Form.useForm();
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });
  const [searchParams, setSearchParams] = useState({
    status: '',
    consultationType: '',
    startDate: '',
    endDate: '',
    search: '',
    potentialClient: ''
  });
  const [stats, setStats] = useState({
    total: 0,
    byStatus: [] as Array<{ status: string; _count: { status: number } }>,
    byType: [] as Array<{ consultationType: string; _count: { consultationType: number } }>,
    potentialClients: 0,
    convertedClients: 0
  });

  // 獲取法律諮詢登記列表
  const fetchConsultations = async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: pagination.pageSize.toString(),
        ...searchParams
      });

      const response = await api.get(`/legal-consultations?${params}`);
      setConsultations(response.data.data.items);
      setPagination(prev => ({
        ...prev,
        current: page,
        total: response.data.data.pagination.total
      }));
    } catch (error) {
      message.error('獲取法律諮詢登記列表失敗');
    } finally {
      setLoading(false);
    }
  };

  // 獲取統計數據
  const fetchStats = async () => {
    try {
      const response = await api.get('/legal-consultations/stats');
      setStats(response.data.data);
    } catch (error) {
      console.error('獲取統計數據失敗:', error);
    }
  };

  useEffect(() => {
    fetchConsultations();
    fetchStats();
  }, []);

  // 處理搜索
  const handleSearch = () => {
    fetchConsultations(1);
  };

  // 重置搜索
  const handleReset = () => {
    setSearchParams({
      status: '',
      consultationType: '',
      startDate: '',
      endDate: '',
      search: '',
      potentialClient: ''
    });
    fetchConsultations(1);
  };

  // 創建或更新法律諮詢登記
  const handleSubmit = async (values: any) => {
    try {
      const data = {
        ...values,
        followUpDate: values.followUpDate?.format('YYYY-MM-DD')
      };

      if (editingRecord) {
        await api.put(`/legal-consultations/${editingRecord.id}`, data);
        message.success('法律諮詢登記更新成功');
      } else {
        await api.post('/legal-consultations', data);
        message.success('法律諮詢登記創建成功');
      }

      setModalVisible(false);
      setEditingRecord(null);
      form.resetFields();
      fetchConsultations(pagination.current);
      fetchStats();
    } catch (error) {
      message.error(editingRecord ? '更新失敗' : '創建失敗');
    }
  };

  // 刪除法律諮詢登記
  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/legal-consultations/${id}`);
      message.success('刪除成功');
      fetchConsultations(pagination.current);
      fetchStats();
    } catch (error) {
      message.error('刪除失敗');
    }
  };

  // 打開編輯模態框
  const handleEdit = (record: LegalConsultationRegistration) => {
    setEditingRecord(record);
    form.setFieldsValue({
      ...record,
      followUpDate: record.followUpDate ? dayjs(record.followUpDate) : null
    });
    setModalVisible(true);
  };

  // 打開創建模態框
  const handleCreate = () => {
    setEditingRecord(null);
    form.resetFields();
    setModalVisible(true);
  };

  const columns = [
    {
      title: '客戶姓名',
      dataIndex: 'clientName',
      key: 'clientName',
      width: 120,
      render: (name: string) => (
        <Space>
          <UserOutlined />
          {name}
        </Space>
      )
    },
    {
      title: '證件號碼',
      dataIndex: 'idNumber',
      key: 'idNumber',
      width: 150
    },
    {
      title: '電話號碼',
      dataIndex: 'phoneNumber',
      key: 'phoneNumber',
      width: 130,
      render: (phone: string) => (
        <Space>
          <PhoneOutlined />
          {phone}
        </Space>
      )
    },
    {
      title: '諮詢類型',
      dataIndex: 'consultationType',
      key: 'consultationType',
      width: 100,
      render: (type: string) => {
        const typeMap = {
          WALK_IN: { color: 'blue', text: '上門諮詢' },
          PHONE: { color: 'green', text: '電話諮詢' },
          ONLINE: { color: 'purple', text: '線上諮詢' },
          REFERRAL: { color: 'orange', text: '轉介諮詢' },
          OTHER: { color: 'gray', text: '其他' }
        };
        const config = typeMap[type as keyof typeof typeMap];
        return <Tag color={config.color}>{config.text}</Tag>;
      }
    },
    {
      title: '諮詢事宜',
      dataIndex: 'consultationMatter',
      key: 'consultationMatter',
      width: 200,
      ellipsis: true,
      render: (matter: string) => (
        <Tooltip title={matter}>
          <span>{matter}</span>
        </Tooltip>
      )
    },
    {
      title: '狀態',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => {
        const statusMap = {
          PENDING: { color: 'orange', text: '待處理' },
          IN_PROGRESS: { color: 'blue', text: '處理中' },
          COMPLETED: { color: 'green', text: '已完成' },
          FOLLOW_UP: { color: 'purple', text: '需要跟進' },
          CONVERTED: { color: 'cyan', text: '已轉換' },
          CLOSED: { color: 'gray', text: '已關閉' }
        };
        const config = statusMap[status as keyof typeof statusMap];
        return <Tag color={config.color}>{config.text}</Tag>;
      }
    },
    {
      title: '潛在客戶',
      dataIndex: 'potentialClient',
      key: 'potentialClient',
      width: 100,
      render: (potential: boolean) => (
        <Tag color={potential ? 'green' : 'gray'}>
          {potential ? '是' : '否'}
        </Tag>
      )
    },
    {
      title: '已轉換',
      dataIndex: 'convertedToClient',
      key: 'convertedToClient',
      width: 100,
      render: (converted: boolean, record: LegalConsultationRegistration) => (
        <Tooltip title={record.convertedCase?.caseNumber || ''}>
          <Tag color={converted ? 'cyan' : 'gray'}>
            {converted ? '是' : '否'}
          </Tag>
        </Tooltip>
      )
    },
    {
      title: '登記日期',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 120,
      render: (date: string) => dayjs(date).format('YYYY-MM-DD')
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_: any, record: LegalConsultationRegistration) => (
        <Space size="small">
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            編輯
          </Button>
          <Popconfirm
            title="確定要刪除這條記錄嗎？"
            onConfirm={() => handleDelete(record.id)}
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              刪除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div style={{ padding: '24px' }}>
      {/* 側欄導覽組件 */}
      <SidebarNavigation
        modules={navigationModules}
        categories={navigationCategories}
        defaultExpandedCategories={['registration']}
      />

      <Card title="法律諮詢登記管理" extra={
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
          新增法律諮詢登記
        </Button>
      }>
        {/* 統計卡片 */}
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={6}>
            <Card>
              <Statistic title="總諮詢數" value={stats.total} />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic title="潛在客戶" value={stats.potentialClients} />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic title="已轉換客戶" value={stats.convertedClients} />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic title="轉換率" value={stats.total > 0 ? ((stats.convertedClients / stats.total) * 100).toFixed(1) : 0} suffix="%" />
            </Card>
          </Col>
        </Row>

        {/* 搜索表單 */}
        <Card style={{ marginBottom: 16 }}>
          <Row gutter={16} align="middle">
            <Col span={4}>
              <Input
                placeholder="搜索客戶姓名/證件號碼/電話"
                value={searchParams.search}
                onChange={(e) => setSearchParams(prev => ({ ...prev, search: e.target.value }))}
                onPressEnter={handleSearch}
                prefix={<SearchOutlined />}
              />
            </Col>
            <Col span={3}>
              <Select
                placeholder="狀態"
                value={searchParams.status}
                onChange={(value) => setSearchParams(prev => ({ ...prev, status: value }))}
                allowClear
                style={{ width: '100%' }}
              >
                <Option value="PENDING">待處理</Option>
                <Option value="IN_PROGRESS">處理中</Option>
                <Option value="COMPLETED">已完成</Option>
                <Option value="FOLLOW_UP">需要跟進</Option>
                <Option value="CONVERTED">已轉換</Option>
                <Option value="CLOSED">已關閉</Option>
              </Select>
            </Col>
            <Col span={3}>
              <Select
                placeholder="諮詢類型"
                value={searchParams.consultationType}
                onChange={(value) => setSearchParams(prev => ({ ...prev, consultationType: value }))}
                allowClear
                style={{ width: '100%' }}
              >
                <Option value="WALK_IN">上門諮詢</Option>
                <Option value="PHONE">電話諮詢</Option>
                <Option value="ONLINE">線上諮詢</Option>
                <Option value="REFERRAL">轉介諮詢</Option>
                <Option value="OTHER">其他</Option>
              </Select>
            </Col>
            <Col span={3}>
              <Select
                placeholder="潛在客戶"
                value={searchParams.potentialClient}
                onChange={(value) => setSearchParams(prev => ({ ...prev, potentialClient: value }))}
                allowClear
                style={{ width: '100%' }}
              >
                <Option value="true">是</Option>
                <Option value="false">否</Option>
              </Select>
            </Col>
            <Col span={4}>
              <DatePicker
                placeholder="開始日期"
                value={searchParams.startDate ? dayjs(searchParams.startDate) : null}
                onChange={(date) => setSearchParams(prev => ({ ...prev, startDate: date?.format('YYYY-MM-DD') || '' }))}
                style={{ width: '100%' }}
              />
            </Col>
            <Col span={4}>
              <DatePicker
                placeholder="結束日期"
                value={searchParams.endDate ? dayjs(searchParams.endDate) : null}
                onChange={(date) => setSearchParams(prev => ({ ...prev, endDate: date?.format('YYYY-MM-DD') || '' }))}
                style={{ width: '100%' }}
              />
            </Col>
            <Col span={3}>
              <Space>
                <Button type="primary" onClick={handleSearch}>
                  搜索
                </Button>
                <Button onClick={handleReset}>
                  重置
                </Button>
                <Button icon={<ReloadOutlined />} onClick={() => fetchConsultations(pagination.current)}>
                  刷新
                </Button>
              </Space>
            </Col>
          </Row>
        </Card>

        {/* 數據表格 */}
        <Table
          columns={columns}
          dataSource={consultations}
          rowKey="id"
          loading={loading}
          pagination={{
            ...pagination,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `第 ${range[0]}-${range[1]} 條，共 ${total} 條`
          }}
          onChange={(pagination) => {
            fetchConsultations(pagination.current || 1);
          }}
          scroll={{ x: 1400 }}
        />
      </Card>

      {/* 創建/編輯模態框 */}
      <Modal
        title={editingRecord ? '編輯法律諮詢登記' : '新增法律諮詢登記'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingRecord(null);
          form.resetFields();
        }}
        footer={null}
        width={800}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="clientName"
                label="客戶姓名"
                rules={[{ required: true, message: '請輸入客戶姓名' }]}
              >
                <Input placeholder="請輸入客戶姓名" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="idNumber"
                label="證件號碼"
                rules={[{ required: true, message: '請輸入證件號碼' }]}
              >
                <Input placeholder="請輸入證件號碼" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="phoneNumber"
                label="電話號碼"
                rules={[{ required: true, message: '請輸入電話號碼' }]}
              >
                <Input placeholder="請輸入電話號碼" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="consultationType"
                label="諮詢類型"
                initialValue="WALK_IN"
              >
                <Select>
                  <Option value="WALK_IN">上門諮詢</Option>
                  <Option value="PHONE">電話諮詢</Option>
                  <Option value="ONLINE">線上諮詢</Option>
                  <Option value="REFERRAL">轉介諮詢</Option>
                  <Option value="OTHER">其他</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="consultationMatter"
            label="諮詢事宜"
            rules={[{ required: true, message: '請輸入諮詢事宜' }]}
          >
            <TextArea rows={3} placeholder="請輸入諮詢事宜" />
          </Form.Item>

          <Form.Item
            name="notes"
            label="備註（會議內容和報價）"
          >
            <TextArea rows={3} placeholder="請輸入備註（會議內容和報價）" />
          </Form.Item>

          {editingRecord && (
            <>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="status"
                    label="狀態"
                    initialValue="PENDING"
                  >
                    <Select>
                      <Option value="PENDING">待處理</Option>
                      <Option value="IN_PROGRESS">處理中</Option>
                      <Option value="COMPLETED">已完成</Option>
                      <Option value="FOLLOW_UP">需要跟進</Option>
                      <Option value="CONVERTED">已轉換為客戶</Option>
                      <Option value="CLOSED">已關閉</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="followUpDate"
                    label="跟進日期"
                  >
                    <DatePicker style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item
                name="followUpNotes"
                label="跟進備註"
              >
                <TextArea rows={2} placeholder="請輸入跟進備註" />
              </Form.Item>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="potentialClient"
                    label="潛在客戶"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="convertedToClient"
                    label="已轉換為客戶"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                </Col>
              </Row>
            </>
          )}

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingRecord ? '更新' : '創建'}
              </Button>
              <Button onClick={() => {
                setModalVisible(false);
                setEditingRecord(null);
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

export default LegalConsultationRegistration; 