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
  InputNumber
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  EyeOutlined,
  PhoneOutlined,
  MailOutlined,
  EnvironmentOutlined
} from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import { axiosInstance } from '../services/api';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';

const { Option } = Select;
const { TextArea } = Input;

interface Vendor {
  id: string;
  name: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  address?: string;
  deliveryMethod?: string;
  paymentTerms?: string;
  notes?: string;
  isActive: boolean;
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
}

const VendorManagement: React.FC = () => {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState('');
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
    inactive: 0
  });

  const fetchVendors = async (page = 1, search = '') => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: pagination.pageSize.toString(),
        search: search
      });

      const response = await axiosInstance.get(`/vendors?${params}`);
      setVendors(response.data.vendors);
      setPagination(prev => ({
        ...prev,
        current: page,
        total: response.data.pagination.total
      }));

      // 計算統計數據
      const total = response.data.pagination.total;
      const active = response.data.vendors.filter((v: Vendor) => v.isActive).length;
      const inactive = total - active;
      setStats({ total, active, inactive });
    } catch (error) {
      message.error('獲取供應商列表失敗');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, []);

  const handleSearch = () => {
    fetchVendors(1, searchText);
  };

  const handleTableChange = (pagination: any) => {
    fetchVendors(pagination.current, searchText);
  };

  const showModal = (vendor?: Vendor) => {
    setEditingVendor(vendor || null);
    if (vendor) {
      form.setFieldsValue(vendor);
    } else {
      form.resetFields();
    }
    setModalVisible(true);
  };

  const handleSubmit = async (values: any) => {
    try {
      if (editingVendor) {
        await axiosInstance.put(`/vendors/${editingVendor.id}`, values);
        message.success('供應商更新成功');
      } else {
        await axiosInstance.post('/vendors', values);
        message.success('供應商創建成功');
      }
      setModalVisible(false);
      fetchVendors(pagination.current, searchText);
    } catch (error: any) {
      message.error(error.response?.data?.error || '操作失敗');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await axiosInstance.delete(`/vendors/${id}`);
      message.success('供應商刪除成功');
      fetchVendors(pagination.current, searchText);
    } catch (error: any) {
      message.error(error.response?.data?.error || '刪除失敗');
    }
  };

  const columns = [
    {
      title: '供應商名稱',
      dataIndex: 'name',
      key: 'name',
      render: (text: string) => <strong>{text}</strong>
    },
    {
      title: '聯絡人',
      dataIndex: 'contactPerson',
      key: 'contactPerson',
      render: (text: string) => text || '-'
    },
    {
      title: '電話',
      dataIndex: 'phone',
      key: 'phone',
      render: (text: string) => text || '-'
    },
    {
      title: '電郵',
      dataIndex: 'email',
      key: 'email',
      render: (text: string) => text || '-'
    },
    {
      title: '送貨方式',
      dataIndex: 'deliveryMethod',
      key: 'deliveryMethod',
      render: (text: string) => text || '-'
    },
    {
      title: '狀態',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (active: boolean) => (
        <Tag color={active ? 'green' : 'red'}>
          {active ? '活躍' : '停用'}
        </Tag>
      )
    },
    {
      title: '創建者',
      dataIndex: 'createdBy',
      key: 'createdBy',
      render: (createdBy: any) => createdBy?.name || '-'
    },
    {
      title: '操作',
      key: 'action',
      render: (text: string, record: Vendor) => (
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
          <Popconfirm
            title="確定要刪除此供應商嗎？"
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

      <Card title="供應商管理" style={{ marginBottom: 16 }}>
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={6}>
            <Statistic title="總供應商數" value={stats.total} />
          </Col>
          <Col span={6}>
            <Statistic title="活躍供應商" value={stats.active} valueStyle={{ color: '#3f8600' }} />
          </Col>
          <Col span={6}>
            <Statistic title="停用供應商" value={stats.inactive} valueStyle={{ color: '#cf1322' }} />
          </Col>
          <Col span={6}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => showModal()}
              style={{ marginTop: 32 }}
            >
              新增供應商
            </Button>
          </Col>
        </Row>

        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={8}>
            <Input
              placeholder="搜尋供應商名稱、聯絡人、電話或電郵"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onPressEnter={handleSearch}
              suffix={<SearchOutlined />}
            />
          </Col>
          <Col span={4}>
            <Button type="primary" onClick={handleSearch}>
              搜尋
            </Button>
          </Col>
        </Row>
      </Card>

      <Card>
        <Table
          columns={columns}
          dataSource={vendors}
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

      <Modal
        title={editingVendor ? '編輯供應商' : '新增供應商'}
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
                label="供應商名稱"
                rules={[{ required: true, message: '請輸入供應商名稱' }]}
              >
                <Input placeholder="請輸入供應商名稱" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="contactPerson"
                label="聯絡人"
              >
                <Input placeholder="請輸入聯絡人姓名" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="phone"
                label="電話"
              >
                <Input placeholder="請輸入電話號碼" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="email"
                label="電郵"
                rules={[
                  { type: 'email', message: '請輸入有效的電郵地址' }
                ]}
              >
                <Input placeholder="請輸入電郵地址" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="address"
            label="地址"
          >
            <TextArea rows={2} placeholder="請輸入地址" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="deliveryMethod"
                label="送貨方式"
              >
                <Input placeholder="請輸入送貨方式" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="paymentTerms"
                label="付款條件"
              >
                <Input placeholder="請輸入付款條件" />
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
                {editingVendor ? '更新' : '創建'}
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

export default VendorManagement; 