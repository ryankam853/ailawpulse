import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Switch,
  message,
  Space,
  Card,
  Tag,
  Popconfirm,
  Typography,
  Row,
  Col,
  Tooltip,
  Statistic
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  TeamOutlined,
  PhoneOutlined,
  MailOutlined,
  BankOutlined,
  PercentageOutlined,
  SearchOutlined,
  UserOutlined,
  EyeOutlined,
  DollarOutlined,
  FileTextOutlined,
  CalendarOutlined
} from '@ant-design/icons';
import styled from 'styled-components';
import api from '../services/api';
import { usePaginationWithURL } from '../hooks/usePaginationWithURL';
import dayjs from 'dayjs';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';

const { Search } = Input;
const { Title, Text } = Typography;
const { TextArea } = Input;

// 中介人類型
interface Intermediary {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  bankAccount?: string;
  bankName?: string;
  commissionRate: number;
  isActive: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    name: string;
    username: string;
  };
  updatedBy?: {
    id: string;
    name: string;
    username: string;
  };
  _count?: {
    financialRecords: number;
  };
}

// 樣式組件
const StyledCard = styled(Card)`
  margin-bottom: 24px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  
  .ant-card-head {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 12px 12px 0 0;
    
    .ant-card-head-title {
      color: white;
      font-weight: 600;
    }
  }
`;

const SearchContainer = styled.div`
  margin-bottom: 24px;
  padding: 20px;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  border-radius: 12px;
`;

const IntermediaryManagement: React.FC = () => {
  const [intermediaries, setIntermediaries] = useState<Intermediary[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingIntermediary, setEditingIntermediary] = useState<Intermediary | null>(null);
  const [form] = Form.useForm();
  
  // 詳情模態框狀態
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [intermediaryDetails, setIntermediaryDetails] = useState<any>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  
  // 搜索和過濾狀態
  const [searchText, setSearchText] = useState('');
  const [activeFilter, setActiveFilter] = useState<boolean | undefined>(undefined);

  // 使用分頁 Hook
  const {
    pagination,
    handlePageChange,
    resetToFirstPage,
    setTotal,
    updateURLParams
  } = usePaginationWithURL();

  // 載入數據
  useEffect(() => {
    loadIntermediaries();
  }, [searchText, activeFilter, pagination.current, pagination.pageSize]);

  const loadIntermediaries = async () => {
    try {
      setLoading(true);
      const params: any = {
        page: pagination.current,
        limit: pagination.pageSize
      };

      if (searchText) params.search = searchText;
      if (activeFilter !== undefined) params.isActive = activeFilter;

      const response = await api.getIntermediaries(params);
      setIntermediaries(response.intermediaries || []);
      setTotal(response.total || 0);
    } catch (error) {
      console.error('載入中介人列表失敗:', error);
      message.error('載入中介人列表失敗');
      setIntermediaries([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      const intermediaryData = {
        ...values,
        commissionRate: values.commissionRate / 100 // 轉換百分比為小數
      };

      if (editingIntermediary) {
        await api.updateIntermediary(editingIntermediary.id, intermediaryData);
        message.success('中介人更新成功');
      } else {
        await api.createIntermediary(intermediaryData);
        message.success('中介人創建成功');
      }

      setModalVisible(false);
      setEditingIntermediary(null);
      form.resetFields();
      loadIntermediaries();
    } catch (error) {
      console.error('保存中介人失敗:', error);
      message.error('保存中介人失敗');
    }
  };

  const handleEdit = (intermediary: Intermediary) => {
    setEditingIntermediary(intermediary);
    form.setFieldsValue({
      ...intermediary,
      commissionRate: intermediary.commissionRate * 100 // 轉換小數為百分比顯示
    });
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteIntermediary(id);
      message.success('中介人刪除成功');
      loadIntermediaries();
    } catch (error) {
      console.error('刪除中介人失敗:', error);
      message.error('刪除中介人失敗');
    }
  };

  const handleAdd = () => {
    setEditingIntermediary(null);
    form.resetFields();
    form.setFieldsValue({ isActive: true, commissionRate: 10 }); // 默認10%佣金
    setModalVisible(true);
  };

  // 查看詳情
  const handleViewDetails = async (intermediaryId: string) => {
    try {
      setDetailsLoading(true);
      setDetailModalVisible(true);
      const response = await api.getIntermediaryDetails(intermediaryId);
      setIntermediaryDetails(response);
    } catch (error) {
      console.error('獲取中介人詳情失敗:', error);
      message.error('獲取中介人詳情失敗');
    } finally {
      setDetailsLoading(false);
    }
  };

  const columns = [
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      width: 120,
      render: (name: string, record: Intermediary) => (
        <Space>
          <TeamOutlined />
          <Text strong>{name}</Text>
          {!record.isActive && <Tag color="red">停用</Tag>}
        </Space>
      )
    },
    {
      title: '聯絡方式',
      key: 'contact',
      width: 200,
      render: (record: Intermediary) => (
        <Space direction="vertical" size="small">
          {record.phone && (
            <Text>
              <PhoneOutlined /> {record.phone}
            </Text>
          )}
          {record.email && (
            <Text>
              <MailOutlined /> {record.email}
            </Text>
          )}
        </Space>
      )
    },
    {
      title: '銀行資訊',
      key: 'bank',
      width: 200,
      render: (record: Intermediary) => (
        <Space direction="vertical" size="small">
          {record.bankName && (
            <Text>
              <BankOutlined /> {record.bankName}
            </Text>
          )}
          {record.bankAccount && (
            <Text type="secondary">{record.bankAccount}</Text>
          )}
        </Space>
      )
    },
    {
      title: '佣金比例',
      dataIndex: 'commissionRate',
      key: 'commissionRate',
      width: 120,
      render: (rate: number) => (
        <Tag color="orange" icon={<PercentageOutlined />}>
          {(rate * 100).toFixed(1)}%
        </Tag>
      ),
      sorter: (a: Intermediary, b: Intermediary) => a.commissionRate - b.commissionRate
    },
    {
      title: '狀態',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 80,
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'green' : 'red'}>
          {isActive ? '啟用' : '停用'}
        </Tag>
      ),
      filters: [
        { text: '啟用', value: true },
        { text: '停用', value: false }
      ],
      onFilter: (value: any, record: Intermediary) => record.isActive === value
    },
    {
      title: '備註',
      dataIndex: 'notes',
      key: 'notes',
      ellipsis: true,
      render: (notes: string) => notes ? (
        <Tooltip title={notes}>
          <Text ellipsis style={{ maxWidth: 200 }}>{notes}</Text>
        </Tooltip>
      ) : '-'
    },
    {
      title: '關聯記錄',
      key: 'count',
      width: 100,
      render: (_: any, record: Intermediary) => (
        <span>財務: {record._count?.financialRecords || 0}</span>
      ),
    },
    {
      title: '創建者',
      key: 'createdBy',
      width: 100,
      render: (_: any, record: Intermediary) => (
        <span>{record.createdBy?.name || '系統'}</span>
      ),
    },
    {
      title: '創建時間',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 140,
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '操作',
      key: 'actions',
      width: 120,
      render: (record: Intermediary) => (
        <Space>
          <Tooltip title="查看詳情">
            <Button
              type="link"
              icon={<EyeOutlined />}
              onClick={() => handleViewDetails(record.id)}
            />
          </Tooltip>
          <Tooltip title="編輯">
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Popconfirm
            title="確定要刪除這個中介人嗎？"
            description="刪除後將無法恢復，且會影響相關的財務記錄。"
            onConfirm={() => handleDelete(record.id)}
            okText="確定"
            cancelText="取消"
          >
            <Tooltip title="刪除">
              <Button
                type="link"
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
        <TeamOutlined /> 中介人管理
      </Title>

      {/* 搜索和過濾 */}
      <SearchContainer>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={8}>
            <Search
              placeholder="搜索中介人姓名、電話或郵箱..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onSearch={loadIntermediaries}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Button.Group>
              <Button 
                type={activeFilter === undefined ? 'primary' : 'default'}
                onClick={() => setActiveFilter(undefined)}
              >
                全部
              </Button>
              <Button 
                type={activeFilter === true ? 'primary' : 'default'}
                onClick={() => setActiveFilter(true)}
              >
                啟用
              </Button>
              <Button 
                type={activeFilter === false ? 'primary' : 'default'}
                onClick={() => setActiveFilter(false)}
              >
                停用
              </Button>
            </Button.Group>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAdd}
              style={{ float: 'right' }}
            >
              新增中介人
            </Button>
          </Col>
        </Row>
      </SearchContainer>

      {/* 主要內容 */}
      <StyledCard
        title={
          <Space>
            <span>中介人列表</span>
            <Text type="secondary">({pagination.total} 個中介人)</Text>
          </Space>
        }
      >
        <Table
          columns={columns}
          dataSource={intermediaries}
          loading={loading}
          rowKey="id"
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `第 ${range[0]}-${range[1]} 項，共 ${total} 項`,
            onChange: handlePageChange,
            onShowSizeChange: handlePageChange,
            pageSizeOptions: ['10', '20', '50', '100'],
          }}
          scroll={{ x: 1000 }}
        />
      </StyledCard>

      {/* 新增/編輯模態框 */}
      <Modal
        title={editingIntermediary ? '編輯中介人' : '新增中介人'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingIntermediary(null);
          form.resetFields();
        }}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ isActive: true, commissionRate: 10 }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="姓名"
                name="name"
                rules={[{ required: true, message: '請輸入中介人姓名' }]}
              >
                <Input placeholder="請輸入中介人姓名" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="佣金比例 (%)"
                name="commissionRate"
                rules={[
                  { required: true, message: '請輸入佣金比例' },
                  { type: 'number', min: 0, max: 100, message: '佣金比例必須在 0-100% 之間' }
                ]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="請輸入佣金比例"
                  min={0}
                  max={100}
                  step={0.1}
                  addonAfter="%"
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="電話"
                name="phone"
                rules={[
                  { pattern: /^[0-9\-+() \s]+$/, message: '請輸入有效的電話號碼' }
                ]}
              >
                <Input placeholder="請輸入電話號碼" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="郵箱"
                name="email"
                rules={[
                  { type: 'email', message: '請輸入有效的郵箱地址' }
                ]}
              >
                <Input placeholder="請輸入郵箱地址" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="銀行名稱"
                name="bankName"
              >
                <Input placeholder="請輸入銀行名稱" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="銀行帳號"
                name="bankAccount"
              >
                <Input placeholder="請輸入銀行帳號" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="備註"
            name="notes"
          >
            <TextArea 
              rows={3} 
              placeholder="請輸入備註信息（可選）" 
              showCount
              maxLength={500}
            />
          </Form.Item>

          <Form.Item
            label="狀態"
            name="isActive"
            valuePropName="checked"
          >
            <Switch 
              checkedChildren="啟用" 
              unCheckedChildren="停用" 
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingIntermediary ? '更新' : '創建'}
              </Button>
              <Button onClick={() => {
                setModalVisible(false);
                setEditingIntermediary(null);
                form.resetFields();
              }}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 詳情查看模態框 */}
      <Modal
        title={
          <Space>
            <TeamOutlined />
            {intermediaryDetails?.name || '中介人詳情'}
          </Space>
        }
        open={detailModalVisible}
        onCancel={() => {
          setDetailModalVisible(false);
          setIntermediaryDetails(null);
        }}
        footer={[
          <Button key="close" onClick={() => {
            setDetailModalVisible(false);
            setIntermediaryDetails(null);
          }}>
            關閉
          </Button>
        ]}
        width={1000}
      >
        {detailsLoading ? (
          <div style={{ textAlign: 'center', padding: '50px' }}>
            載入中...
          </div>
        ) : intermediaryDetails ? (
          <div>
            {/* 基本資訊 */}
            <Card title="基本資訊" size="small" style={{ marginBottom: 16 }}>
              <Row gutter={[16, 16]}>
                <Col span={8}>
                  <Statistic 
                    title="姓名" 
                    value={intermediaryDetails.name}
                    prefix={<UserOutlined />}
                  />
                </Col>
                <Col span={8}>
                  <Statistic 
                    title="佣金比例" 
                    value={(intermediaryDetails.commissionRate * 100).toFixed(1)}
                    suffix="%"
                    prefix={<PercentageOutlined />}
                  />
                </Col>
                <Col span={8}>
                  <Statistic 
                    title="狀態" 
                    value={intermediaryDetails.isActive ? '啟用' : '停用'}
                    valueStyle={{ color: intermediaryDetails.isActive ? '#3f8600' : '#cf1322' }}
                  />
                </Col>
                {intermediaryDetails.phone && (
                  <Col span={8}>
                    <Statistic 
                      title="電話" 
                      value={intermediaryDetails.phone}
                      prefix={<PhoneOutlined />}
                    />
                  </Col>
                )}
                {intermediaryDetails.email && (
                  <Col span={8}>
                    <Statistic 
                      title="郵箱" 
                      value={intermediaryDetails.email}
                      prefix={<MailOutlined />}
                    />
                  </Col>
                )}
                {intermediaryDetails.bankName && (
                  <Col span={8}>
                    <Statistic 
                      title="銀行" 
                      value={intermediaryDetails.bankName}
                      prefix={<BankOutlined />}
                    />
                  </Col>
                )}
              </Row>
            </Card>

            {/* 統計資訊 */}
            <Card title="業績統計" size="small" style={{ marginBottom: 16 }}>
              <Row gutter={[16, 16]}>
                <Col span={6}>
                  <Statistic 
                    title="總律師費收入" 
                    value={intermediaryDetails.stats?.totalIncome || 0}
                    precision={0}
                    prefix={<DollarOutlined style={{ color: '#52c41a' }} />}
                    suffix="元"
                    valueStyle={{ color: '#52c41a' }}
                  />
                </Col>
                <Col span={6}>
                  <Statistic 
                    title="總佣金" 
                    value={intermediaryDetails.stats?.totalCommission || 0}
                    precision={0}
                    prefix={<DollarOutlined style={{ color: '#1890ff' }} />}
                    suffix="元"
                    valueStyle={{ color: '#1890ff' }}
                  />
                </Col>
                <Col span={6}>
                  <Statistic 
                    title="關聯案件數" 
                    value={intermediaryDetails.stats?.caseCount || 0}
                    prefix={<FileTextOutlined style={{ color: '#722ed1' }} />}
                    valueStyle={{ color: '#722ed1' }}
                  />
                </Col>
                <Col span={6}>
                  <Statistic 
                    title="關聯客戶數" 
                    value={intermediaryDetails.stats?.clientCount || 0}
                    prefix={<TeamOutlined style={{ color: '#fa8c16' }} />}
                    valueStyle={{ color: '#fa8c16' }}
                  />
                </Col>
              </Row>
            </Card>

            {/* 關聯案件 */}
            {intermediaryDetails.relatedCases && intermediaryDetails.relatedCases.length > 0 && (
              <Card title="關聯案件" size="small" style={{ marginBottom: 16 }}>
                <Table
                  dataSource={intermediaryDetails.relatedCases}
                  pagination={false}
                  size="small"
                  rowKey="id"
                  columns={[
                    {
                      title: '案件編號',
                      dataIndex: 'fileNumber',
                      key: 'fileNumber',
                      width: 120
                    },
                    {
                      title: '案件名稱',
                      dataIndex: 'name',
                      key: 'name',
                      ellipsis: true
                    },
                    {
                      title: '狀態',
                      dataIndex: 'status',
                      key: 'status',
                      width: 100,
                      render: (status: string) => (
                        <Tag color={status === 'ACTIVE' ? 'green' : 'default'}>
                          {status === 'ACTIVE' ? '進行中' : status}
                        </Tag>
                      )
                    },
                    {
                      title: '總金額',
                      dataIndex: 'totalAmount',
                      key: 'totalAmount',
                      width: 120,
                      render: (amount: number) => (
                        <Text style={{ color: '#52c41a', fontWeight: 'bold' }}>
                          ￥{amount.toLocaleString()}
                        </Text>
                      )
                    },
                    {
                      title: '記錄數',
                      dataIndex: 'recordCount',
                      key: 'recordCount',
                      width: 80
                    },
                    {
                      title: '最新記錄',
                      dataIndex: 'lastRecordDate',
                      key: 'lastRecordDate',
                      width: 100,
                      render: (date: string) => dayjs(date).format('YYYY-MM-DD')
                    }
                  ]}
                />
              </Card>
            )}

            {/* 關聯客戶 */}
            {intermediaryDetails.relatedClients && intermediaryDetails.relatedClients.length > 0 && (
              <Card title="關聯客戶" size="small">
                <Table
                  dataSource={intermediaryDetails.relatedClients}
                  pagination={false}
                  size="small"
                  rowKey="id"
                  columns={[
                    {
                      title: '客戶姓名',
                      dataIndex: 'name',
                      key: 'name',
                      ellipsis: true
                    },
                    {
                      title: '聯絡電話',
                      dataIndex: 'phone',
                      key: 'phone',
                      width: 120
                    },
                    {
                      title: '總金額',
                      dataIndex: 'totalAmount',
                      key: 'totalAmount',
                      width: 120,
                      render: (amount: number) => (
                        <Text style={{ color: '#52c41a', fontWeight: 'bold' }}>
                          ￥{amount.toLocaleString()}
                        </Text>
                      )
                    },
                    {
                      title: '記錄數',
                      dataIndex: 'recordCount',
                      key: 'recordCount',
                      width: 80
                    },
                    {
                      title: '最新記錄',
                      dataIndex: 'lastRecordDate',
                      key: 'lastRecordDate',
                      width: 100,
                      render: (date: string) => dayjs(date).format('YYYY-MM-DD')
                    }
                  ]}
                />
              </Card>
            )}

            {/* 如果沒有關聯資料 */}
            {(!intermediaryDetails.relatedCases || intermediaryDetails.relatedCases.length === 0) &&
             (!intermediaryDetails.relatedClients || intermediaryDetails.relatedClients.length === 0) && (
              <Card size="small">
                <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
                  <FileTextOutlined style={{ fontSize: '48px', marginBottom: '16px' }} />
                  <div>此中介人暫無關聯的案件或客戶記錄</div>
                </div>
              </Card>
            )}
          </div>
        ) : null}
      </Modal>

      {/* 側欄導覽組件 */}
      <SidebarNavigation
        modules={navigationModules}
        categories={navigationCategories}
        defaultExpandedCategories={['core']}
      />
    </div>
  );
};

export default IntermediaryManagement; 