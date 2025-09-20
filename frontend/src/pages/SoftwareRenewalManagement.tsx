import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  Table,
  Button,
  Space,
  Tag,
  Modal,
  Form,
  Input,
  DatePicker,
  Select,
  InputNumber,
  message,
  Popconfirm,
  Tooltip,
  Alert,
  Badge,
  Typography
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  ExclamationCircleOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import api from '../api';
import { useAuth } from '../contexts/AuthContext';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';
import { SoftwareRenewal, SoftwareRenewalFormData, UpcomingRenewal } from '../types';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const SoftwareRenewalManagement: React.FC = () => {
  const { user } = useAuth();
  const [renewals, setRenewals] = useState<SoftwareRenewal[]>([]);
  const [upcomingRenewals, setUpcomingRenewals] = useState<UpcomingRenewal[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRenewal, setEditingRenewal] = useState<SoftwareRenewal | null>(null);
  const [form] = Form.useForm();
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });
  const [softwareOptions, setSoftwareOptions] = useState<Array<{
    id: string;
    name: string;
    vendor?: { name: string };
  }>>([]);

  // 統計數據
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    completed: 0,
    cancelled: 0,
    totalAmount: 0,
    upcomingRenewals: 0,
    overdueRenewals: 0
  });

  useEffect(() => {
    fetchRenewals();
    fetchUpcomingRenewals();
    fetchSoftwareOptions();
  }, [pagination.current, pagination.pageSize]);

  // 獲取續費記錄列表
  const fetchRenewals = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/software-renewals?page=${pagination.current}&limit=${pagination.pageSize}`);
      setRenewals(response.data.renewals);
      setPagination(prev => ({
        ...prev,
        total: response.data.pagination.total
      }));
      
      // 計算統計數據
      const renewalsData = response.data.renewals;
      const totalAmount = renewalsData.reduce((sum: number, item: SoftwareRenewal) => sum + item.amount, 0);
      const pending = renewalsData.filter((item: SoftwareRenewal) => item.status === 'PENDING').length;
      const completed = renewalsData.filter((item: SoftwareRenewal) => item.status === 'COMPLETED').length;
      const cancelled = renewalsData.filter((item: SoftwareRenewal) => item.status === 'CANCELLED').length;
      
      setStats({
        total: response.data.pagination.total,
        pending,
        completed,
        cancelled,
        totalAmount,
        upcomingRenewals: upcomingRenewals.length,
        overdueRenewals: upcomingRenewals.filter(item => item.isOverdue).length
      });
    } catch (error) {
      message.error('獲取續費記錄失敗');
      console.error('獲取續費記錄失敗:', error);
    } finally {
      setLoading(false);
    }
  };

  // 獲取即將到期的續費
  const fetchUpcomingRenewals = async () => {
    try {
      const response = await api.get('/software-renewals/upcoming');
      setUpcomingRenewals(response.data);
    } catch (error) {
      console.error('獲取即將到期的續費失敗:', error);
    }
  };

  // 獲取軟件選項
  const fetchSoftwareOptions = async () => {
    try {
      const response = await api.get('/equipment-purchases?type=SOFTWARE&limit=100');
      setSoftwareOptions(response.data.equipment || []);
    } catch (error) {
      console.error('獲取軟件選項失敗:', error);
    }
  };

  // 創建或更新續費記錄
  const handleSubmit = async (values: SoftwareRenewalFormData) => {
    try {
      if (editingRenewal) {
        await api.put(`/software-renewals/${editingRenewal.id}`, values);
        message.success('續費記錄更新成功');
      } else {
        await api.post('/software-renewals', values);
        message.success('續費記錄創建成功');
      }
      
      setModalVisible(false);
      form.resetFields();
      setEditingRenewal(null);
      fetchRenewals();
      fetchUpcomingRenewals();
    } catch (error) {
      message.error(editingRenewal ? '更新失敗' : '創建失敗');
      console.error('提交失敗:', error);
    }
  };

  // 刪除續費記錄
  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/software-renewals/${id}`);
      message.success('刪除成功');
      fetchRenewals();
    } catch (error) {
      message.error('刪除失敗');
      console.error('刪除失敗:', error);
    }
  };

  // 編輯續費記錄
  const handleEdit = (renewal: SoftwareRenewal) => {
    setEditingRenewal(renewal);
    form.setFieldsValue({
      ...renewal,
      renewalDate: dayjs(renewal.renewalDate),
      paymentDate: renewal.paymentDate ? dayjs(renewal.paymentDate) : undefined
    });
    setModalVisible(true);
  };

  // 創建新續費記錄
  const handleCreate = () => {
    setEditingRenewal(null);
    form.resetFields();
    setModalVisible(true);
  };

  // 表格列定義
  const columns = [
    {
      title: '軟件名稱',
      dataIndex: ['equipmentPurchase', 'name'],
      key: 'softwareName',
      width: 200,
      render: (text: string, record: SoftwareRenewal) => (
        <div>
          <div style={{ fontWeight: 'bold' }}>{text}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            供應商: {record.equipmentPurchase.vendor?.name || '未知'}
          </div>
        </div>
      )
    },
    {
      title: '續費日期',
      dataIndex: 'renewalDate',
      key: 'renewalDate',
      width: 120,
      render: (date: string) => dayjs(date).format('YYYY-MM-DD')
    },
    {
      title: '續費金額',
      dataIndex: 'amount',
      key: 'amount',
      width: 120,
      render: (amount: number) => `MOP ${amount.toLocaleString()}`
    },
    {
      title: '續費期間',
      dataIndex: 'duration',
      key: 'duration',
      width: 100,
      render: (duration: number) => `${duration} 個月`
    },
    {
      title: '狀態',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => {
        const statusConfig = {
          PENDING: { color: 'orange', text: '待續費', icon: <ClockCircleOutlined /> },
          COMPLETED: { color: 'green', text: '已完成', icon: <CheckCircleOutlined /> },
          CANCELLED: { color: 'red', text: '已取消', icon: <CloseCircleOutlined /> }
        };
        const config = statusConfig[status as keyof typeof statusConfig];
        return (
          <Tag color={config.color} icon={config.icon}>
            {config.text}
          </Tag>
        );
      }
    },
    {
      title: '付款日期',
      dataIndex: 'paymentDate',
      key: 'paymentDate',
      width: 120,
      render: (date: string) => date ? dayjs(date).format('YYYY-MM-DD') : '-'
    },
    {
      title: '付款方式',
      dataIndex: 'paymentMethod',
      key: 'paymentMethod',
      width: 100,
      render: (method: string) => method || '-'
    },
    {
      title: '收據編號',
      dataIndex: 'receiptNumber',
      key: 'receiptNumber',
      width: 120,
      render: (number: string) => number || '-'
    },
    {
      title: '備註',
      dataIndex: 'notes',
      key: 'notes',
      width: 150,
      render: (notes: string) => notes || '-'
    },
    {
      title: '創建人',
      dataIndex: ['createdBy', 'name'],
      key: 'createdBy',
      width: 100,
      render: (name: string) => name || '-'
    },
    {
      title: '操作',
      key: 'actions',
      width: 120,
      fixed: 'right' as const,
      render: (_: any, record: SoftwareRenewal) => (
        <Space size="small">
          <Tooltip title="查看詳情">
            <Button
              type="text"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Tooltip title="編輯">
            <Button
              type="text"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Popconfirm
            title="確定要刪除這條續費記錄嗎？"
            onConfirm={() => handleDelete(record.id)}
            okText="確定"
            cancelText="取消"
          >
            <Tooltip title="刪除">
              <Button
                type="text"
                size="small"
                icon={<DeleteOutlined />}
                danger
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      )
    }
  ];

  // 即將到期提醒
  const renderUpcomingRenewals = () => {
    if (upcomingRenewals.length === 0) {
      return null;
    }

    return (
      <Card
        title={
          <Space>
            <ExclamationCircleOutlined style={{ color: '#faad14' }} />
            即將到期的續費提醒
          </Space>
        }
        style={{ marginBottom: 16 }}
      >
        <Row gutter={[16, 16]}>
          {upcomingRenewals.map((item) => (
            <Col span={8} key={item.id}>
              <Card
                size="small"
                style={{
                  borderColor: item.isOverdue ? '#ff4d4f' : item.isDueSoon ? '#faad14' : '#52c41a'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 'bold', marginBottom: 4 }}>
                      {item.equipmentPurchase.name}
                    </div>
                    <div style={{ fontSize: '12px', color: '#666' }}>
                      供應商: {item.equipmentPurchase.vendor?.name || '未知'}
                    </div>
                    <div style={{ fontSize: '12px', color: '#666' }}>
                      金額: MOP {item.amount.toLocaleString()}
                    </div>
                  </div>
                  <Badge
                    count={item.isOverdue ? '已逾期' : `${item.daysUntilRenewal}天`}
                    style={{
                      backgroundColor: item.isOverdue ? '#ff4d4f' : item.isDueSoon ? '#faad14' : '#52c41a'
                    }}
                  />
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      </Card>
    );
  };

  return (
    <div style={{ padding: '24px' }}>
      <SidebarNavigation
        modules={navigationModules}
        categories={navigationCategories}
        onModuleClick={(module) => {
          console.log('模塊點擊:', module.name);
        }}
        onCategoryToggle={(categoryId) => {
          console.log('分類切換:', categoryId);
        }}
      />
      
      <div style={{ marginBottom: 24 }}>
        <Title level={2}>軟件續費管理</Title>
        <Text type="secondary">
          管理所有軟件的續費記錄，包括續費提醒、付款追蹤和成本統計
        </Text>
      </div>

      {/* 統計卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={3}>
          <Card>
            <Statistic
              title="總續費記錄"
              value={stats.total}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col span={3}>
          <Card>
            <Statistic
              title="待續費"
              value={stats.pending}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col span={3}>
          <Card>
            <Statistic
              title="已完成"
              value={stats.completed}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col span={3}>
          <Card>
            <Statistic
              title="已取消"
              value={stats.cancelled}
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="總續費金額"
              value={stats.totalAmount}
              precision={2}
              suffix="MOP"
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="即將到期"
              value={stats.upcomingRenewals}
              valueStyle={{ color: '#faad14' }}
              suffix="個"
            />
          </Card>
        </Col>
      </Row>

      {/* 即將到期提醒 */}
      {renderUpcomingRenewals()}

      {/* 操作按鈕 */}
      <div style={{ marginBottom: 16, textAlign: 'right' }}>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleCreate}
        >
          新增續費記錄
        </Button>
      </div>

      {/* 續費記錄表格 */}
      <Card>
        <Table
          columns={columns}
          dataSource={renewals}
          rowKey="id"
          loading={loading}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `第 ${range[0]}-${range[1]} 條，共 ${total} 條記錄`,
            onChange: (page, pageSize) => {
              setPagination(prev => ({
                ...prev,
                current: page,
                pageSize: pageSize || 10
              }));
            }
          }}
          scroll={{ x: 1200 }}
        />
      </Card>

      {/* 新增/編輯續費記錄彈窗 */}
      <Modal
        title={editingRenewal ? '編輯續費記錄' : '新增續費記錄'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingRenewal(null);
          form.resetFields();
        }}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            status: 'PENDING',
            duration: 12
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="equipmentPurchaseId"
                label="選擇軟件"
                rules={[{ required: true, message: '請選擇軟件' }]}
              >
                <Select
                  placeholder="選擇需要續費的軟件"
                  showSearch
                  optionFilterProp="children"
                  disabled={!!editingRenewal}
                >
                  {softwareOptions.map(option => (
                    <Option key={option.id} value={option.id}>
                      {option.name} {option.vendor?.name ? `(${option.vendor.name})` : ''}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="renewalDate"
                label="續費日期"
                rules={[{ required: true, message: '請選擇續費日期' }]}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="amount"
                label="續費金額 (MOP)"
                rules={[
                  { required: true, message: '請輸入續費金額' },
                  { type: 'number', min: 0, message: '金額必須大於0' }
                ]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  formatter={value => `MOP ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={value => value!.replace(/MOP\s?|(,*)/g, '')}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="duration"
                label="續費期間 (月)"
                rules={[
                  { required: true, message: '請輸入續費期間' },
                  { type: 'number', min: 1, message: '期間必須大於0' }
                ]}
              >
                <InputNumber style={{ width: '100%' }} min={1} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="status"
                label="狀態"
              >
                <Select>
                  <Option value="PENDING">待續費</Option>
                  <Option value="COMPLETED">已完成</Option>
                  <Option value="CANCELLED">已取消</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="paymentMethod"
                label="付款方式"
              >
                <Input placeholder="如：銀行轉帳、現金、支票等" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="paymentDate"
                label="付款日期"
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="receiptNumber"
                label="收據編號"
              >
                <Input placeholder="付款收據編號" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="notes"
            label="備註"
          >
            <TextArea rows={3} placeholder="續費相關備註信息" />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => {
                setModalVisible(false);
                setEditingRenewal(null);
                form.resetFields();
              }}>
                取消
              </Button>
              <Button type="primary" htmlType="submit">
                {editingRenewal ? '更新' : '創建'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default SoftwareRenewalManagement;
