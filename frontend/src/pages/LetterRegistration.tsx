import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  TimePicker,
  Space,
  Card,
  Row,
  Col,
  Statistic,
  Tag,
  message,
  Popconfirm,
  Tooltip,
  Divider,
  Typography,
  DatePickerProps,
  TimePickerProps,
  Switch,
  Badge,
  Tabs,
  List,
  Avatar,
  Progress
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  SearchOutlined,
  ReloadOutlined,
  MailOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  ClockCircleOutlined,
  DownloadOutlined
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
const { Title } = Typography;

interface LetterRegistration {
  id: string;
  letterNumber: string;
  issuingDepartment: string;
  caseNumber?: string;
  recipient: string;
  recordBy: string;
  receivedDate: string;
  receivedTime: string;
  description?: string;
  status: 'RECEIVED' | 'PROCESSING' | 'COMPLETED' | 'ARCHIVED' | 'URGENT';
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  notes?: string;
  createdAt: string;
  createdBy?: { id: string; name: string };
  case?: { id: string; name: string; caseNumber: string };
}

const LetterRegistration: React.FC = () => {
  const [registrations, setRegistrations] = useState<LetterRegistration[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<LetterRegistration | null>(null);
  const [form] = Form.useForm();
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });
  const [searchParams, setSearchParams] = useState({
    status: '',
    priority: '',
    startDate: '',
    endDate: '',
    search: ''
  });
  const [stats, setStats] = useState({
    total: 0,
    byStatus: [] as Array<{ status: string; _count: { status: number } }>,
    byPriority: [] as Array<{ priority: string; _count: { priority: number } }>,
    byDepartment: [] as Array<{ issuingDepartment: string; _count: { issuingDepartment: number } }>
  });

  // 獲取信件登記列表
  const fetchRegistrations = async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: pagination.pageSize.toString(),
        ...searchParams
      });

      const response = await api.get(`/letter-registrations?${params}`);
      setRegistrations(response.data.data.items);
      setPagination(prev => ({
        ...prev,
        current: page,
        total: response.data.data.pagination.total
      }));
    } catch (error) {
      message.error('獲取信件登記列表失敗');
    } finally {
      setLoading(false);
    }
  };

  // 獲取統計數據
  const fetchStats = async () => {
    try {
      const response = await api.get('/letter-registrations/stats');
      setStats(response.data.data);
    } catch (error) {
      console.error('獲取統計數據失敗:', error);
    }
  };

  useEffect(() => {
    fetchRegistrations();
    fetchStats();
  }, []);

  // 處理搜索
  const handleSearch = () => {
    fetchRegistrations(1);
  };

  // 重置搜索
  const handleReset = () => {
    setSearchParams({
      status: '',
      priority: '',
      startDate: '',
      endDate: '',
      search: ''
    });
    fetchRegistrations(1);
  };

  // 創建或更新信件登記
  const handleSubmit = async (values: any) => {
    try {
      const data = {
        ...values,
        receivedDate: values.receivedDate?.format('YYYY-MM-DD'),
        receivedTime: values.receivedTime?.format('YYYY-MM-DD HH:mm:ss')
      };

      if (editingRecord) {
        await api.put(`/letter-registrations/${editingRecord.id}`, data);
        message.success('信件登記更新成功');
      } else {
        await api.post('/letter-registrations', data);
        message.success('信件登記創建成功');
      }

      setModalVisible(false);
      setEditingRecord(null);
      form.resetFields();
      fetchRegistrations(pagination.current);
      fetchStats();
    } catch (error) {
      message.error(editingRecord ? '更新失敗' : '創建失敗');
    }
  };

  // 刪除信件登記
  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/letter-registrations/${id}`);
      message.success('刪除成功');
      fetchRegistrations(pagination.current);
      fetchStats();
    } catch (error) {
      message.error('刪除失敗');
    }
  };

  // 打開編輯模態框
  const handleEdit = (record: LetterRegistration) => {
    setEditingRecord(record);
    form.setFieldsValue({
      ...record,
      receivedDate: dayjs(record.receivedDate),
      receivedTime: dayjs(record.receivedTime)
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
      title: '郵件編號',
      dataIndex: 'letterNumber',
      key: 'letterNumber',
      width: 150
    },
    {
      title: '發出部門',
      dataIndex: 'issuingDepartment',
      key: 'issuingDepartment',
      width: 120
    },
    {
      title: '案件編號',
      dataIndex: 'caseNumber',
      key: 'caseNumber',
      width: 120,
      render: (caseNumber: string, record: LetterRegistration) => 
        caseNumber ? (
          <Tooltip title={record.case?.name}>
            <span>{caseNumber}</span>
          </Tooltip>
        ) : '-'
    },
    {
      title: '收信人',
      dataIndex: 'recipient',
      key: 'recipient',
      width: 100
    },
    {
      title: '記錄人員',
      dataIndex: 'recordBy',
      key: 'recordBy',
      width: 100
    },
    {
      title: '簽收日期',
      dataIndex: 'receivedDate',
      key: 'receivedDate',
      width: 120,
      render: (date: string) => dayjs(date).format('YYYY-MM-DD')
    },
    {
      title: '狀態',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => {
        const statusMap = {
          RECEIVED: { color: 'blue', text: '已簽收' },
          PROCESSING: { color: 'orange', text: '處理中' },
          COMPLETED: { color: 'green', text: '已完成' },
          ARCHIVED: { color: 'gray', text: '已歸檔' },
          URGENT: { color: 'red', text: '緊急' }
        };
        const config = statusMap[status as keyof typeof statusMap];
        return <Tag color={config.color}>{config.text}</Tag>;
      }
    },
    {
      title: '優先級',
      dataIndex: 'priority',
      key: 'priority',
      width: 100,
      render: (priority: string) => {
        const priorityMap = {
          LOW: { color: 'gray', text: '低' },
          NORMAL: { color: 'blue', text: '普通' },
          HIGH: { color: 'orange', text: '高' },
          URGENT: { color: 'red', text: '緊急' }
        };
        const config = priorityMap[priority as keyof typeof priorityMap];
        return <Tag color={config.color}>{config.text}</Tag>;
      }
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_: any, record: LetterRegistration) => (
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

      <Card title="信件登記管理" extra={
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
          新增信件登記
        </Button>
      }>
        {/* 統計卡片 */}
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={6}>
            <Card>
              <Statistic title="總信件數" value={stats.total} />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic title="已簽收" value={stats.byStatus.find((s: any) => s.status === 'RECEIVED')?._count?.status || 0} />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic title="處理中" value={stats.byStatus.find((s: any) => s.status === 'PROCESSING')?._count?.status || 0} />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic title="已完成" value={stats.byStatus.find((s: any) => s.status === 'COMPLETED')?._count?.status || 0} />
            </Card>
          </Col>
        </Row>

        {/* 搜索表單 */}
        <Card style={{ marginBottom: 16 }}>
          <Row gutter={16} align="middle">
            <Col span={4}>
              <Input
                placeholder="搜索郵件編號/部門/收信人"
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
                <Option value="RECEIVED">已簽收</Option>
                <Option value="PROCESSING">處理中</Option>
                <Option value="COMPLETED">已完成</Option>
                <Option value="ARCHIVED">已歸檔</Option>
                <Option value="URGENT">緊急</Option>
              </Select>
            </Col>
            <Col span={3}>
              <Select
                placeholder="優先級"
                value={searchParams.priority}
                onChange={(value) => setSearchParams(prev => ({ ...prev, priority: value }))}
                allowClear
                style={{ width: '100%' }}
              >
                <Option value="LOW">低</Option>
                <Option value="NORMAL">普通</Option>
                <Option value="HIGH">高</Option>
                <Option value="URGENT">緊急</Option>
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
            <Col span={6}>
              <Space>
                <Button type="primary" onClick={handleSearch}>
                  搜索
                </Button>
                <Button onClick={handleReset}>
                  重置
                </Button>
                <Button icon={<ReloadOutlined />} onClick={() => fetchRegistrations(pagination.current)}>
                  刷新
                </Button>
              </Space>
            </Col>
          </Row>
        </Card>

        {/* 數據表格 */}
        <Table
          columns={columns}
          dataSource={registrations}
          rowKey="id"
          loading={loading}
          pagination={{
            ...pagination,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `第 ${range[0]}-${range[1]} 條，共 ${total} 條`
          }}
          onChange={(pagination) => {
            fetchRegistrations(pagination.current || 1);
          }}
          scroll={{ x: 1200 }}
        />
      </Card>

      {/* 創建/編輯模態框 */}
      <Modal
        title={editingRecord ? '編輯信件登記' : '新增信件登記'}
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
                name="letterNumber"
                label="郵件編號"
                rules={[{ required: true, message: '請輸入郵件編號' }]}
              >
                <Input placeholder="請輸入郵件編號" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="issuingDepartment"
                label="發出部門"
                rules={[{ required: true, message: '請輸入發出部門' }]}
              >
                <Input placeholder="請輸入發出部門" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="caseNumber"
                label="案件編號"
              >
                <Input placeholder="請輸入案件編號（可選）" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="recipient"
                label="收信人"
                rules={[{ required: true, message: '請輸入收信人' }]}
              >
                <Input placeholder="請輸入收信人" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="recordBy"
                label="記錄人員"
                rules={[{ required: true, message: '請輸入記錄人員' }]}
              >
                <Input placeholder="請輸入記錄人員" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="receivedDate"
                label="簽收日期"
                rules={[{ required: true, message: '請選擇簽收日期' }]}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="receivedTime"
                label="簽收時間"
                rules={[{ required: true, message: '請選擇簽收時間' }]}
              >
                <TimePicker style={{ width: '100%' }} format="HH:mm:ss" />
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
                  <Option value="NORMAL">普通</Option>
                  <Option value="HIGH">高</Option>
                  <Option value="URGENT">緊急</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          {editingRecord && (
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="status"
                  label="狀態"
                  initialValue="RECEIVED"
                >
                  <Select>
                    <Option value="RECEIVED">已簽收</Option>
                    <Option value="PROCESSING">處理中</Option>
                    <Option value="COMPLETED">已完成</Option>
                    <Option value="ARCHIVED">已歸檔</Option>
                    <Option value="URGENT">緊急</Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>
          )}

          <Form.Item
            name="description"
            label="信件描述"
          >
            <TextArea rows={3} placeholder="請輸入信件描述（可選）" />
          </Form.Item>

          <Form.Item
            name="notes"
            label="備註"
          >
            <TextArea rows={3} placeholder="請輸入備註（可選）" />
          </Form.Item>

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

export default LetterRegistration; 