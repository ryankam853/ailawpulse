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
  Tabs,
  Switch,
  Descriptions,
  Divider
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  EyeOutlined,
  LinkOutlined,
  CopyOutlined,
  LockOutlined,
  UnlockOutlined,
  LaptopOutlined,
  AppstoreOutlined,
  CloudOutlined
} from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import { axiosInstance } from '../services/api';
import dayjs from 'dayjs';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';

const { Option } = Select;
const { TextArea } = Input;
const { TabPane } = Tabs;

interface EquipmentPurchase {
  id: string;
  name: string;
  category: string;
  type: 'HARDWARE' | 'SOFTWARE';
  vendorId: string;
  vendor?: {
    id: string;
    name: string;
    contactPerson?: string;
    phone?: string;
    email?: string;
    address?: string;
  };
  price: number;
  quantity: number;
  totalAmount: number;
  purchaseDate: string;
  deliveryDate?: string;
  status: string;
  warrantyPeriod?: number;
  location?: string;
  serialNumber?: string;
  renewalDate?: string;
  autoRenewal: boolean;
  renewalAmount?: number;
  notes?: string;
  // 軟件專用欄位
  softwareUrl?: string;
  adminUsername?: string;
  adminPassword?: string;
  userGuide?: string;
  supportContact?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    name: string;
  };
  updatedBy?: {
    id: string;
    name: string;
  };
  renewals?: any[];
  daysUntilRenewal?: number;
  isOverdue?: boolean;
  isDueSoon?: boolean;
}

const EquipmentPurchaseManagement: React.FC = () => {
  const [equipmentPurchases, setEquipmentPurchases] = useState<EquipmentPurchase[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState<EquipmentPurchase | null>(null);
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });
  const { user } = useAuth();

  // 統計數據
  const [stats, setStats] = useState({
    total: 0,
    hardware: 0,
    software: 0,
    totalAmount: 0,
    overdueRenewals: 0,
    dueSoonRenewals: 0
  });

  const categoryOptions = [
    { value: 'COMPUTER', label: '電腦設備' },
    { value: 'OFFICE_FURNITURE', label: '辦公家具' },
    { value: 'NETWORK', label: '網路設備' },
    { value: 'PRINTING', label: '列印設備' },
    { value: 'SECURITY', label: '安全設備' },
    { value: 'CLEANING', label: '清潔設備' },
    { value: 'KITCHEN', label: '廚房設備' },
    { value: 'SOFTWARE', label: '軟件' },
    { value: 'CLOUD_SERVICE', label: '雲端服務' },
    { value: 'IT_SERVICE', label: 'IT服務' },
    { value: 'OTHER', label: '其他設備' }
  ];

  const statusOptions = [
    { value: 'PENDING', label: '待採購' },
    { value: 'ORDERED', label: '已訂購' },
    { value: 'DELIVERED', label: '已送貨' },
    { value: 'INSTALLED', label: '已安裝' },
    { value: 'COMPLETED', label: '已完成' },
    { value: 'CANCELLED', label: '已取消' }
  ];

  const fetchEquipmentPurchases = async (page = 1, search = '', category = '', type = '') => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: pagination.pageSize.toString(),
        search: search,
        category: category,
        type: type
      });

      const response = await axiosInstance.get(`/equipment-purchases?${params}`);
      setEquipmentPurchases(response.data.equipmentPurchases);
      setPagination(prev => ({
        ...prev,
        current: page,
        total: response.data.pagination.total
      }));

      // 計算統計數據
      const total = response.data.pagination.total;
      const hardware = response.data.equipmentPurchases.filter((e: EquipmentPurchase) => e.type === 'HARDWARE').length;
      const software = response.data.equipmentPurchases.filter((e: EquipmentPurchase) => e.type === 'SOFTWARE').length;
      const totalAmount = response.data.equipmentPurchases.reduce((sum: number, e: EquipmentPurchase) => sum + e.totalAmount, 0);
      const overdueRenewals = response.data.equipmentPurchases.filter((e: EquipmentPurchase) => e.isOverdue).length;
      const dueSoonRenewals = response.data.equipmentPurchases.filter((e: EquipmentPurchase) => e.isDueSoon).length;
      
      setStats({ total, hardware, software, totalAmount, overdueRenewals, dueSoonRenewals });
    } catch (error) {
      message.error('獲取設備採購列表失敗');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEquipmentPurchases();
  }, []);

  const handleSearch = () => {
    fetchEquipmentPurchases(1, searchText, categoryFilter, typeFilter);
  };

  const handleTableChange = (pagination: any) => {
    fetchEquipmentPurchases(pagination.current, searchText, categoryFilter, typeFilter);
  };

  const showModal = (equipment?: EquipmentPurchase) => {
    setEditingEquipment(equipment || null);
    if (equipment) {
      form.setFieldsValue({
        ...equipment,
        purchaseDate: equipment.purchaseDate ? dayjs(equipment.purchaseDate) : undefined,
        deliveryDate: equipment.deliveryDate ? dayjs(equipment.deliveryDate) : undefined,
        renewalDate: equipment.renewalDate ? dayjs(equipment.renewalDate) : undefined
      });
    } else {
      form.resetFields();
    }
    setModalVisible(true);
  };

  const handleSubmit = async (values: any) => {
    try {
      const submitData = {
        ...values,
        purchaseDate: values.purchaseDate?.toISOString(),
        deliveryDate: values.deliveryDate?.toISOString(),
        renewalDate: values.renewalDate?.toISOString()
      };

      if (editingEquipment) {
        await axiosInstance.put(`/equipment-purchases/${editingEquipment.id}`, submitData);
        message.success('設備採購更新成功');
      } else {
        await axiosInstance.post('/equipment-purchases', submitData);
        message.success('設備採購創建成功');
      }
      setModalVisible(false);
      fetchEquipmentPurchases(pagination.current, searchText, categoryFilter, typeFilter);
    } catch (error: any) {
      message.error(error.response?.data?.error || '操作失敗');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await axiosInstance.delete(`/equipment-purchases/${id}`);
      message.success('設備採購刪除成功');
      fetchEquipmentPurchases(pagination.current, searchText, categoryFilter, typeFilter);
    } catch (error: any) {
      message.error(error.response?.data?.error || '刪除失敗');
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      message.success('已複製到剪貼簿');
    } catch (error) {
      message.error('複製失敗');
    }
  };

  const getStatusTag = (equipment: EquipmentPurchase) => {
    if (equipment.type === 'SOFTWARE' && equipment.renewalDate) {
      if (equipment.isOverdue) {
        return <Tag color="red">續期已逾期</Tag>;
      }
      if (equipment.isDueSoon) {
        return <Tag color="orange">續期即將到期</Tag>;
      }
    }
    
    const statusOption = statusOptions.find(opt => opt.value === equipment.status);
    return <Tag color="blue">{statusOption?.label || equipment.status}</Tag>;
  };

  const columns = [
    {
      title: '設備名稱',
      dataIndex: 'name',
      key: 'name',
      render: (text: string) => <strong>{text}</strong>
    },
    {
      title: '類型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => (
        <Tag color={type === 'HARDWARE' ? 'blue' : 'green'}>
          {type === 'HARDWARE' ? '硬體' : '軟件'}
        </Tag>
      )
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
      title: '價格',
      dataIndex: 'price',
      key: 'price',
      render: (price: number) => `$${price.toLocaleString()}`
    },
    {
      title: '數量',
      dataIndex: 'quantity',
      key: 'quantity',
      render: (quantity: number) => quantity
    },
    {
      title: '總金額',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      render: (amount: number) => `$${amount.toLocaleString()}`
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
      render: (text: string, record: EquipmentPurchase) => getStatusTag(record)
    },
    {
      title: '位置',
      dataIndex: 'location',
      key: 'location',
      render: (location: string) => location || '-'
    },
    {
      title: '操作',
      key: 'action',
      render: (text: string, record: EquipmentPurchase) => (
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
          {record.type === 'SOFTWARE' && record.softwareUrl && user?.role === 'ADMIN' && (
            <Tooltip title="快速訪問">
              <Button
                type="text"
                icon={<LinkOutlined />}
                onClick={() => window.open(record.softwareUrl, '_blank')}
              />
            </Tooltip>
          )}
          <Popconfirm
            title="確定要刪除此設備採購嗎？"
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

  const renderSoftwareLoginInfo = (equipment: EquipmentPurchase) => {
    if (equipment.type !== 'SOFTWARE' || user?.role !== 'ADMIN') {
      return (
        <Alert
          message="登入資訊僅管理員可見"
          description="如需查看軟件登入資訊，請聯繫管理員"
          type="info"
          showIcon
          icon={<LockOutlined />}
        />
      );
    }

    return (
      <Descriptions title="登入資訊" bordered size="small">
        <Descriptions.Item label="登入網址" span={3}>
          {equipment.softwareUrl ? (
            <a href={equipment.softwareUrl} target="_blank" rel="noopener noreferrer">
              {equipment.softwareUrl}
            </a>
          ) : '-'}
        </Descriptions.Item>
        <Descriptions.Item label="管理員帳號" span={3}>
          {equipment.adminUsername || '-'}
        </Descriptions.Item>
        <Descriptions.Item label="管理員密碼" span={3}>
          {equipment.adminPassword ? (
            <Input.Password
              value={equipment.adminPassword}
              readOnly
              addonAfter={
                <Button
                  type="text"
                  icon={<CopyOutlined />}
                  onClick={() => copyToClipboard(equipment.adminPassword!)}
                />
              }
            />
          ) : '-'}
        </Descriptions.Item>
        <Descriptions.Item label="使用指南" span={3}>
          {equipment.userGuide || '-'}
        </Descriptions.Item>
        <Descriptions.Item label="技術支援" span={3}>
          {equipment.supportContact || '-'}
        </Descriptions.Item>
      </Descriptions>
    );
  };

  return (
    <div style={{ padding: '24px' }}>
      {/* 側欄導覽組件 */}
      <SidebarNavigation
        modules={navigationModules}
        categories={navigationCategories}
        defaultExpandedCategories={['system']}
      />
      <Card title="設備與軟件採購管理" style={{ marginBottom: 16 }}>
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={4}>
            <Statistic title="總設備數" value={stats.total} />
          </Col>
          <Col span={4}>
            <Statistic title="硬體設備" value={stats.hardware} valueStyle={{ color: '#1890ff' }} />
          </Col>
          <Col span={4}>
            <Statistic title="軟件授權" value={stats.software} valueStyle={{ color: '#52c41a' }} />
          </Col>
          <Col span={4}>
            <Statistic title="總金額" value={stats.totalAmount} prefix="$" />
          </Col>
          <Col span={4}>
            <Statistic title="逾期續期" value={stats.overdueRenewals} valueStyle={{ color: '#cf1322' }} />
          </Col>
          <Col span={4}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => showModal()}
              style={{ marginTop: 32 }}
            >
              新增設備
            </Button>
          </Col>
        </Row>

        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={6}>
            <Input
              placeholder="搜尋設備名稱、序號或位置"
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
            <Select
              placeholder="選擇類型"
              value={typeFilter}
              onChange={setTypeFilter}
              allowClear
              style={{ width: '100%' }}
            >
              <Option value="HARDWARE">硬體設備</Option>
              <Option value="SOFTWARE">軟件</Option>
            </Select>
          </Col>
          <Col span={4}>
            <Button type="primary" onClick={handleSearch}>
              搜尋
            </Button>
          </Col>
        </Row>

        {stats.overdueRenewals > 0 && (
          <Alert
            message={`有 ${stats.overdueRenewals} 個軟件續期已逾期，請及時處理！`}
            type="warning"
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}
      </Card>

      <Card>
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="全部設備" key="all">
            <Table
              columns={columns}
              dataSource={equipmentPurchases}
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
          </TabPane>
          <TabPane tab="硬體設備" key="hardware">
            <Table
              columns={columns}
              dataSource={equipmentPurchases.filter(e => e.type === 'HARDWARE')}
              rowKey="id"
              loading={loading}
              pagination={false}
            />
          </TabPane>
          <TabPane tab="軟件授權" key="software">
            <Table
              columns={columns}
              dataSource={equipmentPurchases.filter(e => e.type === 'SOFTWARE')}
              rowKey="id"
              loading={loading}
              pagination={false}
            />
          </TabPane>
        </Tabs>
      </Card>

      {/* 新增/編輯設備模態框 */}
      <Modal
        title={editingEquipment ? '編輯設備採購' : '新增設備採購'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={800}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ type: 'HARDWARE', quantity: 1, autoRenewal: false }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="name"
                label="設備名稱"
                rules={[{ required: true, message: '請輸入設備名稱' }]}
              >
                <Input placeholder="請輸入設備名稱" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="type"
                label="類型"
                rules={[{ required: true, message: '請選擇類型' }]}
              >
                <Select placeholder="請選擇類型">
                  <Option value="HARDWARE">硬體設備</Option>
                  <Option value="SOFTWARE">軟件</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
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
            <Col span={12}>
              <Form.Item
                name="price"
                label="單價"
                rules={[{ required: true, message: '請輸入單價' }]}
              >
                <InputNumber
                  placeholder="請輸入單價"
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
                name="quantity"
                label="數量"
                rules={[{ required: true, message: '請輸入數量' }]}
              >
                <InputNumber
                  placeholder="請輸入數量"
                  style={{ width: '100%' }}
                  min={1}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="purchaseDate"
                label="採購日期"
                rules={[{ required: true, message: '請選擇採購日期' }]}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="deliveryDate"
                label="送貨日期"
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="status"
                label="狀態"
                rules={[{ required: true, message: '請選擇狀態' }]}
              >
                <Select placeholder="請選擇狀態">
                  {statusOptions.map(option => (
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
                name="location"
                label="設備位置"
              >
                <Input placeholder="請輸入設備位置" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="serialNumber"
                label="序號"
              >
                <Input placeholder="請輸入序號" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="warrantyPeriod"
                label="保固期（月）"
              >
                <InputNumber
                  placeholder="請輸入保固期"
                  style={{ width: '100%' }}
                  min={0}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="renewalAmount"
                label="續期金額"
              >
                <InputNumber
                  placeholder="請輸入續期金額"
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
                name="renewalDate"
                label="續期日期"
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="autoRenewal"
                label="自動續期"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
          </Row>

          {/* 軟件專用欄位 */}
          <Divider orientation="left">軟件專用資訊</Divider>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="softwareUrl"
                label="登入網址"
              >
                <Input placeholder="請輸入登入網址" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="adminUsername"
                label="管理員帳號"
              >
                <Input placeholder="請輸入管理員帳號" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="adminPassword"
                label="管理員密碼"
              >
                <Input.Password placeholder="請輸入管理員密碼" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="supportContact"
                label="技術支援"
              >
                <Input placeholder="請輸入技術支援聯絡方式" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="userGuide"
            label="使用指南"
          >
            <TextArea rows={3} placeholder="請輸入使用指南" />
          </Form.Item>

          <Form.Item
            name="notes"
            label="備註"
          >
            <TextArea rows={3} placeholder="請輸入備註" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingEquipment ? '更新' : '創建'}
              </Button>
              <Button onClick={() => setModalVisible(false)}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default EquipmentPurchaseManagement; 