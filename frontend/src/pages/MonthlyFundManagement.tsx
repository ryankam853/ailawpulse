import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Tag,
  Typography,
  Row,
  Col,
  Statistic,
  Modal,
  Form,
  DatePicker,
  Input,
  InputNumber,
  Select,
  message,
  Descriptions,
  Tabs,
  Tooltip,
  Divider,
  Badge
} from 'antd';
import {
  CalculatorOutlined,
  CheckCircleOutlined,
  DollarOutlined,
  FileTextOutlined,
  PlusOutlined,
  SearchOutlined,
  ReloadOutlined,
  ExclamationCircleOutlined,
  DeleteOutlined,
  EyeOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import api from '../services/api';
import { usePaginationWithURL } from '../hooks/usePaginationWithURL';
import {
  MonthlyFund,
  MonthlyFundStats, 
  OperationalFundExpense,
  FundExpenseCategory,
  MonthlyFundTrailResponse,
  MonthlyFundTrailItem 
} from '../types/index';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';

const { Title, Text } = Typography;
const { TabPane } = Tabs;
const { confirm } = Modal;

// 支出類別選項
const expenseCategoryOptions = [
  { value: 'EQUIPMENT', label: '設備採購' },
  { value: 'UTILITIES', label: '水電費' },
  { value: 'SALARIES', label: '薪金' },
  { value: 'OFFICE_SUPPLIES', label: '辦公用品' },
  { value: 'PROFESSIONAL_SERVICES', label: '專業服務費' },
  { value: 'MAINTENANCE', label: '維護費用' },
  { value: 'INSURANCE', label: '保險費' },
  { value: 'TRAVEL', label: '差旅費' },
  { value: 'TRAINING', label: '培訓費' },
  { value: 'MARKETING', label: '市場推廣' },
  { value: 'LEGAL_FEES', label: '法律費用' },
  { value: 'ACCOUNTING_FEES', label: '會計費用' },
  { value: 'RENT_DEPOSIT', label: '租金押金' },
  { value: 'OTHER', label: '其他' }
];

const MonthlyFundManagement: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);
  const [stats, setStats] = useState<MonthlyFundStats | null>(null);
  const [funds, setFunds] = useState<MonthlyFund[]>([]);
  const [expenses, setExpenses] = useState<OperationalFundExpense[]>([]);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [activeTab, setActiveTab] = useState<string>('funds');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Modal 狀態
  const [calculateModalVisible, setCalculateModalVisible] = useState(false);
  const [rentPaymentModalVisible, setRentPaymentModalVisible] = useState(false);
  const [expenseModalVisible, setExpenseModalVisible] = useState(false);
  const [trailModalVisible, setTrailModalVisible] = useState(false);
  const [selectedFund, setSelectedFund] = useState<MonthlyFund | null>(null);
  const [trailData, setTrailData] = useState<MonthlyFundTrailResponse | null>(null);
  const [trailLoading, setTrailLoading] = useState(false);
  const [selectedTrailYear, setSelectedTrailYear] = useState<string>('all');
  
  // 表單
  const [calculateForm] = Form.useForm();
  const [rentPaymentForm] = Form.useForm();
  const [expenseForm] = Form.useForm();
  
  // 分頁
  const {
    pagination,
    handlePageChange,
    resetToFirstPage,
    setTotal,
    updateURLParams
  } = usePaginationWithURL();

  // 獲取統計數據
  const fetchStats = async () => {
    try {
      setStatsLoading(true);
      const data = await api.getMonthlyFundStats(selectedYear);
      setStats(data);
    } catch (error) {
      console.error('獲取統計數據失敗:', error);
      message.error('獲取統計數據失敗');
    } finally {
      setStatsLoading(false);
    }
  };

  // 獲取每月基金列表
  const fetchFunds = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.current,
        limit: pagination.pageSize,
        year: selectedYear
      };
      const data = await api.getMonthlyFunds(params);
      setFunds(data.funds || []);
      setTotal(data.total || 0);
    } catch (error) {
      console.error('獲取基金列表失敗:', error);
      message.error('獲取基金列表失敗');
    } finally {
      setLoading(false);
    }
  };

  // 獲取支出列表
  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.current,
        limit: pagination.pageSize,
        search: searchQuery
      };
      const data = await api.getOperationalFundExpenses(params);
      setExpenses(data.expenses || []);
      setTotal(data.total || 0);
    } catch (error) {
      console.error('獲取支出列表失敗:', error);
      message.error('獲取支出列表失敗');
    } finally {
      setLoading(false);
    }
  };

  // 計算每月基金
  const handleCalculate = async (values: any) => {
    try {
      setLoading(true);
      await api.calculateMonthlyFund({
        year: values.date.year(),
        month: values.date.month() + 1
      });
      message.success('計算每月基金成功');
      setCalculateModalVisible(false);
      calculateForm.resetFields();
      fetchFunds();
      fetchStats();
    } catch (error) {
      console.error('計算基金失敗:', error);
      message.error('計算基金失敗');
    } finally {
      setLoading(false);
    }
  };

  // 標記租金已付
  const handleRentPayment = async (values: any) => {
    if (!selectedFund) return;
    
    try {
      setLoading(true);
      await api.markRentPaid(selectedFund.id, {
        rentPaidAmount: values.amount,
        rentNotes: values.notes
      });
      message.success('標記租金已付成功');
      setRentPaymentModalVisible(false);
      setSelectedFund(null);
      rentPaymentForm.resetFields();
      fetchFunds();
      fetchStats();
    } catch (error) {
      console.error('標記租金已付失敗:', error);
      message.error('標記租金已付失敗');
    } finally {
      setLoading(false);
    }
  };

  // 審核基金
  const handleApprove = (fund: MonthlyFund) => {
    confirm({
      title: '確認審核',
      icon: <ExclamationCircleOutlined />,
      content: `確定要審核 ${fund.year} 年 ${fund.month} 月的基金記錄嗎？`,
      onOk: async () => {
        try {
          setLoading(true);
          await api.approveMonthlyFund(fund.id);
          message.success('審核成功');
          fetchFunds();
          fetchStats();
        } catch (error) {
          console.error('審核失敗:', error);
          message.error('審核失敗');
        } finally {
          setLoading(false);
        }
      }
    });
  };

  // 創建支出記錄
  const handleCreateExpense = async (values: any) => {
    try {
      setLoading(true);
      await api.createOperationalFundExpense({
        monthlyFundId: values.monthlyFundId,
        amount: values.amount,
        description: values.description,
        category: values.category,
        expenseDate: values.expenseDate.format('YYYY-MM-DD'),
        vendor: values.vendor,
        receiptNumber: values.receiptNumber,
        notes: values.notes
      });
      message.success('創建支出記錄成功');
      setExpenseModalVisible(false);
      expenseForm.resetFields();
      fetchExpenses();
      fetchStats();
    } catch (error) {
      console.error('創建支出記錄失敗:', error);
      message.error('創建支出記錄失敗');
    } finally {
      setLoading(false);
    }
  };

  // 搜索處理
  const handleSearch = (value: string) => {
    setSearchQuery(value);
    resetToFirstPage();
  };

  // 支出審核處理
  const handleApproveExpense = (expense: OperationalFundExpense) => {
    confirm({
      title: '確認審核支出',
      icon: <ExclamationCircleOutlined />,
      content: `確定要審核「${expense.description}」的支出記錄嗎？金額：¥${expense.amount.toLocaleString()}`,
      onOk: async () => {
        try {
          setLoading(true);
          await api.approveOperationalFundExpense(expense.id);
          message.success('審核支出成功');
          fetchExpenses();
          fetchStats();
        } catch (error) {
          console.error('審核支出失敗:', error);
          message.error('審核支出失敗');
        } finally {
          setLoading(false);
        }
      }
    });
  };

  // 刪除支出記錄
  const handleDeleteExpense = (expense: OperationalFundExpense) => {
    if (expense.isApproved) {
      // 已審核的支出需要密碼確認
      let password = '';
      
      Modal.confirm({
        title: '刪除已審核的支出',
        icon: <ExclamationCircleOutlined />,
        content: (
          <div>
            <p>您要刪除已審核的支出「{expense.description}」，金額：¥{expense.amount.toLocaleString()}</p>
            <p style={{ color: '#ff4d4f', marginBottom: 8 }}>此操作將恢復累積餘額並不可恢復，請輸入您的登入密碼確認：</p>
            <Input.Password
              placeholder="請輸入登入密碼"
              onChange={(e) => { password = e.target.value; }}
              style={{ marginTop: 8 }}
            />
          </div>
        ),
        okText: '確定刪除',
        okType: 'danger',
        cancelText: '取消',
        onOk: async () => {
          if (!password.trim()) {
            message.error('請輸入密碼');
            throw new Error('密碼不能為空');
          }
          
          try {
            setLoading(true);
            await api.deleteOperationalFundExpense(expense.id, password);
            message.success('刪除已審核支出成功');
            fetchExpenses();
            fetchStats();
          } catch (error: any) {
            console.error('刪除支出失敗:', error);
            if (error.response?.data?.message === '密碼錯誤') {
              message.error('密碼錯誤，請重試');
            } else {
              message.error('刪除支出失敗');
            }
            throw error;
          } finally {
            setLoading(false);
          }
        }
      });
    } else {
      // 未審核的支出直接刪除
      confirm({
        title: '確認刪除支出',
        icon: <ExclamationCircleOutlined />,
        content: `確定要刪除「${expense.description}」的支出記錄嗎？此操作不可恢復。`,
        okText: '確定刪除',
        okType: 'danger',
        cancelText: '取消',
        onOk: async () => {
          try {
            setLoading(true);
            await api.deleteOperationalFundExpense(expense.id);
            message.success('刪除支出成功');
            fetchExpenses();
            fetchStats();
          } catch (error) {
            console.error('刪除支出失敗:', error);
            message.error('刪除支出失敗');
          } finally {
            setLoading(false);
          }
        }
      });
    }
  };

  // 刪除每月基金記錄
  const handleDeleteFund = async (fund: MonthlyFund) => {
    Modal.confirm({
      title: '確認刪除',
      content: `確定要刪除 ${fund.year}年${fund.month}月 的基金記錄嗎？`,
      onOk: async () => {
        try {
          setLoading(true);
          await api.deleteMonthlyFund(fund.id);
          message.success('刪除成功');
          fetchFunds();
          fetchStats();
        } catch (error: any) {
          console.error('刪除失敗:', error);
          message.error(error.response?.data?.message || '刪除失敗');
        } finally {
          setLoading(false);
        }
      }
    });
  };

  // 查看基金軌跡
  const handleViewTrail = async () => {
    try {
      setTrailLoading(true);
      setTrailModalVisible(true);
      
      // 使用當前年份和最新月份
      const currentDate = new Date();
      const currentYear = currentDate.getFullYear();
      const currentMonth = currentDate.getMonth() + 1;
      
      const data = await api.getMonthlyFundTrail(currentYear, currentMonth);
      setTrailData(data);
    } catch (error: any) {
      console.error('獲取基金軌跡失敗:', error);
      message.error('獲取基金軌跡失敗');
      setTrailModalVisible(false);
    } finally {
      setTrailLoading(false);
    }
  };

  // 每月基金表格列
  const fundColumns = [
    {
      title: '年月',
      key: 'yearMonth',
      render: (record: MonthlyFund) => (
        <Text strong>{record.year} 年 {record.month} 月</Text>
      )
    },
    {
      title: '總收入',
      dataIndex: 'totalIncome',
      render: (value: number) => (
        <Text type="success">¥{value?.toLocaleString() || '0'}</Text>
      )
    },
    {
      title: '租金金額',
      dataIndex: 'rentAmount',
      render: (value: number) => (
        <Text>¥{value?.toLocaleString() || '0'}</Text>
      )
    },
    {
      title: '營運基金',
      dataIndex: 'operationalFundAmount',
      render: (value: number) => (
        <Text type="warning">¥{value?.toLocaleString() || '0'}</Text>
      )
    },
    {
      title: '累積餘額',
      dataIndex: 'accumulatedFundBalance',
      render: (value: number) => (
        <Text type="success">¥{value?.toLocaleString() || '0'}</Text>
      )
    },
    {
      title: '狀態',
      key: 'status',
      render: (record: MonthlyFund) => (
        <Space direction="vertical" size="small">
          <Tag color={record.isCalculated ? 'blue' : 'default'}>
            {record.isCalculated ? '已計算' : '未計算'}
          </Tag>
          <Tag color={record.isApproved ? 'green' : 'orange'}>
            {record.isApproved ? '已審核' : '待審核'}
          </Tag>
          <Tag color={record.rentPaid ? 'green' : 'red'}>
            {record.rentPaid ? '租金已付' : '租金未付'}
          </Tag>
        </Space>
      )
    },
    {
      title: '操作',
      key: 'actions',
      render: (record: MonthlyFund) => (
        <Space>
          {!record.rentPaid && (
            <Button
              size="small"
              type="primary"
              ghost
              onClick={() => {
                setSelectedFund(record);
                rentPaymentForm.setFieldsValue({
                  amount: record.rentAmount
                });
                setRentPaymentModalVisible(true);
              }}
            >
              付租金
            </Button>
          )}
          {record.isCalculated && !record.isApproved && (
            <Button
              size="small"
              type="primary"
              onClick={() => handleApprove(record)}
            >
              審核
            </Button>
          )}
          {/* 刪除按鈕 - 所有記錄都可以刪除，已審核需密碼 */}
          <Button
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDeleteFund(record)}
          >
            刪除{record.isApproved ? '(需密碼)' : ''}
          </Button>
        </Space>
      )
    }
  ];

  // 支出記錄表格列
  const expenseColumns = [
    {
      title: '月份',
      key: 'month',
      render: (record: OperationalFundExpense) => (
        record.monthlyFund ? 
        `${record.monthlyFund.year}年${record.monthlyFund.month}月` : 
        '-'
      )
    },
    {
      title: '金額',
      dataIndex: 'amount',
      render: (value: number) => (
        <Text type="danger">¥{value?.toLocaleString() || '0'}</Text>
      )
    },
    {
      title: '類別',
      dataIndex: 'category',
      render: (value: FundExpenseCategory) => {
        const option = expenseCategoryOptions.find(opt => opt.value === value);
        return <Tag color="blue">{option?.label || value}</Tag>;
      }
    },
    {
      title: '描述',
      dataIndex: 'description',
      ellipsis: { showTitle: false },
      render: (text: string) => (
        <Tooltip title={text}>
          {text}
        </Tooltip>
      )
    },
    {
      title: '供應商',
      dataIndex: 'vendor',
      ellipsis: true
    },
    {
      title: '支出日期',
      dataIndex: 'expenseDate',
      render: (value: string) => dayjs(value).format('YYYY-MM-DD')
    },
    {
      title: '狀態',
      dataIndex: 'isApproved',
      render: (value: boolean) => (
        <Tag color={value ? 'green' : 'orange'}>
          {value ? '已審核' : '待審核'}
        </Tag>
      )
    },
    {
      title: '操作',
      key: 'actions',
      render: (record: OperationalFundExpense) => (
        <Space>
          {!record.isApproved && (
            <Button
              size="small"
              type="primary"
              icon={<CheckCircleOutlined />}
              onClick={() => handleApproveExpense(record)}
            >
              審核
            </Button>
          )}
          {/* 刪除按鈕 - 所有記錄都可以刪除，已審核需密碼 */}
          <Button
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDeleteExpense(record)}
          >
            刪除{record.isApproved ? '(需密碼)' : ''}
          </Button>
        </Space>
      )
    }
  ];

  useEffect(() => {
    fetchStats();
    if (activeTab === 'funds') {
      fetchFunds();
    } else {
      fetchExpenses();
    }
  }, [selectedYear, pagination.current, pagination.pageSize, searchQuery, activeTab]);

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ marginBottom: '24px' }}>
        <Title level={2}>每月基金管理</Title>
        <Text type="secondary">
          管理每月租金和營運儲備基金，包括計算、審核、支出記錄等功能
        </Text>
      </div>

      {/* 年份選擇 */}
      <Row style={{ marginBottom: '24px' }}>
        <Col>
          <Space>
            <Text>選擇年份：</Text>
            <Select
              value={selectedYear}
              onChange={(value) => {
                setSelectedYear(value);
                resetToFirstPage();
              }}
              style={{ width: 120 }}
            >
              {Array.from({ length: 10 }, (_, i) => {
                const year = new Date().getFullYear() - 5 + i;
                return (
                  <Select.Option key={year} value={year}>
                    {year} 年
                  </Select.Option>
                );
              })}
            </Select>
            <Button 
              icon={<ReloadOutlined />} 
              onClick={fetchStats}
              loading={statsLoading}
            >
              重新整理
            </Button>
          </Space>
        </Col>
      </Row>

      {/* 統計卡片 */}
      {stats && (
        <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="年度總收入"
                value={stats.totalIncome}
                precision={2}
                prefix="¥"
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="年度租金總額"
                value={stats.totalRent}
                precision={2}
                prefix="¥"
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="營運基金總額"
                value={stats.totalOperationalFund}
                precision={2}
                prefix="¥"
                valueStyle={{ color: '#722ed1' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="當前累積餘額"
                value={stats.currentAccumulatedBalance}
                precision={2}
                prefix="¥"
                valueStyle={{ color: '#fa8c16' }}
              />
            </Card>
          </Col>
        </Row>
      )}

      {/* 主要內容 */}
      <Card>
        <Tabs 
          activeKey={activeTab} 
          onChange={(key) => {
            setActiveTab(key);
            resetToFirstPage();
          }}
          tabBarExtraContent={{
            right: (
              <Space>
                {activeTab === 'funds' && (
                  <>
                    <Button
                      type="primary"
                      icon={<CalculatorOutlined />}
                      onClick={() => setCalculateModalVisible(true)}
                    >
                      計算基金
                    </Button>
                    <Button
                      type="default"
                      icon={<EyeOutlined />}
                      onClick={handleViewTrail}
                    >
                      查看累積明細
                    </Button>
                  </>
                )}
                {activeTab === 'expenses' && (
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => setExpenseModalVisible(true)}
                  >
                    新增支出
                  </Button>
                )}
              </Space>
            )
          }}
        >
          <TabPane tab="每月資金管理" key="funds">
            <Table
              columns={fundColumns}
              dataSource={funds}
              rowKey="id"
              loading={loading}
              pagination={{
                current: pagination.current,
                pageSize: pagination.pageSize,
                total: pagination.total,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) => 
                  `第 ${range[0]}-${range[1]} 條，共 ${total} 條`,
                onChange: handlePageChange,
                onShowSizeChange: handlePageChange
              }}
            />
          </TabPane>
          <TabPane tab="支出管理" key="expenses">
            <div style={{ marginBottom: '16px' }}>
              <Input.Search
                placeholder="搜尋支出描述、供應商..."
                allowClear
                enterButton={<SearchOutlined />}
                onSearch={handleSearch}
                style={{ width: 300 }}
              />
            </div>
            <Table
              columns={expenseColumns}
              dataSource={expenses}
              rowKey="id"
              loading={loading}
              pagination={{
                current: pagination.current,
                pageSize: pagination.pageSize,
                total: pagination.total,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) => 
                  `第 ${range[0]}-${range[1]} 條，共 ${total} 條`,
                onChange: handlePageChange,
                onShowSizeChange: handlePageChange
              }}
            />
          </TabPane>
        </Tabs>
      </Card>

      {/* 計算基金 Modal */}
      <Modal
        title="計算每月基金"
        open={calculateModalVisible}
        onCancel={() => {
          setCalculateModalVisible(false);
          calculateForm.resetFields();
        }}
        onOk={() => calculateForm.submit()}
        confirmLoading={loading}
      >
        <Form
          form={calculateForm}
          layout="vertical"
          onFinish={handleCalculate}
        >
          <Form.Item
            name="date"
            label="選擇年月"
            rules={[{ required: true, message: '請選擇年月' }]}
          >
            <DatePicker 
              picker="month" 
              style={{ width: '100%' }}
              format="YYYY年MM月"
            />
          </Form.Item>
          <div style={{ padding: '16px', backgroundColor: '#f0f2f5', borderRadius: '6px' }}>
            <Text type="secondary">
              系統將自動計算該月份所有律師費收入的 10% 作為租金金額和營運基金金額。
              如果該月份已有記錄，將會更新現有記錄。
            </Text>
          </div>
        </Form>
      </Modal>

      {/* 租金付款 Modal */}
      <Modal
        title="標記租金已付"
        open={rentPaymentModalVisible}
        onCancel={() => {
          setRentPaymentModalVisible(false);
          setSelectedFund(null);
          rentPaymentForm.resetFields();
        }}
        onOk={() => rentPaymentForm.submit()}
        confirmLoading={loading}
      >
        <Form
          form={rentPaymentForm}
          layout="vertical"
          onFinish={handleRentPayment}
        >
          <Form.Item
            name="amount"
            label="實際付款金額"
            rules={[{ required: true, message: '請輸入付款金額' }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              min={0}
              precision={2}
              placeholder="輸入金額"
            />
          </Form.Item>
          <Form.Item
            name="notes"
            label="備註"
          >
            <Input.TextArea rows={3} placeholder="可填寫付款方式、收據號碼等備註信息" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 新增支出 Modal */}
      <Modal
        title="新增營運基金支出"
        open={expenseModalVisible}
        onCancel={() => {
          setExpenseModalVisible(false);
          expenseForm.resetFields();
        }}
        onOk={() => expenseForm.submit()}
        confirmLoading={loading}
        width={600}
      >
        <Form
          form={expenseForm}
          layout="vertical"
          onFinish={handleCreateExpense}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="monthlyFundId"
                label="歸屬月份"
                rules={[{ required: true, message: '請選擇歸屬月份' }]}
              >
                <Select placeholder="選擇月份基金">
                  {funds.map((fund) => (
                    <Select.Option key={fund.id} value={fund.id}>
                      {fund.year}年{fund.month}月 (餘額: ¥{fund.accumulatedFundBalance?.toLocaleString()})
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="amount"
                label="支出金額"
                rules={[{ required: true, message: '請輸入支出金額' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  precision={2}
                  placeholder="輸入金額"
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="category"
                label="支出類別"
                rules={[{ required: true, message: '請選擇支出類別' }]}
              >
                <Select placeholder="選擇類別">
                  {expenseCategoryOptions.map((option) => (
                    <Select.Option key={option.value} value={option.value}>
                      {option.label}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="expenseDate"
                label="支出日期"
                rules={[{ required: true, message: '請選擇支出日期' }]}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            name="description"
            label="支出描述"
            rules={[{ required: true, message: '請輸入支出描述' }]}
          >
            <Input placeholder="請詳細描述支出用途" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="vendor"
                label="供應商/服務商"
              >
                <Input placeholder="供應商名稱" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="receiptNumber"
                label="收據/發票號碼"
              >
                <Input placeholder="收據號碼" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            name="notes"
            label="備註"
          >
            <Input.TextArea rows={2} placeholder="其他備註信息" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 查看基金軌跡 Modal */}
      <Modal
        title="基金餘額累積明細"
        open={trailModalVisible}
        onCancel={() => {
          setTrailModalVisible(false);
          setSelectedTrailYear('all'); // 重置年份篩選
        }}
        width={1200}
        footer={[
          <Button key="close" onClick={() => {
            setTrailModalVisible(false);
            setSelectedTrailYear('all'); // 重置年份篩選
          }}>
            關閉
          </Button>
        ]}
      >
        {trailLoading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <div>載入中...</div>
          </div>
        ) : trailData ? (
          <div>
            {/* 年份篩選器 */}
            <div style={{ marginBottom: '16px' }}>
              <Text strong style={{ marginRight: '12px' }}>顯示年份：</Text>
              <Select
                value={selectedTrailYear}
                onChange={setSelectedTrailYear}
                style={{ width: 150 }}
                placeholder="選擇年份"
              >
                <Select.Option value="all">全部年份</Select.Option>
                {(() => {
                  // 獲取所有可用年份
                  const availableYears = Array.from(
                    new Set(trailData.trail.map(item => item.year.toString()))
                  ).sort();
                  
                  return availableYears.map(year => (
                    <Select.Option key={year} value={year}>
                      {year} 年
                    </Select.Option>
                  ));
                })()}
              </Select>
            </div>

            {/* 摘要統計 */}
            <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
              <Col span={6}>
                <Card size="small">
                  <Statistic
                    title="期間範圍"
                    value={(() => {
                      if (selectedTrailYear === 'all') {
                        return `${trailData.summary.startDate || '無'} 至 ${trailData.summary.endDate || '無'}`;
                      } else {
                        // 計算選中年份的期間範圍
                        const yearData = trailData.trail.filter(item => item.year.toString() === selectedTrailYear);
                        if (yearData.length > 0) {
                          const startMonth = Math.min(...yearData.map(item => item.month));
                          const endMonth = Math.max(...yearData.map(item => item.month));
                          return `${selectedTrailYear}年${startMonth}月 至 ${selectedTrailYear}年${endMonth}月`;
                        }
                        return '無';
                      }
                    })()}
                    valueStyle={{ fontSize: '14px' }}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small">
                  <Statistic
                    title="總月數"
                    value={(() => {
                      if (selectedTrailYear === 'all') {
                        return trailData.summary.totalMonths;
                      } else {
                        return trailData.trail.filter(item => item.year.toString() === selectedTrailYear).length;
                      }
                    })()}
                    suffix="個月"
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small">
                  <Statistic
                    title={selectedTrailYear === 'all' ? '最終餘額' : '年末餘額'}
                    value={(() => {
                      if (selectedTrailYear === 'all') {
                        return trailData.summary.finalBalance;
                      } else {
                        const yearData = trailData.trail.filter(item => item.year.toString() === selectedTrailYear);
                        if (yearData.length > 0) {
                          return yearData[yearData.length - 1].monthEndBalance;
                        }
                        return 0;
                      }
                    })()}
                    prefix="MOP"
                    valueStyle={{ 
                      color: (() => {
                        const value = selectedTrailYear === 'all' 
                          ? trailData.summary.finalBalance 
                          : (() => {
                              const yearData = trailData.trail.filter(item => item.year.toString() === selectedTrailYear);
                              return yearData.length > 0 ? yearData[yearData.length - 1].monthEndBalance : 0;
                            })();
                        return value >= 0 ? '#52c41a' : '#ff4d4f';
                      })()
                    }}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small">
                  <Statistic
                    title={selectedTrailYear === 'all' ? '累計營運基金總額' : '年度營運基金總額'}
                    value={(() => {
                      if (selectedTrailYear === 'all') {
                        return trailData.summary.totalOperationalFund;
                      } else {
                        const yearData = trailData.trail.filter(item => item.year.toString() === selectedTrailYear);
                        return yearData.reduce((sum, item) => sum + item.operationalFundAmount, 0);
                      }
                    })()}
                    prefix="MOP"
                    valueStyle={{ color: '#1890ff' }}
                  />
                </Card>
              </Col>
            </Row>

            {/* 按年份分組顯示軌跡 */}
            {(() => {
              // 按年份分組數據
              const groupedByYear = trailData.trail.reduce((acc: any, item: any) => {
                const year = item.year;
                if (!acc[year]) {
                  acc[year] = [];
                }
                acc[year].push(item);
                return acc;
              }, {});

              const years = Object.keys(groupedByYear).sort();
              
              // 根據選擇的年份篩選數據
              const filteredYears = selectedTrailYear === 'all' 
                ? years 
                : years.filter(year => year === selectedTrailYear);

              if (filteredYears.length === 0) {
                return (
                  <div style={{ textAlign: 'center', padding: '40px' }}>
                    <Text type="secondary">所選年份暫無資料</Text>
                  </div>
                );
              }

              return filteredYears.map(year => {
                const yearData = groupedByYear[year];
                const yearStartBalance = yearData[0]?.monthStartBalance || 0;
                const yearEndBalance = yearData[yearData.length - 1]?.monthEndBalance || 0;
                const yearTotalIncome = yearData.reduce((sum: number, item: any) => sum + item.totalIncome, 0);
                const yearTotalOperationalFund = yearData.reduce((sum: number, item: any) => sum + item.operationalFundAmount, 0);
                const yearTotalExpenses = yearData.reduce((sum: number, item: any) => sum + item.monthlyExpenses, 0);
                const yearNetChange = yearEndBalance - yearStartBalance;

                return (
                  <div key={year} style={{ marginBottom: '32px' }}>
                    {/* 年份標題 */}
                    <div style={{ 
                      backgroundColor: '#f0f2f5', 
                      padding: '12px 16px', 
                      borderRadius: '6px 6px 0 0',
                      borderBottom: '1px solid #d9d9d9',
                      fontWeight: 'bold',
                      fontSize: '16px'
                    }}>
                      {year} 年度基金軌跡
                    </div>

                    {/* 年度月份明細表格 */}
                    <Table
                      dataSource={yearData}
                      size="small"
                      scroll={{ x: 1000 }}
                      pagination={false}
                      rowKey={(record: any) => `${record.year}-${record.month}`}
                      style={{ marginBottom: '0' }}
                      columns={[
                        {
                          title: '月份',
                          dataIndex: 'month',
                          key: 'month',
                          width: 80,
                          render: (month: number) => `${month}月`,
                        },
                        {
                          title: '月初餘額',
                          dataIndex: 'monthStartBalance',
                          key: 'monthStartBalance',
                          width: 120,
                          render: (amount: number) => (
                            <span style={{ color: amount >= 0 ? '#52c41a' : '#ff4d4f' }}>
                              MOP {amount.toLocaleString()}
                            </span>
                          ),
                        },
                        {
                          title: '總收入',
                          dataIndex: 'totalIncome',
                          key: 'totalIncome',
                          width: 120,
                          render: (amount: number) => (
                            <span style={{ color: '#1890ff' }}>
                              MOP {amount.toLocaleString()}
                            </span>
                          ),
                        },
                        {
                          title: '營運基金',
                          dataIndex: 'operationalFundAmount',
                          key: 'operationalFundAmount',
                          width: 120,
                          render: (amount: number) => (
                            <span style={{ color: '#1890ff' }}>
                              MOP {amount.toLocaleString()}
                            </span>
                          ),
                        },
                        {
                          title: '本月支出',
                          dataIndex: 'monthlyExpenses',
                          key: 'monthlyExpenses',
                          width: 120,
                          render: (amount: number) => (
                            <span style={{ color: '#ff4d4f' }}>
                              MOP {amount.toLocaleString()}
                            </span>
                          ),
                        },
                        {
                          title: '月底餘額',
                          dataIndex: 'monthEndBalance',
                          key: 'monthEndBalance',
                          width: 120,
                          render: (amount: number) => (
                            <span style={{ 
                              color: amount >= 0 ? '#52c41a' : '#ff4d4f',
                              fontWeight: 'bold' 
                            }}>
                              MOP {amount.toLocaleString()}
                            </span>
                          ),
                        },
                        {
                          title: '支出筆數',
                          dataIndex: 'expenseCount',
                          key: 'expenseCount',
                          width: 100,
                          render: (count: number) => (
                            <Badge count={count} style={{ backgroundColor: '#1890ff' }} />
                          ),
                        },
                      ]}
                    />

                    {/* 年度總結 */}
                    <div style={{ 
                      backgroundColor: '#fafafa',
                      padding: '12px 16px',
                      borderRadius: '0 0 6px 6px',
                      border: '1px solid #d9d9d9',
                      borderTop: 'none'
                    }}>
                      <Row gutter={[16, 8]}>
                        <Col span={12}>
                          <Text strong>年度總收入：</Text>
                          <Text style={{ color: '#1890ff' }}>MOP {yearTotalIncome.toLocaleString()}</Text>
                        </Col>
                        <Col span={12}>
                          <Text strong>年度營運基金：</Text>
                          <Text style={{ color: '#1890ff' }}>MOP {yearTotalOperationalFund.toLocaleString()}</Text>
                        </Col>
                        <Col span={12}>
                          <Text strong>年度總支出：</Text>
                          <Text style={{ color: '#ff4d4f' }}>MOP {yearTotalExpenses.toLocaleString()}</Text>
                        </Col>
                        <Col span={12}>
                          <Text strong>年度淨變化：</Text>
                          <Text style={{ 
                            color: yearNetChange >= 0 ? '#52c41a' : '#ff4d4f',
                            fontWeight: 'bold'
                          }}>
                            MOP {yearNetChange.toLocaleString()}
                          </Text>
                        </Col>
                        <Col span={24} style={{ marginTop: '8px' }}>
                          <Text strong>年末餘額：</Text>
                          <Text style={{ 
                            color: yearEndBalance >= 0 ? '#52c41a' : '#ff4d4f',
                            fontWeight: 'bold',
                            fontSize: '16px'
                          }}>
                            MOP {yearEndBalance.toLocaleString()}
                          </Text>
                          {selectedTrailYear === 'all' && years.indexOf(year) < years.length - 1 && (
                            <Text type="secondary" style={{ marginLeft: '16px' }}>
                              (此金額將作為{parseInt(year) + 1}年期初餘額)
                            </Text>
                          )}
                        </Col>
                      </Row>
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <div>暫無數據</div>
          </div>
        )}
      </Modal>

      {/* 側欄導覽組件 */}
      <SidebarNavigation
        modules={navigationModules}
        categories={navigationCategories}
        defaultExpandedCategories={['financial']}
      />
    </div>
  );
};

export default MonthlyFundManagement; 