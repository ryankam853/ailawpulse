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
  Avatar,
  Badge
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  PhoneOutlined,
  MailOutlined,
  UserOutlined,
  BankOutlined,
  TeamOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import axios from 'axios';
import { BusinessCard, Industry } from '../types';
import ContactHistoryModal from '../components/BusinessCard/ContactHistoryModal';
import { useNavigate } from 'react-router-dom';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';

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

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const BusinessCardManagement: React.FC = () => {
  const navigate = useNavigate();
  const [businessCards, setBusinessCards] = useState<BusinessCard[]>([]);
  const [industries, setIndustries] = useState<Industry[]>([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [searchText, setSearchText] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState<string>('');
  const [isActive, setIsActive] = useState<boolean | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCard, setEditingCard] = useState<BusinessCard | null>(null);
  const [contactHistoryVisible, setContactHistoryVisible] = useState(false);
  const [selectedCard, setSelectedCard] = useState<BusinessCard | null>(null);
  const [form] = Form.useForm();
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });

  // 獲取卡片列表
  const fetchBusinessCards = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.current,
        limit: pagination.pageSize,
        search: searchText || undefined,
        industryId: selectedIndustry || undefined,
        isActive: isActive !== null ? isActive : undefined
      };

      const response = await api.get('/business-cards', { params });
      setBusinessCards(response.data.businessCards);
      setPagination(prev => ({
        ...prev,
        total: response.data.total
      }));
    } catch (error) {
      message.error('獲取卡片列表失敗');
    } finally {
      setLoading(false);
    }
  };

  // 獲取行業列表
  const fetchIndustries = async () => {
    try {
      const response = await api.get('/industries');
      setIndustries(response.data);
    } catch (error) {
      message.error('獲取行業列表失敗');
    }
  };

  // 獲取統計數據
  const fetchStats = async () => {
    try {
      const response = await api.get('/business-cards/stats');
      setStats(response.data);
    } catch (error) {
      message.error('獲取統計數據失敗');
    }
  };

  // 初始化數據
  useEffect(() => {
    fetchBusinessCards();
    fetchIndustries();
    fetchStats();
  }, [pagination.current, pagination.pageSize, searchText, selectedIndustry, isActive]);

  // 處理搜尋
  const handleSearch = () => {
    setPagination(prev => ({ ...prev, current: 1 }));
  };

  // 處理重置
  const handleReset = () => {
    setSearchText('');
    setSelectedIndustry('');
    setIsActive(null);
    setPagination(prev => ({ ...prev, current: 1 }));
  };

  // 打開新增/編輯模態框
  const showModal = (card?: BusinessCard) => {
    setEditingCard(card || null);
    if (card) {
      form.setFieldsValue({
        ...card,
        tags: card.tags || []
      });
    } else {
      form.resetFields();
    }
    setModalVisible(true);
  };

  // 關閉模態框
  const handleCancel = () => {
    setModalVisible(false);
    setEditingCard(null);
    form.resetFields();
  };

  // 提交表單
  const handleSubmit = async (values: any) => {
    try {
      if (editingCard) {
        await api.put(`/business-cards/${editingCard.id}`, values);
        message.success('卡片更新成功');
      } else {
        await api.post('/business-cards', values);
        message.success('卡片創建成功');
      }
      handleCancel();
      fetchBusinessCards();
      fetchStats();
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失敗');
    }
  };

  // 刪除卡片
  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/business-cards/${id}`);
      message.success('卡片刪除成功');
      fetchBusinessCards();
      fetchStats();
    } catch (error: any) {
      message.error(error.response?.data?.message || '刪除失敗');
    }
  };

  // 表格列定義
  const columns = [
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: BusinessCard) => (
        <Space>
          <Avatar icon={<UserOutlined />} />
          <div>
            <div style={{ fontWeight: 'bold' }}>{text}</div>
            <Text type="secondary" style={{ fontSize: '12px' }}>
              {record.position}
            </Text>
          </div>
        </Space>
      )
    },
    {
      title: '公司',
      dataIndex: 'company',
      key: 'company',
      render: (text: string) => text || '-'
    },
    {
      title: '行業',
      dataIndex: 'industry',
      key: 'industry',
      render: (industry: any) => (
        <Tag color="blue">{industry?.name || '未分類'}</Tag>
      )
    },
    {
      title: '聯絡方式',
      key: 'contact',
      render: (record: BusinessCard) => (
        <Space direction="vertical" size="small">
          {record.phone && (
            <Space>
              <PhoneOutlined />
              <Text copyable>{record.phone}</Text>
            </Space>
          )}
          {record.mobile && (
            <Space>
              <PhoneOutlined />
              <Text copyable>{record.mobile}</Text>
            </Space>
          )}
          {record.email && (
            <Space>
              <MailOutlined />
              <Text copyable>{record.email}</Text>
            </Space>
          )}
        </Space>
      )
    },
    {
      title: '標籤',
      dataIndex: 'tags',
      key: 'tags',
      render: (tags: string[]) => (
        <Space wrap>
          {tags?.map((tag, index) => (
            <Tag key={index} color="green">{tag}</Tag>
          )) || '-'}
        </Space>
      )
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
      title: '最後聯絡',
      dataIndex: 'lastContactDate',
      key: 'lastContactDate',
      render: (date: string) => date ? new Date(date).toLocaleDateString() : '-'
    },
    {
      title: '操作',
      key: 'action',
      render: (record: BusinessCard) => (
        <Space>
          <Tooltip title="查看詳情">
            <Button 
              type="text" 
              icon={<EyeOutlined />} 
              onClick={() => navigate(`/business-cards/${record.id}`)}
            />
          </Tooltip>
          <Tooltip title="聯絡歷史">
            <Button 
              type="text" 
              icon={<PhoneOutlined />} 
              onClick={() => {
                setSelectedCard(record);
                setContactHistoryVisible(true);
              }}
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
            title="確定要刪除這張卡片嗎？"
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
      <Title level={2}>
        <TeamOutlined style={{ marginRight: '8px' }} />
        卡片簿管理
      </Title>

      {/* 統計卡片 */}
      {stats && (
        <Row gutter={16} style={{ marginBottom: '24px' }}>
          <Col span={6}>
            <Card>
              <Statistic
                title="總卡片數"
                value={stats.total}
                prefix={<UserOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="啟用卡片"
                value={stats.active}
                prefix={<UserOutlined />}
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="客戶卡片"
                value={stats.clients}
                prefix={<UserOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="中介卡片"
                value={stats.intermediaries}
                prefix={<BankOutlined />}
                valueStyle={{ color: '#722ed1' }}
              />
            </Card>
          </Col>
        </Row>
      )}

      {/* 搜尋和篩選 */}
      <Card style={{ marginBottom: '16px' }}>
        <Row gutter={16} align="middle">
          <Col span={6}>
            <Input
              placeholder="搜尋姓名、公司、職位..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onPressEnter={handleSearch}
              prefix={<SearchOutlined />}
            />
          </Col>
          <Col span={4}>
            <Select
              placeholder="選擇行業"
              value={selectedIndustry}
              onChange={setSelectedIndustry}
              allowClear
              style={{ width: '100%' }}
            >
              {industries.map(industry => (
                <Option key={industry.id} value={industry.id}>
                  {industry.name}
                </Option>
              ))}
            </Select>
          </Col>
          <Col span={4}>
            <Select
              placeholder="狀態"
              value={isActive}
              onChange={setIsActive}
              allowClear
              style={{ width: '100%' }}
            >
              <Option value={true}>啟用</Option>
              <Option value={false}>停用</Option>
            </Select>
          </Col>
          <Col span={4}>
            <Space>
              <Button type="primary" onClick={handleSearch} icon={<SearchOutlined />}>
                搜尋
              </Button>
              <Button onClick={handleReset} icon={<ReloadOutlined />}>
                重置
              </Button>
            </Space>
          </Col>
          <Col span={6} style={{ textAlign: 'right' }}>
            <Button 
              type="primary" 
              icon={<PlusOutlined />}
              onClick={() => showModal()}
            >
              新增卡片
            </Button>
          </Col>
        </Row>
      </Card>

      {/* 卡片列表 */}
      <Card>
        <Table
          columns={columns}
          dataSource={businessCards}
          rowKey="id"
          loading={loading}
          pagination={{
            ...pagination,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => 
              `第 ${range[0]}-${range[1]} 條，共 ${total} 條`
          }}
          onChange={(pagination) => {
            setPagination(prev => ({
              ...prev,
              current: pagination.current || 1,
              pageSize: pagination.pageSize || 10
            }));
          }}
        />
      </Card>

      {/* 新增/編輯模態框 */}
      <Modal
        title={editingCard ? '編輯卡片' : '新增卡片'}
        open={modalVisible}
        onCancel={handleCancel}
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
                name="name"
                label="姓名"
                rules={[{ required: true, message: '請輸入姓名' }]}
              >
                <Input placeholder="請輸入姓名" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="company"
                label="公司"
              >
                <Input placeholder="請輸入公司名稱" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="position"
                label="職位"
              >
                <Input placeholder="請輸入職位" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="industryId"
                label="行業"
              >
                <Select placeholder="請選擇行業" allowClear>
                  {industries.map(industry => (
                    <Option key={industry.id} value={industry.id}>
                      {industry.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="phone"
                label="電話"
              >
                <Input placeholder="請輸入電話" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="mobile"
                label="手機"
              >
                <Input placeholder="請輸入手機" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="email"
                label="電子郵件"
              >
                <Input placeholder="請輸入電子郵件" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="website"
                label="網站"
              >
                <Input placeholder="請輸入網站" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="wechatId"
                label="微信ID"
              >
                <Input placeholder="請輸入微信ID" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="linkedinUrl"
                label="LinkedIn"
              >
                <Input placeholder="請輸入LinkedIn網址" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="address"
            label="地址"
          >
            <Input placeholder="請輸入地址" />
          </Form.Item>

          <Form.Item
            name="notes"
            label="備註"
          >
            <TextArea rows={3} placeholder="請輸入備註" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="isActive"
                label="狀態"
                initialValue={true}
              >
                <Select>
                  <Option value={true}>啟用</Option>
                  <Option value={false}>停用</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="isClient"
                label="是否為客戶"
                initialValue={false}
              >
                <Select>
                  <Option value={true}>是</Option>
                  <Option value={false}>否</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="isIntermediary"
                label="是否為中介"
                initialValue={false}
              >
                <Select>
                  <Option value={true}>是</Option>
                  <Option value={false}>否</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="tags"
            label="標籤"
          >
            <Select mode="tags" placeholder="請輸入標籤">
              <Option value="重要">重要</Option>
              <Option value="VIP">VIP</Option>
              <Option value="潛在客戶">潛在客戶</Option>
              <Option value="合作夥伴">合作夥伴</Option>
            </Select>
          </Form.Item>

          <Form.Item style={{ textAlign: 'right', marginBottom: 0 }}>
            <Space>
              <Button onClick={handleCancel}>
                取消
              </Button>
              <Button type="primary" htmlType="submit">
                {editingCard ? '更新' : '創建'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 聯絡歷史模態框 */}
      {selectedCard && (
        <ContactHistoryModal
          visible={contactHistoryVisible}
          businessCardId={selectedCard.id}
          businessCardName={selectedCard.name}
          onCancel={() => {
            setContactHistoryVisible(false);
            setSelectedCard(null);
          }}
        />
      )}

      {/* 側欄導覽組件 */}
      <SidebarNavigation
        modules={navigationModules}
        categories={navigationCategories}
        defaultExpandedCategories={['system']}
      />
    </div>
  );
};

export default BusinessCardManagement; 