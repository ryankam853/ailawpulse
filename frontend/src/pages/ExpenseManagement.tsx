import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  InputNumber,
  message,
  Space,
  Card,
  Row,
  Col,
  Statistic,
  Tag,
  Popconfirm,
  Divider,
  Alert,
  Tooltip,
  Typography,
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
  SearchOutlined,
  DollarOutlined,
  RiseOutlined,
  FallOutlined,
  CalendarOutlined,
  EyeOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  ClockCircleOutlined,
  DownloadOutlined,
  UploadOutlined
} from '@ant-design/icons';
import styled from 'styled-components';
import dayjs, { Dayjs } from 'dayjs';
import api from '../services/api';
import { usePaginationWithURL } from '../hooks/usePaginationWithURL';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';

const { Option } = Select;
const { RangePicker } = DatePicker;
const { Search } = Input;
const { Text } = Typography;

// 費用類型選項
const expenseTypeOptions = [
  { value: 'INCOME', label: '收入', color: 'green' },
  { value: 'EXPENSE', label: '支出', color: 'red' }
];

interface FinancialRecord {
  id: string;
  type: 'INCOME' | 'EXPENSE';
  amount: number;
  description: string;
  date: string;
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
}

interface ExpenseStats {
  totalAmount: number;
  byType: Array<{
    type: string;
    amount: number;
  }>;
}

const StyledContainer = styled.div`
  padding: 24px;
  background: #f5f5f5;
  min-height: 100vh;
`;

const StyledCard = styled(Card)`
  margin-bottom: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const SearchContainer = styled.div`
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
  align-items: center;
  flex-wrap: wrap;
`;

const StyledButton = styled(Button)`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  color: white;
  
  &:hover {
    background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
    color: white;
  }
`;

const ExpenseManagement: React.FC = () => {
  const [expenses, setExpenses] = useState<FinancialRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingExpense, setEditingExpense] = useState<FinancialRecord | null>(null);
  const [form] = Form.useForm();
  const [stats, setStats] = useState<ExpenseStats | null>(null);
  const [searchText, setSearchText] = useState('');
  const [filterType, setFilterType] = useState<string>('');
  const [dateRange, setDateRange] = useState<[Dayjs, Dayjs] | null>(null);

  // 使用分頁 Hook
  const {
    pagination,
    handlePageChange,
    resetToFirstPage,
    setTotal,
    updateURLParams
  } = usePaginationWithURL();

  // 獲取費用記錄列表
  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const params: any = {
        page: pagination.current,
        limit: pagination.pageSize
      };

      if (searchText) params.search = searchText;
      if (filterType) params.type = filterType;
      if (dateRange) {
        params.startDate = dateRange[0].format('YYYY-MM-DD');
        params.endDate = dateRange[1].format('YYYY-MM-DD');
      }

      const response = await api.getExpenses(params);
      setExpenses(response.expenses || []);
      setTotal(response.total || 0);

      // 計算統計數據
      calculateStats(response.expenses || []);
    } catch (error) {
      console.error('獲取費用記錄失敗：', error);
      message.error('獲取費用記錄失敗');
      setExpenses([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  // 計算統計數據
  const calculateStats = (expenseList: FinancialRecord[]) => {
    const totalIncome = expenseList
      .filter(expense => expense.type === 'INCOME')
      .reduce((sum, expense) => sum + expense.amount, 0);

    const totalExpense = expenseList
      .filter(expense => expense.type === 'EXPENSE')
      .reduce((sum, expense) => sum + expense.amount, 0);

    setStats({
      totalAmount: totalIncome + totalExpense,
      byType: [
        { type: 'INCOME', amount: totalIncome },
        { type: 'EXPENSE', amount: totalExpense }
      ]
    });
  };

  // 初始化時從 URL 讀取狀態
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const urlSearch = urlParams.get('search') || '';
    const urlType = urlParams.get('type') || '';
    const urlStartDate = urlParams.get('startDate');
    const urlEndDate = urlParams.get('endDate');
    
    if (urlSearch !== searchText) {
      setSearchText(urlSearch);
    }
    if (urlType !== filterType) {
      setFilterType(urlType);
    }
    if (urlStartDate || urlEndDate) {
      setDateRange([
        urlStartDate ? dayjs(urlStartDate) : null,
        urlEndDate ? dayjs(urlEndDate) : null
      ] as [Dayjs, Dayjs] | null);
    }
  }, []);

  useEffect(() => {
    fetchExpenses();
  }, [pagination.current, pagination.pageSize, searchText, filterType, dateRange]);

  // 搜索處理
  const handleSearch = (value: string) => {
    setSearchText(value);
    resetToFirstPage();
    updateURLParams({ search: value });
  };

  // 按鈕搜索處理
  const handleSearchClick = () => {
    resetToFirstPage();
    updateURLParams({ 
      search: searchText,
      type: filterType,
      startDate: dateRange?.[0]?.format('YYYY-MM-DD') || null,
      endDate: dateRange?.[1]?.format('YYYY-MM-DD') || null
    });
  };

  // 重置搜索
  const handleReset = () => {
    setSearchText('');
    setFilterType('');
    setDateRange(null);
    resetToFirstPage();
    updateURLParams({
      search: null,
      type: null,
      startDate: null,
      endDate: null
    });
  };

  // 打開新增/編輯模態框
  const openModal = (expense?: FinancialRecord) => {
    setEditingExpense(expense || null);
    setModalVisible(true);
    if (expense) {
      form.setFieldsValue({
        ...expense,
        date: dayjs(expense.date)
      });
    } else {
      form.resetFields();
    }
  };

  // 關閉模態框
  const closeModal = () => {
    setModalVisible(false);
    setEditingExpense(null);
    form.resetFields();
  };

  // 提交表單
  const handleSubmit = async (values: any) => {
    try {
      const data = {
        ...values,
        amount: Number(values.amount),
        date: values.date.toISOString()
      };

      if (editingExpense) {
        await api.updateExpense(editingExpense.id, data);
        message.success('費用記錄更新成功');
      } else {
        await api.createExpense(data);
        message.success('費用記錄創建成功');
      }

      closeModal();
      fetchExpenses();
    } catch (error) {
      console.error('提交失敗：', error);
      message.error('操作失敗');
    }
  };

  // 刪除費用記錄
  const handleDelete = async (id: string) => {
    try {
      await api.deleteExpense(id);
      message.success('費用記錄刪除成功');
      fetchExpenses();
    } catch (error) {
      console.error('刪除失敗：', error);
      message.error('刪除失敗');
    }
  };

  // 處理日期範圍變更
  const handleDateRangeChange = (dates: any) => {
    setDateRange(dates);
    resetToFirstPage();
    updateURLParams({
      startDate: dates?.[0]?.format('YYYY-MM-DD') || null,
      endDate: dates?.[1]?.format('YYYY-MM-DD') || null
    });
  };

  // 表格列定義
  const columns = [
    {
      title: '類型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (type: string) => {
        const option = expenseTypeOptions.find(opt => opt.value === type);
        return (
          <Tag color={option?.color || 'default'}>
            {option?.label || type}
          </Tag>
        );
      }
    },
    {
      title: '金額',
      dataIndex: 'amount',
      key: 'amount',
      width: 120,
      render: (amount: number, record: any) => (
        <span style={{ 
          color: record.type === 'INCOME' ? '#52c41a' : '#ff4d4f',
          fontWeight: 'bold'
        }}>
          {record.type === 'INCOME' ? '+' : '-'}${amount.toLocaleString()}
        </span>
      )
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true
    },
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      width: 120,
      render: (date: string) => dayjs(date).format('YYYY-MM-DD')
    },
    {
      title: '創建者',
      key: 'createdBy',
      width: 100,
      render: (_: any, record: FinancialRecord) => (
        <span>{record.createdBy?.name || '系統'}</span>
      )
    },
    {
      title: '創建時間',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm')
    },
    {
      title: '操作',
      key: 'actions',
      width: 120,
      render: (_: any, record: FinancialRecord) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => openModal(record)}
          />
          <Popconfirm
            title="確定要刪除這筆記錄嗎？"
            onConfirm={() => handleDelete(record.id)}
            okText="確定"
            cancelText="取消"
          >
            <Button
              type="link"
              icon={<DeleteOutlined />}
              danger
            />
          </Popconfirm>
        </Space>
      )
    }
  ];

  // 計算統計數據
  const incomeTotal = stats?.byType.find(item => item.type === 'INCOME')?.amount || 0;
  const expenseTotal = stats?.byType.find(item => item.type === 'EXPENSE')?.amount || 0;
  const netAmount = incomeTotal - expenseTotal;

  return (
    <div style={{ padding: '24px' }}>
      <Alert
        message="💡 新版財務管理已上線！"
        description={
          <div>
            新版本提供更強大的功能：收入支出分頁顯示、案件客戶關聯、佣金自動計算等。
            <Button 
              type="link" 
              href="/financial" 
              style={{ padding: '0 8px', fontWeight: 'bold' }}
            >
              立即體驗新版本 →
            </Button>
          </div>
        }
        type="info"
        showIcon
        closable
        style={{ marginBottom: 24 }}
      />
      
      <h1>費用管理（舊版）</h1>
      <StyledContainer>
        <h1 style={{ marginBottom: 24, color: '#1f2937', fontSize: 28, fontWeight: 'bold' }}>
          💰 費用/財務管理
        </h1>

        {/* 統計卡片 */}
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="總收入"
                value={incomeTotal}
                precision={2}
                valueStyle={{ color: '#3f8600' }}
                prefix={<RiseOutlined />}
                suffix="元"
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="總支出"
                value={expenseTotal}
                precision={2}
                valueStyle={{ color: '#cf1322' }}
                prefix={<FallOutlined />}
                suffix="元"
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="淨額"
                value={netAmount}
                precision={2}
                valueStyle={{ color: netAmount >= 0 ? '#3f8600' : '#cf1322' }}
                prefix={<DollarOutlined />}
                suffix="元"
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="記錄總數"
                value={pagination.total}
                prefix={<CalendarOutlined />}
              />
            </Card>
          </Col>
        </Row>

        {/* 搜索和過濾 */}
        <StyledCard>
          <SearchContainer>
            <Search
              placeholder="搜索描述..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onSearch={handleSearch}
              style={{ width: 200 }}
              enterButton={<SearchOutlined />}
            />
            <Select
              placeholder="選擇類型"
              value={filterType}
              onChange={(value) => {
                setFilterType(value || '');
                resetToFirstPage();
                updateURLParams({ type: value || null });
              }}
              style={{ width: 120 }}
              allowClear
            >
              {expenseTypeOptions.map(option => (
                <Option key={option.value} value={option.value}>
                  {option.label}
                </Option>
              ))}
            </Select>
            <RangePicker
              value={dateRange}
              onChange={handleDateRangeChange}
              format="YYYY-MM-DD"
              placeholder={['開始日期', '結束日期']}
            />
            <Button onClick={handleSearchClick} type="primary">
              搜索
            </Button>
            <Button onClick={handleReset}>
              重置
            </Button>
            <Divider type="vertical" />
            <StyledButton
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => openModal()}
            >
              新增記錄
            </StyledButton>
          </SearchContainer>
        </StyledCard>

        {/* 費用記錄表格 */}
        <StyledCard>
          <Table
            columns={columns}
            dataSource={expenses}
            rowKey="id"
            loading={loading}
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
          />
        </StyledCard>

        {/* 新增/編輯模態框 */}
        <Modal
          title={editingExpense ? '編輯費用記錄' : '新增費用記錄'}
          open={modalVisible}
          onCancel={closeModal}
          footer={null}
          width={600}
        >
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
          >
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="type"
                  label="類型"
                  rules={[{ required: true, message: '請選擇類型' }]}
                >
                  <Select placeholder="請選擇類型">
                    {expenseTypeOptions.map(option => (
                      <Option key={option.value} value={option.value}>
                        {option.label}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="amount"
                  label="金額"
                  rules={[
                    { required: true, message: '請輸入金額' },
                    { type: 'number', min: 0.01, message: '金額必須大於0' }
                  ]}
                >
                  <InputNumber
                    placeholder="請輸入金額"
                    style={{ width: '100%' }}
                    precision={2}
                    min={0.01}
                  />
                </Form.Item>
              </Col>
            </Row>
            
            <Form.Item
              name="description"
              label="描述"
              rules={[{ required: true, message: '請輸入描述' }]}
            >
              <Input.TextArea
                placeholder="請輸入費用描述"
                rows={3}
              />
            </Form.Item>
            
            <Form.Item
              name="date"
              label="日期"
              rules={[{ required: true, message: '請選擇日期' }]}
            >
              <DatePicker
                style={{ width: '100%' }}
                format="YYYY-MM-DD"
              />
            </Form.Item>
            
            <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
              <Space>
                <Button onClick={closeModal}>
                  取消
                </Button>
                <StyledButton type="primary" htmlType="submit">
                  {editingExpense ? '更新' : '創建'}
                </StyledButton>
              </Space>
            </Form.Item>
          </Form>
        </Modal>
      </StyledContainer>

      {/* 側欄導覽組件 */}
      <SidebarNavigation
        modules={navigationModules}
        categories={navigationCategories}
        defaultExpandedCategories={['financial']}
      />
    </div>
  );
};

export default ExpenseManagement; 