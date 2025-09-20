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
  Tabs,
  Divider,
  Typography,
  Tooltip,
  Alert,
  Descriptions,
  List,
  Spin
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  DollarOutlined,
  RiseOutlined,
  FallOutlined,
  EyeOutlined,
  BankOutlined,
  AlertOutlined,
  HistoryOutlined,
  MinusOutlined,
  ExclamationCircleOutlined,
  CheckCircleOutlined,
  FilePdfOutlined
} from '@ant-design/icons';
import styled from 'styled-components';
import dayjs, { Dayjs } from 'dayjs';
import api from '../../services/api';
import { CaseData } from '../../types';
import { usePaginationWithURL } from '../../hooks/usePaginationWithURL';
import { axiosInstance } from '../../services/api';

const { Option } = Select;
const { TabPane } = Tabs;
const { Title, Text } = Typography;

// 財務記錄類型
interface FinancialRecord {
  id: string;
  type: 'INCOME' | 'EXPENSE';
  amount: number;
  description: string;
  date: string;
  caseId?: string;
  clientId?: string;
  lawyerId?: string;
  intermediaryId?: string;
  isCommission: boolean;
  isFromReserve: boolean;
  reserveId?: string;
  hasInstallments?: boolean;  // 是否有分期付款
  createdAt: string;
  updatedAt: string;
  case?: {
    id: string;
    name: string;
    caseNumber: string;
    fileNumber?: string;
  };
  client?: {
    id: string;
    name: string;
    memberNumber: number;
  };
  lawyer?: {
    id: string;
    name: string;
  };
  intermediary?: {
    id: string;
    name: string;
    commissionRate: number;
  };
  reserve?: {
    id: string;
    description?: string;
    currentAmount: number;
  };
}

// 備用金類型
interface Reserve {
  id: string;
  caseId: string;
  clientId: string;
  initialAmount: number;
  currentAmount: number;
  usedAmount: number;
  status: 'ACTIVE' | 'DEPLETED' | 'RETURNED' | 'CANCELLED';
  description?: string;
  receivedDate: string;
  returnedDate?: string;
  returnedAmount?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  case?: {
    id: string;
    name: string;
    caseNumber: string;
    fileNumber: string;
    status: string;
  };
  client?: {
    id: string;
    name: string;
    memberNumber: number;
    phone: string;
  };
}

const StyledCard = styled(Card)`
  margin-bottom: 16px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

  .ant-card-head {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 8px 8px 0 0;
    
    .ant-card-head-title {
      color: white;
      font-weight: 600;
    }
  }
`;

const StatisticCard = styled(Card)`
  text-align: center;
  border-radius: 8px;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
  
  .ant-statistic-title {
    font-size: 14px;
    color: #666;
    margin-bottom: 8px;
  }
  
  .ant-statistic-content {
    font-size: 20px;
    font-weight: bold;
  }
`;

interface CaseFinancialPageProps {
  caseData: CaseData;
}

interface CaseFinancialStats {
  totalIncome: number;
  totalExpense: number;
  totalReserveAmount: number;
  totalReserveUsed: number;
  totalReserveCurrent: number;
  totalReserveReturned: number;
  recordCounts: {
    income: number;
    expense: number;
    reserve: number;
  };
}

const CaseFinancialPage: React.FC<CaseFinancialPageProps> = ({ caseData }) => {
  const [records, setRecords] = useState<FinancialRecord[]>([]);
  const [reserves, setReserves] = useState<Reserve[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<FinancialRecord | null>(null);
  const [form] = Form.useForm();
  const [activeTab, setActiveTab] = useState<'INCOME' | 'EXPENSE' | 'RESERVE'>('INCOME');

  // 使用分頁 Hook
  const { pagination, handlePageChange, resetToFirstPage, updateURLParams } = usePaginationWithURL({
    defaultPageSize: 10
  });
  
  // 詳情查看狀態
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [viewingRecord, setViewingRecord] = useState<FinancialRecord | null>(null);
  
  // 備用金相關狀態
  const [reserveModalVisible, setReserveModalVisible] = useState(false);
  const [editingReserve, setEditingReserve] = useState<Reserve | null>(null);
  const [reserveForm] = Form.useForm();
  const [caseActiveReserves, setCaseActiveReserves] = useState<Reserve[]>([]);
  
  // 統計數據
  const [stats, setStats] = useState<CaseFinancialStats>({
    totalIncome: 0,
    totalExpense: 0,
    totalReserveAmount: 0,
    totalReserveUsed: 0,
    totalReserveCurrent: 0,
    totalReserveReturned: 0,
    recordCounts: {
      income: 0,
      expense: 0,
      reserve: 0
    }
  });

  // 異動記錄相關狀態
  const [transactionModalVisible, setTransactionModalVisible] = useState(false);
  const [selectedReserveForTransactions, setSelectedReserveForTransactions] = useState<Reserve | null>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [transactionLoading, setTransactionLoading] = useState(false);

  // 新增：單個備用金退還相關狀態
  const [refundSingleModalVisible, setRefundSingleModalVisible] = useState(false);
  const [refundingReserve, setRefundingReserve] = useState<Reserve | null>(null);
  const [refundForm] = Form.useForm();

  // 載入數據
  // 初始化時從 URL 讀取狀態
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const urlTab = urlParams.get('financialTab') as 'INCOME' | 'EXPENSE' | 'RESERVE' || 'INCOME';
    
    if (urlTab !== activeTab) {
      setActiveTab(urlTab);
    }
  }, []);

  useEffect(() => {
    if (caseData?.id) {
      loadData();
    }
  }, [caseData?.id, activeTab]);

  const loadData = async () => {
    if (activeTab === 'RESERVE') {
      await loadReserves();
    } else {
      await loadRecords();
    }
    await loadStats();
  };

  const loadRecords = async () => {
    try {
      setLoading(true);
      const params = {
        caseId: caseData.id,
        type: activeTab,
        limit: 1000 // 載入所有記錄
      };

      const response = await api.getFinancialRecords(params);
      setRecords(response.records || []);
    } catch (error) {
      console.error('載入財務記錄失敗:', error);
      message.error('載入財務記錄失敗');
    } finally {
      setLoading(false);
    }
  };

  const loadReserves = async () => {
    try {
      setLoading(true);
      const params = {
        caseId: caseData.id,
        limit: 1000
      };

      const response = await api.getReserves(params);
      setReserves(response.reserves || []);
    } catch (error) {
      console.error('載入備用金記錄失敗:', error);
      message.error('載入備用金記錄失敗');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      // 載入案件相關的所有財務記錄進行統計
      const [incomeRes, expenseRes, reserveRes] = await Promise.all([
        api.getFinancialRecords({ caseId: caseData.id, type: 'INCOME', limit: 1000 }),
        api.getFinancialRecords({ caseId: caseData.id, type: 'EXPENSE', limit: 1000 }),
        api.getReserves({ caseId: caseData.id, limit: 1000 })
      ]);

      const incomeRecords = incomeRes.records || [];
      const expenseRecords = expenseRes.records || [];
      const reserveRecords = reserveRes.reserves || [];

      const totalIncome = incomeRecords.reduce((sum: number, record: FinancialRecord) => sum + record.amount, 0);
      const totalExpense = expenseRecords.reduce((sum: number, record: FinancialRecord) => sum + record.amount, 0);
      
      // 修正備用金統計計算
      const totalReserveAmount = reserveRecords.reduce((sum: number, reserve: Reserve) => sum + reserve.initialAmount, 0);
      const totalReserveUsed = reserveRecords.reduce((sum: number, reserve: Reserve) => sum + reserve.usedAmount, 0);
      const totalReserveCurrent = reserveRecords.reduce((sum: number, reserve: Reserve) => sum + reserve.currentAmount, 0);
      const totalReserveReturned = reserveRecords.reduce((sum: number, reserve: Reserve) => sum + (reserve.returnedAmount || 0), 0);

      setStats({
        totalIncome,
        totalExpense,
        totalReserveAmount,
        totalReserveUsed,
        totalReserveCurrent,
        totalReserveReturned,
        recordCounts: {
          income: incomeRecords.length,
          expense: expenseRecords.length,
          reserve: reserveRecords.length
        }
      });
    } catch (error) {
      console.error('載入統計數據失敗:', error);
    }
  };

  const loadCaseActiveReserves = async () => {
    try {
      const response = await api.getCaseActiveReserves(caseData.id);
      setCaseActiveReserves(response || []);
    } catch (error) {
      console.error('載入案件備用金失敗:', error);
      setCaseActiveReserves([]);
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      // 確保 type 欄位正確設置
      const recordData = {
        ...values,
        type: values.type || activeTab, // 確保 type 欄位有值
        date: values.date.format('YYYY-MM-DD'),
        amount: Number(values.amount),
        caseId: caseData.id,
        clientId: caseData.clientId
      };

      // 如果是從備用金扣款，添加相關參數
      if (recordData.type === 'EXPENSE' && values.reserveId) {
        recordData.isFromReserve = true;
        recordData.reserveId = values.reserveId;
      } else {
        recordData.isFromReserve = false;
        recordData.reserveId = null;
      }

      if (editingRecord) {
        await api.updateFinancialRecord(editingRecord.id, recordData);
        message.success('財務記錄更新成功');
      } else {
        await api.createFinancialRecord(recordData);
        message.success('財務記錄創建成功');
      }

      setModalVisible(false);
      setEditingRecord(null);
      form.resetFields();
      loadData();
    } catch (error) {
      console.error('保存財務記錄失敗:', error);
      message.error('保存財務記錄失敗');
    }
  };

  const handleEdit = (record: FinancialRecord) => {
    setEditingRecord(record);
    form.setFieldsValue({
      ...record,
      date: dayjs(record.date),
      type: record.type // 確保編輯時 type 欄位正確設置
    });
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteFinancialRecord(id);
      message.success('財務記錄刪除成功');
      loadData();
    } catch (error) {
      console.error('刪除財務記錄失敗:', error);
      message.error('刪除財務記錄失敗');
    }
  };

  const handleAdd = () => {
    setEditingRecord(null);
    form.resetFields();
    form.setFieldsValue({ 
      type: activeTab,
      date: dayjs()
    });
    loadCaseActiveReserves();
    setModalVisible(true);
  };

  const handleViewDetail = (record: FinancialRecord) => {
    setViewingRecord(record);
    setDetailModalVisible(true);
  };

  // 導出支出記錄PDF
  const handleExportExpensesPDF = async () => {
    try {
      setLoading(true);
      await api.exportCaseExpensesPDF(caseData.id);
      message.success('支出記錄PDF已下載');
    } catch (error: any) {
      console.error('導出支出記錄PDF失敗:', error);
      const errorMessage = error.response?.data?.message || '導出支出記錄PDF失敗';
      message.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // 備用金相關處理函數
  const handleAddReserve = () => {
    setEditingReserve(null);
    reserveForm.resetFields();
    reserveForm.setFieldsValue({
      caseId: caseData.id,
      clientId: caseData.clientId,
      receivedDate: dayjs()
    });
    setReserveModalVisible(true);
  };

  const handleEditReserve = (record: Reserve) => {
    setEditingReserve(record);
    reserveForm.setFieldsValue({
      ...record,
      receivedDate: dayjs(record.receivedDate)
    });
    setReserveModalVisible(true);
  };

  const handleDeleteReserve = async (id: string) => {
    try {
      await api.deleteReserve(id);
      message.success('備用金記錄刪除成功');
      loadData();
    } catch (error) {
      console.error('刪除備用金記錄失敗:', error);
      message.error('刪除備用金記錄失敗');
    }
  };

  const handleViewTransactions = async (reserve: Reserve) => {
    try {
      setSelectedReserveForTransactions(reserve);
      setTransactionModalVisible(true);
      setTransactionLoading(true);
      
      const result = await api.getReserveTransactions(reserve.id, {
        page: 1,
        limit: 100 // 獲取更多記錄
      });
      
      setTransactions(result.transactions || []);
    } catch (error) {
      console.error('獲取異動記錄失敗:', error);
      message.error('獲取異動記錄失敗');
    } finally {
      setTransactionLoading(false);
    }
  };

  const handleReserveSubmit = async (values: any) => {
    try {
      const reserveData = {
        ...values,
        receivedDate: values.receivedDate.format('YYYY-MM-DD'),
        initialAmount: Number(values.initialAmount),
        caseId: caseData.id,
        clientId: caseData.clientId
      };

      if (editingReserve) {
        await api.updateReserve(editingReserve.id, reserveData);
        message.success('備用金記錄更新成功');
      } else {
        const response = await api.createReserve(reserveData);
        
        // 檢查是否是累加到現有備用金
        if (response.isAccumulated) {
          message.success(
            `備用金已累加！新增 $${Number(values.initialAmount).toLocaleString()} 元至現有備用金記錄`,
            5
          );
        } else {
          message.success('備用金記錄創建成功');
        }
      }

      setReserveModalVisible(false);
      setEditingReserve(null);
      reserveForm.resetFields();
      loadData();
    } catch (error) {
      console.error('保存備用金記錄失敗:', error);
      message.error('保存備用金記錄失敗');
    }
  };

  // 新增：單個備用金退還處理
  const handleSingleRefund = (reserve: Reserve) => {
    setRefundingReserve(reserve);
    setRefundSingleModalVisible(true);
    refundForm.setFieldsValue({
      refundAmount: reserve.currentAmount, // 預設為全額退還
      description: `退還備用金 - ${reserve.description || '備用金'}`
    });
  };

  // 新增：執行單個備用金退還
  const executeSingleRefund = async (values: any) => {
    if (!refundingReserve) return;

    try {
      const result = await api.refundReserve(refundingReserve.id, {
        refundAmount: values.refundAmount,
        description: values.description
      });
      
      message.success(`成功退還 $${values.refundAmount.toLocaleString()}`);
      setRefundSingleModalVisible(false);
      setRefundingReserve(null);
      refundForm.resetFields();
      loadReserves(); // 重新載入備用金資料
      loadStats(); // 重新載入統計資料
    } catch (error) {
      console.error('退還備用金失敗:', error);
      message.error('退還備用金失敗');
    }
  };

  // 統計卡片
  const renderStatsCards = () => (
    <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
      <Col xs={24} sm={8}>
        <StatisticCard>
          <Statistic
            title="💰 律師費收入"
            value={stats.totalIncome}
            precision={0}
            valueStyle={{ color: '#3f8600' }}
            prefix={<RiseOutlined />}
            suffix="元"
          />
          <Text type="secondary">{stats.recordCounts.income} 筆記錄</Text>
        </StatisticCard>
      </Col>
      <Col xs={24} sm={8}>
        <StatisticCard>
          <Statistic
            title="💸 客戶支出"
            value={stats.totalExpense}
            precision={0}
            valueStyle={{ color: '#cf1322' }}
            prefix={<FallOutlined />}
            suffix="元"
          />
          <Text type="secondary">{stats.recordCounts.expense} 筆記錄</Text>
        </StatisticCard>
      </Col>
      <Col xs={24} sm={8}>
        <StatisticCard>
          <Statistic
            title="🏦 備用金餘額"
            value={stats.totalReserveCurrent}
            precision={0}
            valueStyle={{ color: '#1890ff' }}
            prefix={<BankOutlined />}
            suffix="元"
          />
          <Text type="secondary">{stats.recordCounts.reserve} 個備用金</Text>
        </StatisticCard>
      </Col>
    </Row>
  );

  // 表格列定義
  const recordColumns = [
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      width: 120,
      render: (date: string) => dayjs(date).format('YYYY-MM-DD')
    },
    {
      title: '類型',
      dataIndex: 'type',
      key: 'type',
      width: 80,
      render: (type: string, record: FinancialRecord) => {
        if (record.isCommission) {
          return <Tag color="orange">佣金</Tag>;
        }
        return (
          <Tag color={type === 'INCOME' ? 'green' : 'red'}>
            {type === 'INCOME' ? '收入' : '支出'}
          </Tag>
        );
      }
    },
    {
      title: '金額',
      dataIndex: 'amount',
      key: 'amount',
      width: 120,
      render: (amount: number, record: FinancialRecord) => (
        <Text style={{ 
          color: record.type === 'INCOME' ? '#3f8600' : '#cf1322',
          fontWeight: 'bold'
        }}>
          {record.type === 'INCOME' ? '+' : '-'}${amount.toLocaleString()}
        </Text>
      )
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true
    },
    {
      title: '來源',
      key: 'source',
      width: 100,
      render: (_: any, record: FinancialRecord) => {
        if (record.isFromReserve) {
          return <Tag color="blue">備用金</Tag>;
        }
        if (record.isCommission) {
          return <Tag color="orange">佣金</Tag>;
        }
        return <Tag color="default">一般</Tag>;
      }
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_: any, record: FinancialRecord) => (
        <Space size="small">
          <Tooltip title="查看詳情">
            <Button
              type="link"
              icon={<EyeOutlined />}
              onClick={() => handleViewDetail(record)}
            />
          </Tooltip>
          {!record.isCommission && (
            <>
              <Tooltip title="編輯">
                <Button
                  type="link"
                  icon={<EditOutlined />}
                  onClick={() => handleEdit(record)}
                />
              </Tooltip>
              <Popconfirm
                title="確定要刪除這條記錄嗎？"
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
            </>
          )}
        </Space>
      )
    }
  ];

  // 備用金表格列定義
  const reserveColumns = [
    {
      title: '收到日期',
      dataIndex: 'receivedDate',
      key: 'receivedDate',
      width: 120,
      render: (date: string) => dayjs(date).format('YYYY-MM-DD')
    },
    {
      title: '初始金額',
      dataIndex: 'initialAmount',
      key: 'initialAmount',
      width: 120,
      render: (amount: number) => (
        <Text style={{ color: '#3f8600', fontWeight: 'bold' }}>
          ${amount.toLocaleString()}
        </Text>
      )
    },
    {
      title: '已使用',
      dataIndex: 'usedAmount',
      key: 'usedAmount',
      width: 120,
      render: (amount: number) => (
        <Text style={{ color: '#cf1322' }}>
          ${amount.toLocaleString()}
        </Text>
      )
    },
    {
      title: '餘額',
      dataIndex: 'currentAmount',
      key: 'currentAmount',
      width: 120,
      render: (amount: number) => (
        <Text style={{ 
          color: amount > 0 ? '#1890ff' : '#999',
          fontWeight: 'bold'
        }}>
          ${amount.toLocaleString()}
        </Text>
      )
    },
    {
      title: '狀態',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => {
        const statusConfig = {
          ACTIVE: { color: 'green', text: '使用中' },
          DEPLETED: { color: 'orange', text: '已耗盡' },
          RETURNED: { color: 'blue', text: '已退還' },
          CANCELLED: { color: 'red', text: '已取消' }
        };
        const config = statusConfig[status as keyof typeof statusConfig] || 
          { color: 'default', text: status };
        return <Tag color={config.color}>{config.text}</Tag>;
      }
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (text: any, record: Reserve) => (
        <Space size="small" wrap>
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleViewTransactions(record)}
          >
            異動記錄
          </Button>
          {record.status === 'ACTIVE' && record.currentAmount > 0 && (
            <>
              <Button
                size="small"
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => handleAddReserve()}
              >
                追加
              </Button>
              <Button
                size="small"
                danger
                icon={<MinusOutlined />}
                onClick={() => handleSingleRefund(record)}
              >
                退還
              </Button>
            </>
          )}
        </Space>
      )
    }
  ];

  return (
    <div>
      {/* 案件財務概況 */}
      <StyledCard title="📊 案件財務概況">
        {renderStatsCards()}
      </StyledCard>

      {/* 分頁內容 */}
      <StyledCard>
        <Tabs
          activeKey={activeTab}
          onChange={(key) => {
            const newTab = key as 'INCOME' | 'EXPENSE' | 'RESERVE';
            setActiveTab(newTab);
            resetToFirstPage();
            updateURLParams({ financialTab: newTab });
          }}
          tabBarExtraContent={
            <Space>
              {activeTab === 'EXPENSE' && (
                <Button 
                  icon={<FilePdfOutlined />} 
                  onClick={handleExportExpensesPDF}
                  loading={loading}
                >
                  導出支出PDF
                </Button>
              )}
              <Button 
                type="primary" 
                icon={<PlusOutlined />} 
                onClick={activeTab === 'RESERVE' ? handleAddReserve : handleAdd}
              >
                {activeTab === 'RESERVE' ? '新增備用金' : 
                 activeTab === 'INCOME' ? '新增收入' : '新增支出'}
              </Button>
            </Space>
          }
        >
          <TabPane tab="💰 律師費收入" key="INCOME">
            <Table
              columns={recordColumns}
              dataSource={records.filter(r => r.type === 'INCOME')}
              rowKey="id"
              loading={loading}
              pagination={{
                current: pagination.current,
                pageSize: pagination.pageSize,
                total: records.filter(r => r.type === 'INCOME').length,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) => `第 ${range[0]}-${range[1]} 項，共 ${total} 項`,
                onChange: handlePageChange,
                onShowSizeChange: handlePageChange
              }}
              locale={{ emptyText: '暫無收入記錄' }}
            />
          </TabPane>

          <TabPane tab="💸 支出記錄" key="EXPENSE">
            <Table
              columns={recordColumns}
              dataSource={records.filter(r => r.type === 'EXPENSE')}
              rowKey="id"
              loading={loading}
              pagination={{
                current: pagination.current,
                pageSize: pagination.pageSize,
                total: records.filter(r => r.type === 'EXPENSE').length,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) => `第 ${range[0]}-${range[1]} 項，共 ${total} 項`,
                onChange: handlePageChange,
                onShowSizeChange: handlePageChange
              }}
              locale={{ emptyText: '暫無支出記錄' }}
            />
          </TabPane>

          <TabPane tab="🏦 備用金管理" key="RESERVE">
            {/* 備用金詳細統計 */}
            <Card size="small" style={{ marginBottom: 16 }}>
              <Row gutter={16}>
                <Col span={6}>
                  <Statistic
                    title="💰 總收入"
                    value={stats.totalReserveAmount}
                    precision={2}
                    prefix="$"
                    valueStyle={{ color: '#52c41a' }}
                  />
                </Col>
                <Col span={6}>
                  <Statistic
                    title="💸 已使用"
                    value={stats.totalReserveUsed}
                    precision={2}
                    prefix="$"
                    valueStyle={{ color: '#ff4d4f' }}
                  />
                </Col>
                <Col span={6}>
                  <Statistic
                    title="🏦 當前餘額"
                    value={stats.totalReserveCurrent}
                    precision={2}
                    prefix="$"
                    valueStyle={{ color: '#1890ff', fontSize: '18px' }}
                  />
                </Col>
                <Col span={6}>
                  <Statistic
                    title="↩️ 已退還"
                    value={stats.totalReserveReturned}
                    precision={2}
                    prefix="$"
                    valueStyle={{ color: '#722ed1' }}
                  />
                </Col>
              </Row>
            </Card>

            {/* 檢查是否有多個備用金需要合併 */}
            {reserves.filter(r => r.status === 'ACTIVE').length > 1 && (
              <Alert
                message="⚠️ 發現多個備用金記錄"
                description={
                  <div>
                    <Text>此案件有 {reserves.filter(r => r.status === 'ACTIVE').length} 個使用中的備用金記錄。</Text>
                    <br />
                    <Text type="secondary">建議合併為單一備用金記錄，以便更好地管理和追蹤。</Text>
                    <br />
                    <Button
                      type="primary"
                      size="small"
                      icon={<AlertOutlined />}
                      onClick={() => {
                        Modal.confirm({
                          title: '確認合併備用金',
                          content: '確定要合併所有使用中的備用金嗎？此操作不可撤銷。',
                          onOk: async () => {
                            try {
                              const result = await api.mergeCaseReserves(caseData.id, {
                                description: `${caseData.name} - 合併備用金`
                              });
                              
                              message.success(result.message);
                              loadData(); // 重新載入數據
                            } catch (error: any) {
                              console.error('合併備用金失敗:', error);
                              const errorMessage = error.response?.data?.message || '合併備用金失敗';
                              message.error(errorMessage);
                            }
                          },
                          okText: '確認合併',
                          cancelText: '取消'
                        });
                      }}
                      style={{ marginTop: 8 }}
                    >
                      智能合併備用金
                    </Button>
                  </div>
                }
                type="warning"
                showIcon
                style={{ marginBottom: 16 }}
                closable
              />
            )}

            {/* 案件結案退還提醒 */}
            {caseData.status === 'CLOSED' && reserves.some(r => r.status === 'ACTIVE' && r.currentAmount > 0) && (
              <Alert
                message="⚠️ 案件已結案，仍有未退還的備用金"
                description={
                  <div>
                    <Text>此案件已結案，但仍有未退還的備用金。建議及時退還給客戶。</Text>
                    <br />
                    <Space>
                      <Button
                        type="primary"
                        size="small"
                        icon={<CheckCircleOutlined />}
                        onClick={() => {
                          message.info('請手動退還剩餘的備用金。每筆備用金都可以單獨退還。');
                        }}
                      >
                        退還提醒
                      </Button>
                    </Space>
                  </div>
                }
                type="error"
                showIcon
                style={{ marginBottom: 16 }}
                closable
              />
            )}

            {/* 備用金管理工具欄 */}
            {reserves.some(r => r.status === 'ACTIVE' && r.currentAmount > 0) && (
              <Card size="small" style={{ marginBottom: 16 }}>
                <Space wrap>
                  <Button
                    icon={<DollarOutlined />}
                    onClick={() => {
                      message.info('請手動退還剩餘的備用金。每筆備用金都可以單獨退還。');
                    }}
                  >
                    退還提醒
                  </Button>
                </Space>
              </Card>
            )}
            
            <Table
              columns={reserveColumns}
              dataSource={reserves}
              rowKey="id"
              loading={loading}
              pagination={{
                current: pagination.current,
                pageSize: pagination.pageSize,
                total: reserves.length,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) => `第 ${range[0]}-${range[1]} 項，共 ${total} 項`,
                onChange: handlePageChange,
                onShowSizeChange: handlePageChange
              }}
              locale={{ emptyText: '暫無備用金記錄' }}
            />
          </TabPane>
        </Tabs>
      </StyledCard>

      {/* 財務記錄表單 Modal */}
      <Modal
        title={`${editingRecord ? '編輯' : '新增'}${activeTab === 'INCOME' ? '收入' : '支出'}記錄`}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingRecord(null);
          form.resetFields();
        }}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          preserve={true}
        >
          <Form.Item name="type" hidden>
            <Input />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="amount"
                label="金額"
                rules={[
                  { required: true, message: '請輸入金額' },
                  { type: 'number', min: 0.01, message: '金額必須大於 0' }
                ]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={0.01}
                  precision={2}
                  formatter={(value) => `$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '') as any}
                  placeholder="請輸入金額"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="date"
                label="日期"
                rules={[{ required: true, message: '請選擇日期' }]}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
            label="描述"
            rules={[{ required: true, message: '請輸入描述' }]}
          >
            <Input.TextArea rows={3} placeholder="請輸入收支描述" />
          </Form.Item>

          {/* 支出時顯示備用金扣款選項 */}
          {activeTab === 'EXPENSE' && (
            <div style={{ marginBottom: 16 }}>
              <Alert
                message="💰 備用金扣款選項"
                description={
                  caseActiveReserves.length > 0 ? (
                    <Form.Item name="reserveId" label="選擇備用金（可選）">
                      <Select
                        placeholder="選擇要扣款的備用金（留空表示不使用備用金）"
                        allowClear
                        optionLabelProp="label"
                      >
                        {caseActiveReserves.map(reserve => (
                          <Option 
                            key={reserve.id} 
                            value={reserve.id}
                            label={`💰 餘額：$${reserve.currentAmount.toLocaleString()} - ${reserve.description || '備用金'}`}
                          >
                            <div>
                              <div style={{ fontWeight: 'bold' }}>
                                💰 餘額：${reserve.currentAmount.toLocaleString()}
                              </div>
                              <div style={{ fontSize: '12px', color: '#666' }}>
                                {reserve.description || '備用金'}
                              </div>
                            </div>
                          </Option>
                        ))}
                      </Select>
                    </Form.Item>
                  ) : (
                    <Text type="secondary">
                      當前案件沒有可用的備用金，請先在「備用金管理」分頁中新增備用金。
                    </Text>
                  )
                }
                type="info"
                showIcon
              />
            </div>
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

      {/* 備用金表單 Modal */}
      <Modal
        title={`${editingReserve ? '編輯' : '新增'}備用金記錄`}
        open={reserveModalVisible}
        onCancel={() => {
          setReserveModalVisible(false);
          setEditingReserve(null);
          reserveForm.resetFields();
        }}
        footer={null}
        width={600}
      >
        {!editingReserve && (
          <Alert
            message="💡 備用金智能管理"
            description="如果此案件已有使用中的備用金，新增的金額將自動累加到現有備用金記錄中，而不會創建新的獨立備用金。這更符合實際業務操作邏輯。"
            type="info"
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}

        <Form
          form={reserveForm}
          layout="vertical"
          onFinish={handleReserveSubmit}
          preserve={false}
        >
          <Form.Item name="caseId" hidden>
            <Input />
          </Form.Item>
          <Form.Item name="clientId" hidden>
            <Input />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="initialAmount"
                label="備用金金額"
                rules={[
                  { required: true, message: '請輸入備用金金額' },
                  { type: 'number', min: 0.01, message: '金額必須大於 0' }
                ]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={0.01}
                  precision={2}
                  formatter={(value) => `$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '') as any}
                  placeholder="請輸入備用金金額"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="receivedDate"
                label="收到日期"
                rules={[{ required: true, message: '請選擇收到日期' }]}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
            label="備用金描述"
          >
            <Input placeholder="請輸入備用金用途描述（可選）" />
          </Form.Item>

          <Form.Item
            name="notes"
            label="備註"
          >
            <Input.TextArea rows={3} placeholder="其他備註信息（可選）" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingReserve ? '更新' : '創建'}
              </Button>
              <Button onClick={() => {
                setReserveModalVisible(false);
                setEditingReserve(null);
                reserveForm.resetFields();
              }}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 詳情查看 Modal */}
      <Modal
        title="財務記錄詳情"
        open={detailModalVisible}
        onCancel={() => {
          setDetailModalVisible(false);
          setViewingRecord(null);
        }}
        footer={[
          <Button key="close" onClick={() => {
            setDetailModalVisible(false);
            setViewingRecord(null);
          }}>
            關閉
          </Button>
        ]}
        width={600}
      >
        {viewingRecord && (
          <div>
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Card size="small" title="📋 基本信息">
                  <div>
                    <Text strong>類型：</Text>
                    <Tag color={viewingRecord.type === 'INCOME' ? 'green' : 'red'}>
                      {viewingRecord.type === 'INCOME' ? '收入' : '支出'}
                    </Tag>
                  </div>
                  <div style={{ marginTop: '8px' }}>
                    <Text strong>金額：</Text>
                    <Text style={{ 
                      color: viewingRecord.type === 'INCOME' ? '#3f8600' : '#cf1322',
                      fontWeight: 'bold',
                      fontSize: '16px'
                    }}>
                      {viewingRecord.type === 'INCOME' ? '+' : '-'}${viewingRecord.amount.toLocaleString()}
                    </Text>
                  </div>
                  <div style={{ marginTop: '8px' }}>
                    <Text strong>描述：</Text>
                    <Text>{viewingRecord.description}</Text>
                  </div>
                  <div style={{ marginTop: '8px' }}>
                    <Text strong>日期：</Text>
                    <Text>{dayjs(viewingRecord.date).format('YYYY年MM月DD日')}</Text>
                  </div>
                </Card>
              </Col>
            </Row>

            {viewingRecord.isFromReserve && viewingRecord.reserve && (
              <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                <Col span={24}>
                  <Card title="🏦 備用金信息" size="small">
                    <div>
                      <Text strong>備用金描述：</Text>
                      <Text>{viewingRecord.reserve.description || '未設定'}</Text>
                    </div>
                    <div style={{ marginTop: '8px' }}>
                      <Text strong>扣款後餘額：</Text>
                      <Text style={{ color: '#1890ff', fontWeight: 'bold' }}>
                        ${viewingRecord.reserve.currentAmount.toLocaleString()}
                      </Text>
                    </div>
                  </Card>
                </Col>
              </Row>
            )}

            {viewingRecord.isCommission && viewingRecord.intermediary && (
              <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                <Col span={24}>
                  <Card title="🤝 佣金信息" size="small">
                    <div>
                      <Text strong>中介人：</Text>
                      <Text>{viewingRecord.intermediary.name}</Text>
                    </div>
                    <div style={{ marginTop: '8px' }}>
                      <Text strong>佣金比例：</Text>
                      <Tag color="orange">
                        {(viewingRecord.intermediary.commissionRate * 100).toFixed(1)}%
                      </Tag>
                    </div>
                  </Card>
                </Col>
              </Row>
            )}
          </div>
        )}
      </Modal>

      {/* 備用金異動記錄 Modal */}
      <Modal
        title={
          selectedReserveForTransactions ? 
          `📈 備用金異動記錄 - ${selectedReserveForTransactions.description || '備用金'}` : 
          '📈 備用金異動記錄'
        }
        open={transactionModalVisible}
        onCancel={() => {
          setTransactionModalVisible(false);
          setSelectedReserveForTransactions(null);
          setTransactions([]);
        }}
        footer={[
          <Button key="close" onClick={() => {
            setTransactionModalVisible(false);
            setSelectedReserveForTransactions(null);
            setTransactions([]);
          }}>
            關閉
          </Button>
        ]}
        width={800}
      >
        {selectedReserveForTransactions && (
          <div>
            {/* 備用金基本信息 */}
            <Card size="small" style={{ marginBottom: 16 }}>
              <Row gutter={16}>
                <Col span={6}>
                  <Statistic
                    title="初始金額"
                    value={selectedReserveForTransactions.initialAmount}
                    precision={2}
                    prefix="$"
                    valueStyle={{ color: '#1890ff' }}
                  />
                </Col>
                <Col span={6}>
                  <Statistic
                    title="當前餘額"
                    value={selectedReserveForTransactions.currentAmount}
                    precision={2}
                    prefix="$"
                    valueStyle={{ color: '#3f8600' }}
                  />
                </Col>
                <Col span={6}>
                  <Statistic
                    title="已使用金額"
                    value={selectedReserveForTransactions.usedAmount}
                    precision={2}
                    prefix="$"
                    valueStyle={{ color: '#cf1322' }}
                  />
                </Col>
                <Col span={6}>
                  <div>
                    <Text type="secondary" style={{ fontSize: '14px' }}>狀態</Text>
                    <div>
                      <Tag color={
                        selectedReserveForTransactions.status === 'ACTIVE' ? 'green' :
                        selectedReserveForTransactions.status === 'DEPLETED' ? 'orange' :
                        selectedReserveForTransactions.status === 'RETURNED' ? 'blue' : 'red'
                      }>
                        {selectedReserveForTransactions.status === 'ACTIVE' ? '使用中' :
                         selectedReserveForTransactions.status === 'DEPLETED' ? '已耗盡' :
                         selectedReserveForTransactions.status === 'RETURNED' ? '已退還' : '已取消'}
                      </Tag>
                    </div>
                  </div>
                </Col>
              </Row>
            </Card>

            {/* 異動記錄表格 */}
            <Table
              columns={[
                {
                  title: '日期時間',
                  dataIndex: 'createdAt',
                  key: 'createdAt',
                  width: 160,
                  render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm')
                },
                {
                  title: '異動類型',
                  dataIndex: 'type',
                  key: 'type',
                  width: 100,
                  render: (type: string) => {
                    const typeMap: { [key: string]: { text: string, color: string } } = {
                      'DEPOSIT': { text: '存入', color: 'green' },
                      'EXPENSE': { text: '支出', color: 'red' },
                      'REFUND': { text: '退款', color: 'blue' },
                      'ADJUSTMENT': { text: '調整', color: 'orange' }
                    };
                    const typeInfo = typeMap[type] || { text: type, color: 'default' };
                    return <Tag color={typeInfo.color}>{typeInfo.text}</Tag>;
                  }
                },
                {
                  title: '異動金額',
                  dataIndex: 'amount',
                  key: 'amount',
                  width: 120,
                  render: (amount: number, record: any) => (
                    <Text style={{ 
                      color: record.type === 'DEPOSIT' || record.type === 'ADJUSTMENT' ? '#3f8600' : '#cf1322',
                      fontWeight: 'bold'
                    }}>
                      {record.type === 'DEPOSIT' || record.type === 'ADJUSTMENT' ? '+' : '-'}${amount.toLocaleString()}
                    </Text>
                  )
                },
                {
                  title: '異動前餘額',
                  dataIndex: 'balanceBefore',
                  key: 'balanceBefore',
                  width: 120,
                  render: (amount: number) => `$${amount.toLocaleString()}`
                },
                {
                  title: '異動後餘額',
                  dataIndex: 'balanceAfter',
                  key: 'balanceAfter',
                  width: 120,
                  render: (amount: number) => `$${amount.toLocaleString()}`
                },
                {
                  title: '描述',
                  dataIndex: 'description',
                  key: 'description',
                  ellipsis: { showTitle: false },
                  render: (text: string) => (
                    <Tooltip title={text}>
                      <Text>{text}</Text>
                    </Tooltip>
                  )
                }
              ]}
              dataSource={transactions}
              rowKey="id"
              loading={transactionLoading}
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) => `第 ${range[0]}-${range[1]} 項，共 ${total} 項`,
              }}
              locale={{ emptyText: '暫無異動記錄' }}
              size="small"
            />
          </div>
        )}
      </Modal>

      {/* 新增：單個備用金退還模態框 */}
      <Modal
        title={
          refundingReserve ? 
          `💰 退還備用金 - ${refundingReserve.description || '備用金'}` : 
          '💰 退還備用金'
        }
        open={refundSingleModalVisible}
        onCancel={() => {
          setRefundSingleModalVisible(false);
          setRefundingReserve(null);
          refundForm.resetFields();
        }}
        footer={null}
        width={600}
      >
        {refundingReserve && (
          <div>
            {/* 備用金基本信息 */}
            <Card size="small" style={{ marginBottom: 24 }}>
              <Row gutter={16}>
                <Col span={8}>
                  <Statistic
                    title="當前餘額"
                    value={refundingReserve.currentAmount}
                    precision={2}
                    prefix="$"
                    valueStyle={{ color: '#1890ff', fontSize: '18px' }}
                  />
                </Col>
                <Col span={8}>
                  <Statistic
                    title="初始金額"
                    value={refundingReserve.initialAmount}
                    precision={2}
                    prefix="$"
                    valueStyle={{ color: '#52c41a' }}
                  />
                </Col>
                <Col span={8}>
                  <Statistic
                    title="已使用金額"
                    value={refundingReserve.usedAmount}
                    precision={2}
                    prefix="$"
                    valueStyle={{ color: '#ff4d4f' }}
                  />
                </Col>
              </Row>
            </Card>

            <Alert
              message="💡 退還說明"
              description={
                <div>
                  <p>• 可以選擇部分退還或全額退還</p>
                  <p>• 退還金額不能超過當前餘額</p>
                  <p>• 退還後將生成相應的財務記錄和異動記錄</p>
                  <p>• 如果全額退還，備用金狀態將變為「已退還」</p>
                </div>
              }
              type="info"
              showIcon
              style={{ marginBottom: 24 }}
            />

            <Form
              form={refundForm}
              layout="vertical"
              onFinish={executeSingleRefund}
            >
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="refundAmount"
                    label="退還金額"
                    rules={[
                      { required: true, message: '請輸入退還金額' },
                      { type: 'number', min: 0.01, message: '退還金額必須大於 0' },
                      { 
                        validator: (_, value) => {
                          if (value && value > refundingReserve.currentAmount) {
                            return Promise.reject(new Error('退還金額不能超過當前餘額'));
                          }
                          return Promise.resolve();
                        }
                      }
                    ]}
                  >
                    <InputNumber
                      style={{ width: '100%' }}
                      min={0.01}
                      max={refundingReserve.currentAmount}
                      precision={2}
                      formatter={(value) => `$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                      parser={(value) => value!.replace(/\$\s?|(,*)/g, '') as any}
                      placeholder="請輸入退還金額"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="快速選擇">
                    <Space wrap>
                      <Button 
                        size="small" 
                        onClick={() => refundForm.setFieldsValue({ 
                          refundAmount: refundingReserve.currentAmount / 4 
                        })}
                      >
                        25%
                      </Button>
                      <Button 
                        size="small" 
                        onClick={() => refundForm.setFieldsValue({ 
                          refundAmount: refundingReserve.currentAmount / 2 
                        })}
                      >
                        50%
                      </Button>
                      <Button 
                        size="small" 
                        onClick={() => refundForm.setFieldsValue({ 
                          refundAmount: refundingReserve.currentAmount * 3 / 4 
                        })}
                      >
                        75%
                      </Button>
                      <Button 
                        size="small" 
                        type="primary"
                        onClick={() => refundForm.setFieldsValue({ 
                          refundAmount: refundingReserve.currentAmount 
                        })}
                      >
                        全額
                      </Button>
                    </Space>
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item
                name="description"
                label="退還說明"
                rules={[{ required: true, message: '請輸入退還說明' }]}
              >
                <Input.TextArea
                  rows={3}
                  placeholder="請輸入退還原因或說明"
                />
              </Form.Item>

              <Form.Item>
                <Space>
                  <Button type="primary" htmlType="submit">
                    確認退還
                  </Button>
                  <Button onClick={() => {
                    setRefundSingleModalVisible(false);
                    setRefundingReserve(null);
                    refundForm.resetFields();
                  }}>
                    取消
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CaseFinancialPage;