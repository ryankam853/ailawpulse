import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Space,
  message,
  Popconfirm,
  Card,
  Row,
  Col,
  Statistic,
  Tag,
  Tooltip,
  InputNumber,
  DatePicker,
  Alert,
  Progress,
  Badge
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  EyeOutlined,
  DollarOutlined,
  CalendarOutlined,
  ExclamationCircleOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import { axiosInstance } from '../services/api';
import dayjs from 'dayjs';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';

const { Option } = Select;
const { TextArea } = Input;

interface FixedExpense {
  id: string;
  name: string;
  category: string;
  amount: number;
  paymentDay: number;
  vendorId?: string;
  vendor?: {
    id: string;
    name: string;
    contactPerson?: string;
    phone?: string;
  };
  description?: string;
  isActive: boolean;
  startDate: string;
  endDate?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    name: string;
  };
  payments?: FixedExpensePayment[];
  hasPaidThisMonth?: boolean;
  daysUntilPayment?: number;
  isOverdue?: boolean;
  isDueSoon?: boolean;
}

interface FixedExpensePayment {
  id: string;
  paymentDate: string;
  amount: number;
  status: string;
  paymentMethod?: string;
  receiptNumber?: string;
  notes?: string;
  createdBy?: {
    id: string;
    name: string;
  };
}

const FixedExpenseManagement: React.FC = () => {
  const [fixedExpenses, setFixedExpenses] = useState<FixedExpense[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const [editingExpense, setEditingExpense] = useState<FixedExpense | null>(null);
  const [selectedExpense, setSelectedExpense] = useState<FixedExpense | null>(null);
  const [form] = Form.useForm();
  const [paymentForm] = Form.useForm();
  const [searchText, setSearchText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });
  const { user } = useAuth();

  // 統計數據
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    totalAmount: 0,
    overdueCount: 0,
    dueSoonCount: 0
  });

  const categoryOptions = [
    { value: 'RENT', label: '租金' },
    { value: 'UTILITIES', label: '水電費' },
    { value: 'INTERNET', label: '網路費' },
    { value: 'PHONE', label: '電話費' },
    { value: 'INSURANCE', label: '保險費' },
    { value: 'MAINTENANCE', label: '維護費' },
    { value: 'CLEANING', label: '清潔費' },
    { value: 'SECURITY', label: '保安費' },
    { value: 'SOFTWARE', label: '軟件授權費' },
    { value: 'SUBSCRIPTION', label: '訂閱服務費' },
    { value: 'OTHER', label: '其他' }
  ];

  const fetchFixedExpenses = async (page = 1, search = '', category = '') => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: pagination.pageSize.toString(),
        search: search,
        category: category
      });

      const response = await axiosInstance.get(`/fixed-expenses?${params}`);
      setFixedExpenses(response.data.fixedExpenses);
      setPagination(prev => ({
        ...prev,
        current: page,
        total: response.data.pagination.total
      }));

      // 計算統計數據
      const total = response.data.pagination.total;
      const active = response.data.fixedExpenses.filter((e: FixedExpense) => e.isActive).length;
      const totalAmount = response.data.fixedExpenses.reduce((sum: number, e: FixedExpense) => sum + e.amount, 0);
      const overdueCount = response.data.fixedExpenses.filter((e: FixedExpense) => e.isOverdue).length;
      const dueSoonCount = response.data.fixedExpenses.filter((e: FixedExpense) => e.isDueSoon).length;
      
      setStats({ total, active, totalAmount, overdueCount, dueSoonCount });
    } catch (error) {
      message.error('獲取固定開銷列表失敗');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFixedExpenses();
  }, []);

  const handleSearch = () => {
    fetchFixedExpenses(1, searchText, categoryFilter);
  };

  const handleTableChange = (pagination: any) => {
    fetchFixedExpenses(pagination.current, searchText, categoryFilter);
  };

  const showModal = (expense?: FixedExpense) => {
    setEditingExpense(expense || null);
    if (expense) {
      form.setFieldsValue({
        ...expense,
        startDate: expense.startDate ? dayjs(expense.startDate) : undefined,
        endDate: expense.endDate ? dayjs(expense.endDate) : undefined
      });
    } else {
      form.resetFields();
    }
    setModalVisible(true);
  };

  const showPaymentModal = (expense: FixedExpense) => {
    setSelectedExpense(expense);
    paymentForm.resetFields();
    setPaymentModalVisible(true);
  };

  const handleSubmit = async (values: any) => {
    try {
      const submitData = {
        ...values,
        startDate: values.startDate?.toISOString(),
        endDate: values.endDate?.toISOString()
      };

      if (editingExpense) {
        await axiosInstance.put(`/fixed-expenses/${editingExpense.id}`, submitData);
        message.success('固定開銷更新成功');
      } else {
        await axiosInstance.post('/fixed-expenses', submitData);
        message.success('固定開銷創建成功');
      }
      setModalVisible(false);
      fetchFixedExpenses(pagination.current, searchText, categoryFilter);
    } catch (error: any) {
      message.error(error.response?.data?.error || '操作失敗');
    }
  };

  const handlePaymentSubmit = async (values: any) => {
    try {
      await axiosInstance.post(`/fixed-expenses/${selectedExpense?.id}/payments`, {
        ...values,
        paymentDate: values.paymentDate?.toISOString()
      });
      message.success('付款記錄成功');
      setPaymentModalVisible(false);
      fetchFixedExpenses(pagination.current, searchText, categoryFilter);
    } catch (error: any) {
      message.error(error.response?.data?.error || '付款記錄失敗');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await axiosInstance.delete(`/fixed-expenses/${id}`);
      message.success('固定開銷刪除成功');
      fetchFixedExpenses(pagination.current, searchText, categoryFilter);
    } catch (error: any) {
      message.error(error.response?.data?.error || '刪除失敗');
    }
  };

  const getStatusTag = (expense: FixedExpense) => {
    if (expense.isOverdue) {
      return <Tag color="red">已逾期</Tag>;
    }
    if (expense.isDueSoon) {
      return <Tag color="orange">即將到期</Tag>;
    }
    if (expense.hasPaidThisMonth) {
      return <Tag color="green">已付款</Tag>;
    }
    return <Tag color="blue">正常</Tag>;
  };

  const columns = [
    {
      title: '開銷名稱',
      dataIndex: 'name',
      key: 'name',
      render: (text: string) => <strong>{text}</strong>
    },
    {
      title: '類別',
      dataIndex: 'category',
      key: 'category',
      render: (category: string) => {
        const option = categoryOptions.find(opt => opt.value === category);
        return option?.label || category;
      }
    },
    {
      title: '金額',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount: number) => `$${amount.toLocaleString()}`
    },
    {
      title: '付款日期',
      dataIndex: 'paymentDay',
      key: 'paymentDay',
      render: (day: number) => `每月 ${day} 日`
    },
    {
      title: '供應商',
      dataIndex: 'vendor',
      key: 'vendor',
      render: (vendor: any) => vendor?.name || '-'
    },
    {
      title: '狀態',
      key: 'status',
      render: (text: string, record: FixedExpense) => getStatusTag(record)
    },
    {
      title: '剩餘天數',
      key: 'daysUntilPayment',
      render: (text: string, record: FixedExpense) => {
        if (record.daysUntilPayment !== undefined) {
          const days = record.daysUntilPayment;
          if (days < 0) {
            return <span style={{ color: 'red' }}>{Math.abs(days)} 天前</span>;
          }
          if (days <= 7) {
            return <span style={{ color: 'orange' }}>{days} 天</span>;
          }
          return <span>{days} 天</span>;
        }
        return '-';
      }
    },
    {
      title: '操作',
      key: 'action',
      render: (text: string, record: FixedExpense) => (
        <Space size="small">
          <Tooltip title="查看詳情">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => showModal(record)}
            />
          </Tooltip>
          <Tooltip title="編輯">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => showModal(record)}
            />
          </Tooltip>
          <Tooltip title="記錄付款">
            <Button
              type="text"
              icon={<DollarOutlined />}
              onClick={() => showPaymentModal(record)}
            />
          </Tooltip>
          <Popconfirm
            title="確定要刪除此固定開銷嗎？"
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
      {/* 側欄導覽組件 */}
      <SidebarNavigation
        modules={navigationModules}
        categories={navigationCategories}
        defaultExpandedCategories={['financial']}
      />
      <Card title="固定開銷管理" style={{ marginBottom: 16 }}>
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={4}>
            <Statistic title="總開銷數" value={stats.total} />
          </Col>
          <Col span={4}>
            <Statistic title="活躍開銷" value={stats.active} valueStyle={{ color: '#3f8600' }} />
          </Col>
          <Col span={4}>
            <Statistic title="總金額" value={stats.totalAmount} prefix="$" />
          </Col>
          <Col span={4}>
            <Statistic title="逾期開銷" value={stats.overdueCount} valueStyle={{ color: '#cf1322' }} />
          </Col>
          <Col span={4}>
            <Statistic title="即將到期" value={stats.dueSoonCount} valueStyle={{ color: '#fa8c16' }} />
          </Col>
          <Col span={4}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => showModal()}
              style={{ marginTop: 32 }}
            >
              新增固定開銷
            </Button>
          </Col>
        </Row>

        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={6}>
            <Input
              placeholder="搜尋開銷名稱或描述"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onPressEnter={handleSearch}
              suffix={<SearchOutlined />}
            />
          </Col>
          <Col span={4}>
            <Select
              placeholder="選擇類別"
              value={categoryFilter}
              onChange={setCategoryFilter}
              allowClear
              style={{ width: '100%' }}
            >
              {categoryOptions.map(option => (
                <Option key={option.value} value={option.value}>
                  {option.label}
                </Option>
              ))}
            </Select>
          </Col>
          <Col span={4}>
            <Button type="primary" onClick={handleSearch}>
              搜尋
            </Button>
          </Col>
        </Row>

        {stats.overdueCount > 0 && (
          <Alert
            message={`有 ${stats.overdueCount} 個固定開銷已逾期，請及時處理！`}
            type="warning"
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}
      </Card>

      <Card>
        <Table
          columns={columns}
          dataSource={fixedExpenses}
          rowKey="id"
          loading={loading}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `第 ${range[0]}-${range[1]} 項，共 ${total} 項`
          }}
          onChange={handleTableChange}
        />
      </Card>

      {/* 新增/編輯固定開銷模態框 */}
      <Modal
        title={editingExpense ? '編輯固定開銷' : '新增固定開銷'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ isActive: true }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="name"
                label="開銷名稱"
                rules={[{ required: true, message: '請輸入開銷名稱' }]}
              >
                <Input placeholder="請輸入開銷名稱" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="category"
                label="類別"
                rules={[{ required: true, message: '請選擇類別' }]}
              >
                <Select placeholder="請選擇類別">
                  {categoryOptions.map(option => (
                    <Option key={option.value} value={option.value}>
                      {option.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="amount"
                label="金額"
                rules={[{ required: true, message: '請輸入金額' }]}
              >
                <InputNumber
                  placeholder="請輸入金額"
                  style={{ width: '100%' }}
                  min={0}
                  precision={2}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="paymentDay"
                label="每月付款日期"
                rules={[{ required: true, message: '請輸入付款日期' }]}
              >
                <InputNumber
                  placeholder="1-31"
                  style={{ width: '100%' }}
                  min={1}
                  max={31}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
            label="描述"
          >
            <TextArea rows={2} placeholder="請輸入描述" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="startDate"
                label="開始日期"
                rules={[{ required: true, message: '請選擇開始日期' }]}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="endDate"
                label="結束日期"
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="notes"
            label="備註"
          >
            <TextArea rows={3} placeholder="請輸入備註" />
          </Form.Item>

          <Form.Item
            name="isActive"
            label="狀態"
            valuePropName="checked"
          >
            <Select>
              <Option value={true}>活躍</Option>
              <Option value={false}>停用</Option>
            </Select>
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingExpense ? '更新' : '創建'}
              </Button>
              <Button onClick={() => setModalVisible(false)}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 付款記錄模態框 */}
      <Modal
        title={`記錄付款 - ${selectedExpense?.name}`}
        open={paymentModalVisible}
        onCancel={() => setPaymentModalVisible(false)}
        footer={null}
        width={500}
      >
        <Form
          form={paymentForm}
          layout="vertical"
          onFinish={handlePaymentSubmit}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="paymentDate"
                label="付款日期"
                rules={[{ required: true, message: '請選擇付款日期' }]}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="amount"
                label="付款金額"
                rules={[{ required: true, message: '請輸入付款金額' }]}
              >
                <InputNumber
                  placeholder="請輸入金額"
                  style={{ width: '100%' }}
                  min={0}
                  precision={2}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="paymentMethod"
                label="付款方式"
              >
                <Input placeholder="請輸入付款方式" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="receiptNumber"
                label="收據編號"
              >
                <Input placeholder="請輸入收據編號" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="notes"
            label="備註"
          >
            <TextArea rows={3} placeholder="請輸入備註" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                記錄付款
              </Button>
              <Button onClick={() => setPaymentModalVisible(false)}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default FixedExpenseManagement; 