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
  AutoComplete,
  Tooltip,
  Alert,
  Descriptions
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
  UserOutlined,
  TeamOutlined,
  BankOutlined,
  LoadingOutlined,
  ClearOutlined,
  EyeOutlined,
  InfoCircleOutlined,
  AlertOutlined,
  HistoryOutlined
} from '@ant-design/icons';
import styled from 'styled-components';
import dayjs, { Dayjs } from 'dayjs';
import api from '../services/api';
import { usePaginationWithURL } from '../hooks/usePaginationWithURL';
import { 
  PaymentInstallment, 
  PaymentInstallmentFormData, 
  PaymentInstallmentStats,
  PaymentStatus 
} from '../types/index';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';
import { useAuth } from '../contexts/AuthContext';

const { Option } = Select;
const { RangePicker } = DatePicker;
const { Search } = Input;
const { TabPane } = Tabs;
const { Title, Text } = Typography;

// 財務記錄類型
interface FinancialRecord {
  id: string;
  type: 'INCOME' | 'EXPENSE' | 'COMMISSION';
  amount: number;
  description: string;
  date: string;
  caseId?: string;
  clientId?: string;
  lawyerId?: string;
  intermediaryId?: string;
  sourceRecordId?: string;
  commissionRate?: number;
  commissionAmount?: number;
  isCommission: boolean;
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
  commissionRecords?: FinancialRecord[];
  createdBy?: {
    id: string;
    name: string;
  };
}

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

const StatsCard = styled(Card)`
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  }
`;

const SearchContainer = styled.div`
  margin-bottom: 24px;
  padding: 20px;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  border-radius: 12px;
`;

const FinancialManagement: React.FC = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState<FinancialRecord[]>([]);
  const [reserves, setReserves] = useState<Reserve[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<FinancialRecord | null>(null);
  const [form] = Form.useForm();
  const [reserveForm] = Form.useForm();
  const [installmentForm] = Form.useForm();
  
  // 添加缺失的狀態變數
  const [activeTab, setActiveTab] = useState<'INCOME' | 'EXPENSE' | 'RESERVE' | 'INSTALLMENTS'>('INCOME');
  const [reserveModalVisible, setReserveModalVisible] = useState(false);
  const [editingReserve, setEditingReserve] = useState<Reserve | null>(null);
  
  // 從用戶狀態獲取權限
  const getUserPermissions = () => {
    if (!user) return [];
    return [user.role];
  };
  
  // 使用分頁 Hook
  const { pagination, handlePageChange, resetToFirstPage, setTotal, updateURLParams } = usePaginationWithURL({
    defaultPageSize: 10
  });
  
  // 搜索和過濾狀態
  const [searchText, setSearchText] = useState('');
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null]>([null, null]);
  
  // 下拉選項數據
  const [intermediaries, setIntermediaries] = useState<Intermediary[]>([]);
  const [cases, setCases] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  
  // 分期付款相關狀態
  const [installments, setInstallments] = useState<PaymentInstallment[]>([]);
  const [installmentModalVisible, setInstallmentModalVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<FinancialRecord | null>(null);
  const [installmentStats, setInstallmentStats] = useState<PaymentInstallmentStats>({
    total: { count: 0, amount: 0 },
    byStatus: {},
    nearDue: 0
  });
  
  // 檔案編號相關狀態
  const [fileNumber, setFileNumber] = useState('');
  const [caseInfo, setCaseInfo] = useState<any>(null);
  const [fileNumberLoading, setFileNumberLoading] = useState(false);
  
  // 備用金檔案編號相關狀態
  const [reserveFileNumber, setReserveFileNumber] = useState('');
  const [reserveCaseInfo, setReserveCaseInfo] = useState<any>(null);
  const [reserveFileNumberLoading, setReserveFileNumberLoading] = useState(false);
  
  // 詳情查看狀態
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [viewingRecord, setViewingRecord] = useState<FinancialRecord | null>(null);
  
  // 備用金相關狀態
  const [caseActiveReserves, setCaseActiveReserves] = useState<Reserve[]>([]);
  const [selectedReserve, setSelectedReserve] = useState<string | undefined>(undefined);
  
  // 統計數據
  const [stats, setStats] = useState({
    totalAmount: 0,
    byType: [] as { type: string; amount: number }[],
    commission: { total: 0, count: 0 },
    netAmount: 0,
    recordCounts: {
      income: 0,
      expense: 0,
      commission: 0,
      total: 0
    }
  });

  // 初始化時從 URL 讀取狀態
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const urlSearch = urlParams.get('search') || '';
    const urlTab = urlParams.get('tab') as 'INCOME' | 'EXPENSE' | 'RESERVE' || 'INCOME';
    const urlStartDate = urlParams.get('startDate');
    const urlEndDate = urlParams.get('endDate');
    
    if (urlSearch !== searchText) {
      setSearchText(urlSearch);
    }
    if (urlTab !== activeTab) {
      setActiveTab(urlTab);
    }
    if (urlStartDate || urlEndDate) {
      setDateRange([
        urlStartDate ? dayjs(urlStartDate) : null,
        urlEndDate ? dayjs(urlEndDate) : null
      ]);
    }
  }, []);

  // 載入數據
  useEffect(() => {
    if (activeTab === 'RESERVE') {
      loadReserves();
    } else if (activeTab === 'INSTALLMENTS') {
      loadInstallments();
      loadInstallmentStats();
    } else {
      loadRecords();
    }
    if (activeTab !== 'INSTALLMENTS') {
      loadStats();
    }
    loadDropdownData();
  }, [activeTab, searchText, dateRange, pagination.current, pagination.pageSize]);

  const loadRecords = async () => {
    try {
      setLoading(true);
      const params: any = {
        page: pagination.current,
        limit: pagination.pageSize,
        type: activeTab
      };

      if (searchText) params.search = searchText;
      if (dateRange[0]) params.startDate = dateRange[0].format('YYYY-MM-DD');
      if (dateRange[1]) params.endDate = dateRange[1].format('YYYY-MM-DD');

      const response = await api.getFinancialRecords(params);
      setRecords(response.records || []);
      setTotal(response.total || 0);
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
      const params: any = {
        page: pagination.current,
        limit: pagination.pageSize
      };

      if (searchText) {
        params.search = searchText;
      }

      const response = await api.getReserves(params);
      setReserves(response.reserves || []);
      setTotal(response.pagination?.total || 0);
    } catch (error) {
      console.error('載入備用金記錄失敗:', error);
      message.error('載入備用金記錄失敗');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const params: any = {};
      if (dateRange[0]) params.startDate = dateRange[0].format('YYYY-MM-DD');
      if (dateRange[1]) params.endDate = dateRange[1].format('YYYY-MM-DD');

      const response = await api.getFinancialStats(params);
      setStats(response);
    } catch (error) {
      console.error('載入統計數據失敗:', error);
    }
  };

  const loadDropdownData = async () => {
    try {
      const [intermediariesRes, casesRes, clientsRes] = await Promise.all([
        api.getActiveIntermediaries(),
        api.getCases({ limit: 1000 }),
        api.getClients({ limit: 1000 })
      ]);

      setIntermediaries((intermediariesRes as any)?.data?.intermediaries || intermediariesRes || []);
      const casesPayload: any = (casesRes as any)?.data?.cases || (casesRes as any)?.cases || (Array.isArray(casesRes) ? casesRes : []);
      const clientsPayload: any = (clientsRes as any)?.data?.clients || (clientsRes as any)?.clients || (Array.isArray(clientsRes) ? clientsRes : []);
      setCases(casesPayload);
      setClients(clientsPayload);
    } catch (error) {
      console.error('載入下拉選項數據失敗:', error);
    }
  };

  // 分期付款相關函數
  const loadInstallments = async () => {
    try {
      setLoading(true);
      const response = await api.getUnpaidInstallments();
      setInstallments(response || []);
    } catch (error) {
      console.error('載入分期付款記錄失敗:', error);
      message.error('載入分期付款記錄失敗');
    } finally {
      setLoading(false);
    }
  };

  const loadInstallmentStats = async () => {
    try {
      const response = await api.getInstallmentStats();
      setInstallmentStats(response || {
        total: { count: 0, amount: 0 },
        byStatus: {},
        nearDue: 0
      });
    } catch (error) {
      console.error('載入分期付款統計失敗:', error);
    }
  };

  const loadCaseActiveReserves = async (caseId: string) => {
    try {
      const response = await api.getCaseActiveReserves(caseId);
      setCaseActiveReserves(response || []);
    } catch (error) {
      console.error('載入案件備用金失敗:', error);
      setCaseActiveReserves([]);
    }
  };

  // 根據檔案編號搜索案件
  const handleFileNumberSearch = async (value: string) => {
    if (!value.trim()) {
      setCaseInfo(null);
      return;
    }

    try {
      setFileNumberLoading(true);
      const response = await api.getCaseByFileNumber(value.trim());
      setCaseInfo(response);
      
      // 自動填入相關欄位
      form.setFieldsValue({
        caseId: response.id,
        clientId: response.client?.id,
        lawyerId: response.lawyer?.id
      });
      
      message.success(`已找到案件：${response.name}`);
    } catch (error: any) {
      setCaseInfo(null);
      form.setFieldsValue({
        caseId: undefined,
        clientId: undefined,
        lawyerId: undefined
      });
      
      if (error.response?.status === 404) {
        message.warning('找不到對應的案件，請檢查檔案編號是否正確');
      } else {
        message.error('搜索案件失敗');
      }
    } finally {
      setFileNumberLoading(false);
    }
  };

  // 備用金根據檔案編號搜索案件
  const handleReserveFileNumberSearch = async (value: string) => {
    if (!value.trim()) {
      setReserveCaseInfo(null);
      return;
    }

    try {
      setReserveFileNumberLoading(true);
      const response = await api.getCaseByFileNumber(value.trim());
      setReserveCaseInfo(response);
      
      // 自動填入相關欄位
      reserveForm.setFieldsValue({
        caseId: response.id,
        clientId: response.client?.id
      });
      
      message.success(`已找到案件：${response.name}`);
    } catch (error: any) {
      setReserveCaseInfo(null);
      reserveForm.setFieldsValue({
        caseId: undefined,
        clientId: undefined
      });
      
      if (error.response?.status === 404) {
        message.warning('找不到對應的案件，請檢查檔案編號是否正確');
      } else {
        message.error('搜索案件失敗');
      }
    } finally {
      setReserveFileNumberLoading(false);
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      const recordData = {
        ...values,
        date: values.date.format('YYYY-MM-DD'),
        amount: Number(values.amount)
      };

      // 如果是從備用金扣款，添加相關參數
      if (values.isFromReserve && values.type === 'EXPENSE') {
        recordData.isFromReserve = true;
        recordData.reserveId = values.isFromReserve;
      }

      // 調試信息：檢查提交的數據
      if (process.env.NODE_ENV === 'development') {
        console.log('提交的財務記錄數據:', recordData);
        console.log('包含的關聯ID:', {
          caseId: recordData.caseId,
          clientId: recordData.clientId,
          lawyerId: recordData.lawyerId,
          intermediaryId: recordData.intermediaryId,
          reserveId: recordData.reserveId,
          isFromReserve: recordData.isFromReserve
        });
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
      setFileNumber('');
      setCaseInfo(null);
      loadRecords();
      loadStats();
    } catch (error) {
      console.error('保存財務記錄失敗:', error);
      message.error('保存財務記錄失敗');
    }
  };

  const handleEdit = (record: FinancialRecord) => {
    setEditingRecord(record);
    form.setFieldsValue({
      ...record,
      date: dayjs(record.date)
    });
    
    // 如果記錄有關聯的案件信息，設置檔案編號和案件信息
    if (record.case) {
      setFileNumber(record.case.fileNumber || '');
      setCaseInfo({
        id: record.case.id,
        name: record.case.name,
        caseNumber: record.case.caseNumber,
        fileNumber: record.case.fileNumber,
        client: record.client,
        lawyer: record.lawyer
      });
    } else {
      setFileNumber('');
      setCaseInfo(null);
    }
    
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteFinancialRecord(id);
      message.success('財務記錄刪除成功');
      loadRecords();
      loadStats();
    } catch (error) {
      console.error('刪除財務記錄失敗:', error);
      message.error('刪除財務記錄失敗');
    }
  };

  const handleAdd = () => {
    setEditingRecord(null);
    form.resetFields();
    form.setFieldsValue({ type: activeTab });
    setFileNumber('');
    setCaseInfo(null);
    setModalVisible(true);
  };

  const clearFilters = () => {
    setSearchText('');
    setDateRange([null, null]);
    resetToFirstPage();
    updateURLParams({ 
      search: null,
      startDate: null,
      endDate: null
    });
  };

  const handleViewDetail = (record: FinancialRecord) => {
    setViewingRecord(record);
    setDetailModalVisible(true);
  };

  // 備用金相關處理函數
  const handleAddReserve = () => {
    setEditingReserve(null);
    reserveForm.resetFields();
    setReserveModalVisible(true);
  };

  const handleEditReserve = (record: Reserve) => {
    setEditingReserve(record);
    reserveForm.setFieldsValue({
      ...record,
      receivedDate: dayjs(record.receivedDate)
    });
    
    // 設置檔案編號和案件信息
    if (record.case) {
      setReserveFileNumber(record.case.fileNumber || '');
      setReserveCaseInfo({
        id: record.case.id,
        name: record.case.name,
        caseNumber: record.case.caseNumber,
        fileNumber: record.case.fileNumber,
        client: record.client,
        lawyer: null
      });
    } else {
      setReserveFileNumber('');
      setReserveCaseInfo(null);
    }
    
    setReserveModalVisible(true);
  };

  const handleDeleteReserve = async (id: string) => {
    try {
      await api.deleteReserve(id);
      message.success('備用金記錄刪除成功');
      loadReserves();
    } catch (error) {
      console.error('刪除備用金記錄失敗:', error);
      message.error('刪除備用金記錄失敗');
    }
  };

  const handleReserveSubmit = async (values: any) => {
    try {
      const reserveData = {
        ...values,
        receivedDate: values.receivedDate.format('YYYY-MM-DD'),
        initialAmount: Number(values.initialAmount)
      };

      if (editingReserve) {
        await api.updateReserve(editingReserve.id, reserveData);
        message.success('備用金記錄更新成功');
      } else {
        await api.createReserve(reserveData);
        message.success('備用金記錄創建成功');
      }

      setReserveModalVisible(false);
      setEditingReserve(null);
      reserveForm.resetFields();
      loadReserves();
    } catch (error) {
      console.error('保存備用金記錄失敗:', error);
      message.error('保存備用金記錄失敗');
    }
  };

  // 處理搜索
  const handleSearch = (value: string) => {
    setSearchText(value);
    resetToFirstPage();
    updateURLParams({ search: value });
  };

  // 分期付款處理函數
  const handleSetupInstallments = (record: FinancialRecord) => {
    if (record.type !== 'INCOME') {
      message.warning('只有收入記錄可以設定分期付款');
      return;
    }
    setSelectedRecord(record);
    setInstallmentModalVisible(true);
    installmentForm.resetFields();
    
    // 預設建議分期數量
    const suggestedInstallments = Math.min(6, Math.max(2, Math.floor(record.amount / 10000)));
    const installmentAmount = Math.round(record.amount / suggestedInstallments);
    
    // 預設分期計劃
    const defaultInstallments = Array.from({ length: suggestedInstallments }, (_, index) => ({
      amount: index === suggestedInstallments - 1 
        ? record.amount - (installmentAmount * (suggestedInstallments - 1)) 
        : installmentAmount,
      dueDate: dayjs().add(index + 1, 'month').format('YYYY-MM-DD'),
      note: `第 ${index + 1} 期付款`
    }));
    
    installmentForm.setFieldsValue({
      installments: defaultInstallments
    });
  };

  const handleInstallmentSubmit = async (values: any) => {
    if (!selectedRecord) return;
    
    try {
      await api.createInstallmentPlan(selectedRecord.id, values);
      message.success('分期計劃設定成功');
      setInstallmentModalVisible(false);
      
      // 重新載入數據
      if (activeTab === 'INSTALLMENTS') {
        loadInstallments();
        loadInstallmentStats();
      } else {
        loadRecords();
      }
    } catch (error: any) {
      console.error('設定分期計劃失敗:', error);
      message.error(error.response?.data?.message || '設定分期計劃失敗');
    }
  };

  const handleMarkInstallmentPaid = async (installment: PaymentInstallment) => {
    try {
      await api.markInstallmentPaid(installment.id, {
        paidDate: dayjs().format('YYYY-MM-DD'),
        note: '手動標記已付款'
      });
      message.success('已標記為已付款');
      loadInstallments();
      loadInstallmentStats();
    } catch (error: any) {
      console.error('標記付款失敗:', error);
      message.error(error.response?.data?.message || '標記付款失敗');
    }
  };

  // 更新表格列定義，添加創建者信息
  const getColumns = () => {
    const baseColumns = [
      {
        title: '日期',
        dataIndex: 'date',
        key: 'date',
        width: 120,
        render: (date: string) => dayjs(date).format('YYYY-MM-DD'),
        sorter: true
      },
      {
        title: '類型',
        dataIndex: 'type',
        key: 'type',
        width: 100,
        render: (type: string) => {
          const typeMap = {
            INCOME: { color: 'green', text: '收入' },
            EXPENSE: { color: 'red', text: '支出' },
            COMMISSION: { color: 'blue', text: '佣金' }
          };
          const config = typeMap[type as keyof typeof typeMap] || { color: 'default', text: type };
          return <Tag color={config.color}>{config.text}</Tag>;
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
            ${amount.toLocaleString()}
          </Text>
        ),
        sorter: true
      },
      {
        title: '描述',
        dataIndex: 'description',
        key: 'description',
        ellipsis: true
      },
      {
        title: '案件',
        dataIndex: ['case', 'name'],
        key: 'caseName',
        width: 150,
        ellipsis: true,
        render: (text: string, record: FinancialRecord) => {
          if (!record.case) return '-';
          return (
            <Tooltip title={`${record.case.name} (${record.case.fileNumber})`}>
              {record.case.name}
            </Tooltip>
          );
        }
      },
      {
        title: '客戶',
        dataIndex: ['client', 'name'],
        key: 'clientName',
        width: 120,
        render: (text: string) => text || '-'
      },
      {
        title: '創建者',
        dataIndex: ['createdBy', 'name'],
        key: 'createdBy',
        width: 120,
        render: (text: string, record: FinancialRecord) => {
          return record.createdBy?.name || '系統';
        }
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
        key: 'action',
        width: 220,
        fixed: 'right' as const,
        render: (text: any, record: FinancialRecord) => (
          <Space size="small" wrap>
            <Button
              type="link"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleViewDetail(record)}
            >
              查看
            </Button>
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            >
              編輯
            </Button>
            {record.type === 'INCOME' && !record.hasInstallments && (
              <Button
                type="link"
                size="small"
                style={{ color: '#1890ff' }}
                icon={<CalendarOutlined />}
                onClick={() => handleSetupInstallments(record)}
              >
                分期
              </Button>
            )}
            <Button
              type="link"
              size="small"
              danger
              icon={<DeleteOutlined />}
              onClick={() => handleDelete(record.id)}
            >
              刪除
            </Button>
          </Space>
        )
      }
    ];

    return baseColumns;
  };

  return (
    <>
              <SidebarNavigation
          modules={navigationModules}
                                categories={navigationCategories}
                      userPermissions={getUserPermissions()}
                      onModuleClick={(module) => {
            console.log('模塊點擊:', module.name);
          }}
          onCategoryToggle={(categoryId) => {
            console.log('分類切換:', categoryId);
          }}
        />
      <div style={{ padding: '24px' }}>
        <Title level={2}>
          <DollarOutlined /> 財務管理
        </Title>

        {/* 統計卡片 */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={12} md={6}>
            <StatsCard>
              <Statistic
                title="總收入"
                value={stats.byType.find(t => t.type === 'INCOME')?.amount || 0}
                prefix={<RiseOutlined style={{ color: '#52c41a' }} />}
                valueStyle={{ color: '#52c41a' }}
                formatter={(value) => `$${Number(value).toLocaleString()}`}
              />
            </StatsCard>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <StatsCard>
              <Statistic
                title="總支出"
                value={stats.byType.find(t => t.type === 'EXPENSE')?.amount || 0}
                prefix={<FallOutlined style={{ color: '#ff4d4f' }} />}
                valueStyle={{ color: '#ff4d4f' }}
                formatter={(value) => `$${Number(value).toLocaleString()}`}
              />
            </StatsCard>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <StatsCard>
              <Statistic
                title="佣金支出"
                value={stats.commission.total}
                prefix={<TeamOutlined style={{ color: '#fa8c16' }} />}
                valueStyle={{ color: '#fa8c16' }}
                formatter={(value) => `$${Number(value).toLocaleString()}`}
              />
            </StatsCard>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <StatsCard>
              <Statistic
                title="淨收入"
                value={stats.netAmount}
                prefix={<DollarOutlined style={{ color: stats.netAmount >= 0 ? '#52c41a' : '#ff4d4f' }} />}
                valueStyle={{ color: stats.netAmount >= 0 ? '#52c41a' : '#ff4d4f' }}
                formatter={(value) => `$${Number(value).toLocaleString()}`}
              />
            </StatsCard>
          </Col>
        </Row>

        {/* 搜索和過濾 */}
        <SearchContainer>
          <Row gutter={[16, 24]}>
            {/* 日期範圍篩選 */}
            <Col xs={24} sm={12} md={8}>
              <div style={{ marginBottom: 8 }}>
                <Text strong style={{ color: '#1890ff', fontSize: '14px' }}>
                  📅 日期範圍篩選
                </Text>
              </div>
              <RangePicker
                value={dateRange}
                onChange={(dates) => {
                  setDateRange(dates || [null, null]);
                  resetToFirstPage();
                  updateURLParams({
                    startDate: dates?.[0]?.format('YYYY-MM-DD') || null,
                    endDate: dates?.[1]?.format('YYYY-MM-DD') || null
                  });
                }}
                placeholder={['開始日期', '結束日期']}
                style={{ width: '100%' }}
              />
            </Col>
            
            {/* 關鍵字搜索 */}
            <Col xs={24} sm={12} md={10}>
              <div style={{ marginBottom: 8 }}>
                <Text strong style={{ color: '#52c41a', fontSize: '14px' }}>
                  🔍 關鍵字搜索
                </Text>
                <Text type="secondary" style={{ fontSize: '12px', marginLeft: 8 }}>
                  (案件編號、檔案編號、客戶、律師、中介人姓名)
                </Text>
              </div>
              <Search
                placeholder="輸入案件編號、檔案編號、客戶姓名、律師姓名或中介人姓名..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onSearch={handleSearch}
                allowClear
                enterButton={
                  <Button 
                    type="primary" 
                    style={{
                      background: 'linear-gradient(135deg, #52c41a 0%, #389e0d 100%)',
                      border: 'none'
                    }}
                  >
                    搜索
                  </Button>
                }
              />
            </Col>
            
            {/* 操作按鈕 */}
            <Col xs={24} sm={12} md={6}>
              <div style={{ marginBottom: 8 }}>
                <Text strong style={{ color: '#722ed1', fontSize: '14px' }}>
                  ⚡ 操作
                </Text>
              </div>
              <Space>
                <Button 
                  type="primary" 
                  icon={<PlusOutlined />} 
                  onClick={handleAdd}
                  style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    border: 'none'
                  }}
                >
                  新增記錄
                </Button>
                {(searchText || dateRange[0] || dateRange[1]) && (
                  <Button onClick={clearFilters} icon={<ClearOutlined />}>
                    清除篩選
                  </Button>
                )}
              </Space>
            </Col>
          </Row>
        </SearchContainer>

        {/* 主要內容 */}
        <StyledCard
          title={
            <Space>
              <span>
                {activeTab === 'RESERVE' 
                  ? '備用金管理' 
                  : activeTab === 'INSTALLMENTS'
                  ? '分期付款管理'
                  : '財務記錄'
                }
              </span>
              {activeTab !== 'INSTALLMENTS' && (
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={activeTab === 'RESERVE' ? handleAddReserve : handleAdd}
                >
                  {activeTab === 'RESERVE' ? '新增備用金' : `新增${activeTab === 'INCOME' ? '收入' : '支出'}`}
                </Button>
              )}
            </Space>
          }
        >
          <Tabs 
            activeKey={activeTab} 
            onChange={(key) => {
              const newTab = key as 'INCOME' | 'EXPENSE' | 'RESERVE' | 'INSTALLMENTS';
              setActiveTab(newTab);
              resetToFirstPage();
              updateURLParams({ tab: newTab });
            }}
            style={{ marginBottom: 16 }}
          >
            <TabPane tab={<span><RiseOutlined />收入記錄</span>} key="INCOME" />
            <TabPane tab={<span><FallOutlined />支出記錄</span>} key="EXPENSE" />
            <TabPane tab={<span><BankOutlined />備用金管理</span>} key="RESERVE" />
            <TabPane tab={<span><CalendarOutlined />分期付款管理</span>} key="INSTALLMENTS" />
          </Tabs>

          {activeTab === 'RESERVE' ? (
            <Table
              columns={[
                {
                  title: '收到日期',
                  dataIndex: 'receivedDate',
                  key: 'receivedDate',
                  width: 120,
                  render: (date: string) => dayjs(date).format('YYYY-MM-DD')
                },
                {
                  title: '案件信息',
                  key: 'case',
                  width: 200,
                  render: (_, record: Reserve) => (
                    <div>
                      <div><strong>{record.case?.name || '未設定'}</strong></div>
                      <div style={{ fontSize: '12px', color: '#666' }}>
                        {record.case?.fileNumber || '無檔案編號'}
                      </div>
                    </div>
                  )
                },
                {
                  title: '客戶信息',
                  key: 'client',
                  width: 150,
                  render: (_, record: Reserve) => (
                    <div>
                      <div><strong>{record.client?.name || '未設定'}</strong></div>
                      <div style={{ fontSize: '12px', color: '#666' }}>
                        會員編號：{record.client?.memberNumber?.toString().padStart(6, '0') || '未設定'}
                      </div>
                    </div>
                  )
                },
                {
                  title: '狀態',
                  dataIndex: 'status',
                  key: 'status',
                  width: 100,
                  render: (status: string) => {
                    const statusConfig = {
                      'ACTIVE': { color: '#52c41a', text: '使用中' },
                      'DEPLETED': { color: '#fa8c16', text: '已耗盡' },
                      'RETURNED': { color: '#1890ff', text: '已退還' },
                      'CANCELLED': { color: '#ff4d4f', text: '已取消' }
                    };
                    const config = statusConfig[status as keyof typeof statusConfig] || { color: '#666', text: status };
                    return <Tag color={config.color}>{config.text}</Tag>;
                  }
                },
                {
                  title: '初始金額',
                  dataIndex: 'initialAmount',
                  key: 'initialAmount',
                  width: 100,
                  render: (amount: number) => (
                    <Text style={{ color: '#1890ff' }}>
                      ${amount.toLocaleString()}
                    </Text>
                  )
                },
                {
                  title: '剩餘金額',
                  dataIndex: 'currentAmount',
                  key: 'currentAmount',
                  width: 100,
                  render: (amount: number) => (
                    <Text strong style={{ color: amount > 0 ? '#52c41a' : '#ff4d4f' }}>
                      ${amount.toLocaleString()}
                    </Text>
                  )
                },
                {
                  title: '已使用',
                  dataIndex: 'usedAmount',
                  key: 'usedAmount',
                  width: 100,
                  render: (amount: number) => (
                    <Text style={{ color: '#fa8c16' }}>
                      ${amount.toLocaleString()}
                    </Text>
                  )
                },
                {
                  title: '描述',
                  dataIndex: 'description',
                  key: 'description',
                  ellipsis: true,
                  render: (text: string) => text || '無描述'
                },
                {
                  title: '操作',
                  key: 'action',
                  width: 120,
                  fixed: 'right' as const,
                  render: (_, record: Reserve) => (
                    <Space size="small">
                      <Tooltip title="編輯">
                        <Button
                          type="link"
                          icon={<EditOutlined />}
                          onClick={() => handleEditReserve(record)}
                        />
                      </Tooltip>
                      <Popconfirm
                        title="確定要刪除這筆備用金記錄嗎？"
                        onConfirm={() => handleDeleteReserve(record.id)}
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
              ]}
              dataSource={reserves}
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
                onShowSizeChange: handlePageChange
              }}
              scroll={{ x: 1200 }}
            />
          ) : activeTab === 'INSTALLMENTS' ? (
            <div>
              {/* 分期付款統計卡片 */}
              <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                <Col xs={24} sm={8}>
                  <StatsCard>
                    <Statistic
                      title="總分期金額"
                      value={installmentStats.total.amount}
                      prefix={<DollarOutlined style={{ color: '#1890ff' }} />}
                      valueStyle={{ color: '#1890ff' }}
                      formatter={(value) => `$${Number(value).toLocaleString()}`}
                    />
                  </StatsCard>
                </Col>
                <Col xs={24} sm={8}>
                  <StatsCard>
                    <Statistic
                      title="未付款分期"
                      value={installmentStats.byStatus.PENDING?.count || 0}
                      prefix={<AlertOutlined style={{ color: '#fa8c16' }} />}
                      valueStyle={{ color: '#fa8c16' }}
                    />
                  </StatsCard>
                </Col>
                <Col xs={24} sm={8}>
                  <StatsCard>
                    <Statistic
                      title="即將到期"
                      value={installmentStats.nearDue}
                      prefix={<HistoryOutlined style={{ color: '#ff4d4f' }} />}
                      valueStyle={{ color: '#ff4d4f' }}
                      suffix="項"
                    />
                  </StatsCard>
                </Col>
              </Row>

              {/* 分期付款表格 */}
              <Table
                columns={[
                  {
                    title: '收入記錄',
                    key: 'financialRecord',
                    width: 200,
                    render: (_, record: PaymentInstallment) => (
                      <div>
                        <div><strong>{record.financialRecord?.description || '未知收入'}</strong></div>
                        <div style={{ fontSize: '12px', color: '#666' }}>
                          總額: ${record.financialRecord?.amount.toLocaleString() || 0}
                        </div>
                      </div>
                    )
                  },
                  {
                    title: '期數',
                    dataIndex: 'installmentNumber',
                    key: 'installmentNumber',
                    width: 80,
                    render: (num: number) => <Tag color="blue">第 {num} 期</Tag>
                  },
                  {
                    title: '分期金額',
                    dataIndex: 'amount',
                    key: 'amount',
                    width: 120,
                    render: (amount: number) => (
                      <Text strong style={{ color: '#1890ff' }}>
                        ${amount.toLocaleString()}
                      </Text>
                    )
                  },
                  {
                    title: '到期日',
                    dataIndex: 'dueDate',
                    key: 'dueDate',
                    width: 120,
                    render: (date: string, record: PaymentInstallment) => {
                      const dueDate = dayjs(date);
                      const today = dayjs();
                      const isOverdue = dueDate.isBefore(today, 'day');
                      const isNearDue = dueDate.diff(today, 'day') <= 2 && dueDate.diff(today, 'day') >= 0;
                      
                      return (
                        <div>
                          <div style={{ 
                            color: isOverdue ? '#ff4d4f' : isNearDue ? '#fa8c16' : '#000' 
                          }}>
                            {dueDate.format('YYYY-MM-DD')}
                          </div>
                          {isOverdue && <Tag color="red">已逾期</Tag>}
                          {isNearDue && <Tag color="orange">即將到期</Tag>}
                        </div>
                      );
                    }
                  },
                  {
                    title: '狀態',
                    dataIndex: 'status',
                    key: 'status',
                    width: 100,
                    render: (status: PaymentStatus) => {
                      const statusConfig = {
                        'PENDING': { color: '#fa8c16', text: '待付款' },
                        'PAID': { color: '#52c41a', text: '已付款' },
                        'OVERDUE': { color: '#ff4d4f', text: '已逾期' },
                        'CANCELLED': { color: '#666', text: '已取消' }
                      };
                      const config = statusConfig[status] || { color: '#666', text: status };
                      return <Tag color={config.color}>{config.text}</Tag>;
                    }
                  },
                  {
                    title: '案件',
                    key: 'case',
                    width: 150,
                    render: (_, record: PaymentInstallment) => {
                      const caseInfo = record.financialRecord?.case;
                      return caseInfo ? (
                        <div>
                          <div><strong>{caseInfo.name}</strong></div>
                          <div style={{ fontSize: '12px', color: '#666' }}>
                            {caseInfo.caseNumber}
                          </div>
                        </div>
                      ) : '-';
                    }
                  },
                  {
                    title: '客戶',
                    key: 'client',
                    width: 120,
                    render: (_, record: PaymentInstallment) => {
                      const client = record.financialRecord?.client;
                      return client ? client.name : '-';
                    }
                  },
                  {
                    title: '備註',
                    dataIndex: 'note',
                    key: 'note',
                    ellipsis: true,
                    render: (text: string) => text || '-'
                  },
                  {
                    title: '操作',
                    key: 'action',
                    width: 120,
                    fixed: 'right' as const,
                    render: (_, record: PaymentInstallment) => (
                      <Space size="small">
                        {record.status === 'PENDING' && (
                          <Button
                            type="link"
                            size="small"
                            style={{ color: '#52c41a' }}
                            onClick={() => handleMarkInstallmentPaid(record)}
                          >
                            標記已付
                          </Button>
                        )}
                        {record.paidDate && (
                          <Tooltip title={`付款日期: ${dayjs(record.paidDate).format('YYYY-MM-DD')}`}>
                            <Button
                              type="link"
                              size="small"
                              icon={<InfoCircleOutlined />}
                            >
                              詳情
                            </Button>
                          </Tooltip>
                        )}
                      </Space>
                    )
                  }
                ]}
                dataSource={installments}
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
                  onShowSizeChange: handlePageChange
                }}
                scroll={{ x: 1200 }}
              />
            </div>
          ) : (
            <Table
              columns={getColumns()}
              dataSource={records}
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
                onShowSizeChange: handlePageChange
              }}
              scroll={{ x: 1200 }}
            />
          )}
        </StyledCard>

        {/* 詳情查看模態框 */}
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
          width={800}
        >
          {viewingRecord && (
            <div style={{ padding: '16px 0' }}>
              <Row gutter={[16, 16]}>
                <Col span={24}>
                  <div style={{ 
                    background: viewingRecord.type === 'INCOME' ? '#f6ffed' : '#fff2f0',
                    border: `1px solid ${viewingRecord.type === 'INCOME' ? '#b7eb8f' : '#ffccc7'}`,
                    borderRadius: '8px',
                    padding: '16px',
                    marginBottom: '16px'
                  }}>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      marginBottom: '8px'
                    }}>
                      <Text strong style={{ fontSize: '16px' }}>
                        {viewingRecord.type === 'INCOME' ? '�� 收入記錄' : '💸 支出記錄'}
                      </Text>
                      <Text strong style={{ 
                        fontSize: '18px',
                        color: viewingRecord.type === 'INCOME' ? '#52c41a' : '#ff4d4f'
                      }}>
                        {viewingRecord.type === 'INCOME' ? '+' : '-'}${viewingRecord.amount.toLocaleString()}
                      </Text>
                    </div>
                    {viewingRecord.isCommission && (
                      <Tag color="orange" style={{ marginBottom: '8px' }}>
                        佣金記錄
                      </Tag>
                    )}
                    <div>
                      <Text strong>描述：</Text>
                      <Text>{viewingRecord.description}</Text>
                    </div>
                    <div style={{ marginTop: '8px' }}>
                      <Text strong>日期：</Text>
                      <Text>{dayjs(viewingRecord.date).format('YYYY年MM月DD日')}</Text>
                    </div>
                  </div>
                </Col>
              </Row>

              <Row gutter={[16, 16]}>
                <Col span={12}>
                  <Card title="📁 案件信息" size="small">
                    {viewingRecord.case ? (
                      <div>
                        <div><Text strong>案件名稱：</Text>{viewingRecord.case.name}</div>
                        <div style={{ marginTop: '8px' }}>
                          <Text strong>案件編號：</Text>
                          <Tag color="blue">{viewingRecord.case.caseNumber}</Tag>
                        </div>
                        <div style={{ marginTop: '8px' }}>
                          <Text strong>檔案編號：</Text>
                          <Tag color="blue">{viewingRecord.case.fileNumber || '未設定'}</Tag>
                        </div>
                      </div>
                    ) : (
                      <Text type="secondary">未關聯案件</Text>
                    )}
                  </Card>
                </Col>
                <Col span={12}>
                  <Card title="👤 客戶信息" size="small">
                    {viewingRecord.client ? (
                      <div>
                        <div>
                          <Text strong>客戶姓名：</Text>
                          <Tag color="green">{viewingRecord.client.name}</Tag>
                        </div>
                        <div style={{ marginTop: '8px' }}>
                          <Text strong>會員編號：</Text>
                          <Text>{viewingRecord.client.memberNumber.toString().padStart(6, '0')}</Text>
                        </div>
                      </div>
                    ) : (
                      <Text type="secondary">未關聯客戶</Text>
                    )}
                  </Card>
                </Col>
              </Row>

              <Row gutter={[16, 16]} style={{ marginTop: '16px' }}>
                <Col span={12}>
                  <Card title="⚖️ 承辦律師" size="small">
                    {viewingRecord.lawyer ? (
                      <div>
                        <Tag color="purple">{viewingRecord.lawyer.name}</Tag>
                      </div>
                    ) : (
                      <Text type="secondary">未指定律師</Text>
                    )}
                  </Card>
                </Col>
                <Col span={12}>
                  <Card title="🤝 中介人信息" size="small">
                    {viewingRecord.intermediary ? (
                      <div>
                        <div>
                          <Text strong>中介人：</Text>
                          <Tag color="orange">{viewingRecord.intermediary.name}</Tag>
                        </div>
                        <div style={{ marginTop: '8px' }}>
                          <Text strong>佣金比例：</Text>
                          <Text>{(viewingRecord.intermediary.commissionRate * 100).toFixed(1)}%</Text>
                        </div>
                      </div>
                    ) : (
                      <Text type="secondary">無中介人</Text>
                    )}
                  </Card>
                </Col>
              </Row>

              {/* 佣金記錄信息 */}
              {viewingRecord.type === 'INCOME' && viewingRecord.commissionRecords && viewingRecord.commissionRecords.length > 0 && (
                <Row style={{ marginTop: '16px' }}>
                  <Col span={24}>
                    <Card title="💼 產生的佣金記錄" size="small">
                      {viewingRecord.commissionRecords.map((commission, index) => (
                        <div key={index} style={{ 
                          background: '#fff2f0',
                          border: '1px solid #ffccc7',
                          borderRadius: '6px',
                          padding: '12px',
                          marginBottom: index < viewingRecord.commissionRecords!.length - 1 ? '8px' : '0'
                        }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Text>{commission.description}</Text>
                            <Text strong style={{ color: '#ff4d4f' }}>
                              -${commission.amount.toLocaleString()}
                            </Text>
                          </div>
                        </div>
                      ))}
                    </Card>
                  </Col>
                </Row>
              )}
            </div>
          )}
        </Modal>

        {/* 新增/編輯模態框 */}
        <Modal
          title={editingRecord ? '編輯財務記錄' : '新增財務記錄'}
          open={modalVisible}
          onCancel={() => {
            setModalVisible(false);
            setEditingRecord(null);
            form.resetFields();
            setFileNumber('');
            setCaseInfo(null);
          }}
          footer={null}
          width={800}
        >
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            initialValues={{ type: activeTab }}
          >
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="類型"
                  name="type"
                  rules={[{ required: true, message: '請選擇類型' }]}
                >
                  <Select>
                    <Option value="INCOME">收入</Option>
                    <Option value="EXPENSE">支出</Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="金額"
                  name="amount"
                  rules={[
                    { required: true, message: '請輸入金額' },
                    { type: 'number', min: 0.01, message: '金額必須大於 0' }
                  ]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    placeholder="請輸入金額"
                    formatter={value => `$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={value => value!.replace(/\$\s?|(,*)/g, '')}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item
              label="描述"
              name="description"
              rules={[{ required: true, message: '請輸入描述' }]}
            >
              <Input.TextArea rows={3} placeholder="請輸入詳細描述" />
            </Form.Item>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="日期"
                  name="date"
                  rules={[{ required: true, message: '請選擇日期' }]}
                >
                  <DatePicker style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item 
                  label="檔案編號"
                  tooltip="輸入案件的檔案編號，系統將自動關聯案件、客戶和承辦律師"
                >
                  <Input
                    placeholder="請輸入檔案編號（可選）"
                    value={fileNumber}
                    onChange={(e) => setFileNumber(e.target.value)}
                    onBlur={(e) => handleFileNumberSearch(e.target.value)}
                    onPressEnter={(e) => handleFileNumberSearch((e.target as HTMLInputElement).value)}
                    suffix={fileNumberLoading ? <LoadingOutlined /> : null}
                  />
                </Form.Item>
              </Col>
            </Row>

            {/* 案件信息顯示 */}
            {caseInfo && (
              <div style={{ 
                background: '#f6ffed', 
                border: '1px solid #b7eb8f',
                borderRadius: '6px',
                padding: '12px',
                marginBottom: '16px'
              }}>
                <div style={{ marginBottom: '8px', fontWeight: 'bold', color: '#52c41a' }}>
                  ✅ 已關聯案件信息：
                </div>
                <Row gutter={16}>
                  <Col span={8}>
                    <div><strong>案件名稱：</strong>{caseInfo.name}</div>
                    <div><strong>案件編號：</strong>{caseInfo.caseNumber}</div>
                  </Col>
                  <Col span={8}>
                    <div><strong>客戶姓名：</strong>{caseInfo.client?.name || '未設定'}</div>
                    <div><strong>會員編號：</strong>{caseInfo.client?.memberNumber?.toString().padStart(6, '0') || '未設定'}</div>
                  </Col>
                  <Col span={8}>
                    <div><strong>承辦律師：</strong>{caseInfo.lawyer?.name || '未設定'}</div>
                  </Col>
                </Row>
              </div>
            )}

            {/* 隱藏的表單項目，用於存儲關聯ID */}
            <Form.Item name="caseId" style={{ display: 'none' }}>
              <Input />
            </Form.Item>
            <Form.Item name="clientId" style={{ display: 'none' }}>
              <Input />
            </Form.Item>
            <Form.Item name="lawyerId" style={{ display: 'none' }}>
              <Input />
            </Form.Item>

            <Form.Item
              noStyle
              shouldUpdate={(prevValues, currentValues) => 
                prevValues.type !== currentValues.type || 
                prevValues.caseId !== currentValues.caseId
              }
            >
              {({ getFieldValue }) => {
                const currentType = getFieldValue('type');
                const currentCaseId = getFieldValue('caseId');
                
                return (
                  <>
                    {currentType === 'INCOME' && (
                      <Form.Item label="案源中介人" name="intermediaryId">
                        <Select
                          placeholder="選擇中介人（可選，將自動計算佣金）"
                          allowClear
                          showSearch
                          optionFilterProp="children"
                        >
                          {intermediaries.map(i => (
                            <Option key={i.id} value={i.id}>
                              {i.name} ({(i.commissionRate * 100).toFixed(1)}%)
                            </Option>
                          ))}
                        </Select>
                      </Form.Item>
                    )}
                    
                    {currentType === 'EXPENSE' && (
                      <>
                        {currentCaseId ? (
                          <Form.Item 
                            label="從備用金扣款" 
                            name="isFromReserve"
                            tooltip="選擇備用金將從案件的備用金中扣除此項支出"
                          >
                            <Select
                              placeholder="選擇備用金（可選）"
                              allowClear
                              showSearch
                              optionFilterProp="children"
                              onFocus={() => loadCaseActiveReserves(currentCaseId)}
                              notFoundContent={
                                caseActiveReserves.length === 0 ? 
                                "此案件沒有可用的備用金" : 
                                "沒有找到備用金"
                              }
                            >
                              {caseActiveReserves.map(reserve => (
                                <Option key={reserve.id} value={reserve.id}>
                                  💰 ${reserve.currentAmount.toLocaleString()} 
                                  ({reserve.client?.name}) - 
                                  {reserve.description || '無描述'}
                                </Option>
                              ))}
                            </Select>
                          </Form.Item>
                        ) : (
                          <div style={{
                            background: '#fff7e6',
                            border: '1px solid #ffd591',
                            borderRadius: '6px',
                            padding: '12px',
                            marginBottom: '16px'
                          }}>
                            <div style={{ color: '#fa8c16', marginBottom: '8px' }}>
                              💡 <strong>提示：備用金扣款功能</strong>
                            </div>
                            <div style={{ color: '#595959', fontSize: '14px' }}>
                              要使用備用金扣款功能，請先在上方「檔案編號」欄位輸入案件的檔案編號來關聯案件。
                              <br />
                              關聯案件後，此處將顯示該案件的可用備用金選項。
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </>
                );
              }}
            </Form.Item>

            <Divider />

            <Form.Item>
              <Space>
                <Button type="primary" htmlType="submit">
                  {editingRecord ? '更新' : '創建'}
                </Button>
                <Button onClick={() => {
                  setModalVisible(false);
                  setEditingRecord(null);
                  form.resetFields();
                  setFileNumber('');
                  setCaseInfo(null);
                }}>
                  取消
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </Modal>

        {/* 分期付款設定模態框 */}
        <Modal
          title="設定分期付款計劃"
          open={installmentModalVisible}
          onCancel={() => {
            setInstallmentModalVisible(false);
            setSelectedRecord(null);
            installmentForm.resetFields();
          }}
          footer={null}
          width={800}
        >
          {selectedRecord && (
            <div style={{ marginBottom: 24 }}>
              <div style={{ 
                background: '#f6ffed', 
                border: '1px solid #b7eb8f',
                borderRadius: '6px',
                padding: '16px'
              }}>
                <div style={{ marginBottom: '8px', fontWeight: 'bold', color: '#52c41a' }}>
                  💰 收入記錄信息：
                </div>
                <Row gutter={16}>
                  <Col span={8}>
                    <div><strong>描述：</strong>{selectedRecord.description}</div>
                    <div><strong>總金額：</strong>${selectedRecord.amount.toLocaleString()}</div>
                  </Col>
                  <Col span={8}>
                    <div><strong>案件：</strong>{selectedRecord.case?.name || '未關聯'}</div>
                    <div><strong>客戶：</strong>{selectedRecord.client?.name || '未關聯'}</div>
                  </Col>
                  <Col span={8}>
                    <div><strong>記錄日期：</strong>{dayjs(selectedRecord.date).format('YYYY-MM-DD')}</div>
                  </Col>
                </Row>
              </div>
            </div>
          )}

          <Form
            form={installmentForm}
            layout="vertical"
            onFinish={handleInstallmentSubmit}
          >
            <Form.List name="installments">
              {(fields, { add, remove }) => (
                <>
                  <div style={{ marginBottom: 16 }}>
                    <Text strong>分期付款計劃</Text>
                    <Text type="secondary" style={{ marginLeft: 8 }}>
                      （建議分期數：2-24期）
                    </Text>
                  </div>
                  
                  {fields.map(({ key, name, ...restField }) => (
                    <div key={key} style={{ 
                      border: '1px solid #d9d9d9',
                      borderRadius: '6px',
                      padding: '16px',
                      marginBottom: '16px',
                      position: 'relative'
                    }}>
                      <div style={{ 
                        position: 'absolute',
                        top: '8px',
                        right: '8px'
                      }}>
                        <Tag color="blue">第 {name + 1} 期</Tag>
                        {fields.length > 1 && (
                          <Button
                            type="text"
                            danger
                            size="small"
                            icon={<DeleteOutlined />}
                            onClick={() => remove(name)}
                          />
                        )}
                      </div>
                      
                      <Row gutter={16}>
                        <Col span={8}>
                          <Form.Item
                            {...restField}
                            name={[name, 'amount']}
                            label="分期金額"
                            rules={[
                              { required: true, message: '請輸入分期金額' },
                              { type: 'number', min: 0.01, message: '金額必須大於0' }
                            ]}
                          >
                            <InputNumber
                              style={{ width: '100%' }}
                              placeholder="請輸入金額"
                              min={0.01}
                              precision={2}
                              formatter={value => `$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            {...restField}
                            name={[name, 'dueDate']}
                            label="到期日期"
                            rules={[{ required: true, message: '請選擇到期日期' }]}
                          >
                            <DatePicker
                              style={{ width: '100%' }}
                              placeholder="選擇到期日期"
                              format="YYYY-MM-DD"
                              disabledDate={(current) => current && current < dayjs().startOf('day')}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            {...restField}
                            name={[name, 'note']}
                            label="備註"
                          >
                            <Input placeholder="輸入備註（可選）" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </div>
                  ))}
                  
                  <div style={{ textAlign: 'center', marginBottom: 24 }}>
                    <Button
                      type="dashed"
                      onClick={() => add({
                        amount: 0,
                        dueDate: dayjs().add(fields.length + 1, 'month').format('YYYY-MM-DD'),
                        note: `第 ${fields.length + 1} 期付款`
                      })}
                      icon={<PlusOutlined />}
                      disabled={fields.length >= 24}
                    >
                      新增分期 {fields.length >= 24 && '（已達上限）'}
                    </Button>
                  </div>
                </>
              )}
            </Form.List>

            <div style={{ 
              background: '#fff7e6',
              border: '1px solid #ffd591',
              borderRadius: '6px',
              padding: '12px',
              marginBottom: '16px'
            }}>
              <div style={{ color: '#fa8c16', marginBottom: '8px' }}>
                💡 <strong>溫馨提示：</strong>
              </div>
              <ul style={{ color: '#595959', fontSize: '14px', margin: 0, paddingLeft: 16 }}>
                <li>建議分期數為2-24期，可根據實際需要調整</li>
                <li>系統會在到期前2天發送提醒通知</li>
                <li>過了到期日即為逾期狀態</li>
                <li>設定後可以在「分期付款管理」標籤頁中查看和管理</li>
              </ul>
            </div>

            <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
              <Space>
                <Button
                  onClick={() => {
                    setInstallmentModalVisible(false);
                    setSelectedRecord(null);
                    installmentForm.resetFields();
                  }}
                >
                  取消
                </Button>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                >
                  創建分期計劃
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </Modal>

        {/* 備用金模態框 */}
        <Modal
          title={editingReserve ? '編輯備用金' : '新增備用金'}
          open={reserveModalVisible}
          onCancel={() => {
            setReserveModalVisible(false);
            setEditingReserve(null);
            reserveForm.resetFields();
            setReserveFileNumber('');
            setReserveCaseInfo(null);
          }}
          footer={null}
          width={800}
        >
          <Form
            form={reserveForm}
            layout="vertical"
            onFinish={handleReserveSubmit}
          >
            <Form.Item 
              label="檔案編號"
              tooltip="輸入案件的檔案編號，系統將自動關聯案件和客戶"
              rules={[{ required: true, message: '請輸入檔案編號' }]}
            >
              <Input
                placeholder="請輸入檔案編號"
                value={reserveFileNumber}
                onChange={(e) => setReserveFileNumber(e.target.value)}
                onBlur={(e) => handleReserveFileNumberSearch(e.target.value)}
                onPressEnter={(e) => handleReserveFileNumberSearch((e.target as HTMLInputElement).value)}
                suffix={reserveFileNumberLoading ? <LoadingOutlined /> : null}
              />
            </Form.Item>

            {/* 案件信息顯示 */}
            {reserveCaseInfo && (
              <div style={{ 
                background: '#f6ffed', 
                border: '1px solid #b7eb8f',
                borderRadius: '6px',
                padding: '12px',
                marginBottom: '16px'
              }}>
                <div style={{ marginBottom: '8px', fontWeight: 'bold', color: '#52c41a' }}>
                  ✅ 已關聯案件信息：
                </div>
                <Row gutter={16}>
                  <Col span={8}>
                    <div><strong>案件名稱：</strong>{reserveCaseInfo.name}</div>
                    <div><strong>案件編號：</strong>{reserveCaseInfo.caseNumber}</div>
                  </Col>
                  <Col span={8}>
                    <div><strong>客戶姓名：</strong>{reserveCaseInfo.client?.name || '未設定'}</div>
                    <div><strong>會員編號：</strong>{reserveCaseInfo.client?.memberNumber?.toString().padStart(6, '0') || '未設定'}</div>
                  </Col>
                  <Col span={8}>
                    <div><strong>承辦律師：</strong>{reserveCaseInfo.lawyer?.name || '未設定'}</div>
                  </Col>
                </Row>
              </div>
            )}

            {/* 隱藏的表單項目，用於存儲關聯ID */}
            <Form.Item name="caseId" style={{ display: 'none' }}>
              <Input />
            </Form.Item>
            <Form.Item name="clientId" style={{ display: 'none' }}>
              <Input />
            </Form.Item>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="initialAmount"
                  label="初始金額"
                  rules={[
                    { required: true, message: '請輸入初始金額' },
                    { type: 'number', min: 0.01, message: '金額必須大於0' }
                  ]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    placeholder="請輸入金額"
                    min={0.01}
                    precision={2}
                    formatter={value => `$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="receivedDate"
                  label="收到日期"
                  rules={[{ required: true, message: '請選擇收到日期' }]}
                >
                  <DatePicker
                    style={{ width: '100%' }}
                    placeholder="選擇日期"
                    format="YYYY-MM-DD"
                  />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item
              name="description"
              label="描述"
            >
              <Input.TextArea
                rows={3}
                placeholder="輸入備用金描述（可選）"
              />
            </Form.Item>

            <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
              <Space>
                <Button
                  onClick={() => {
                    setReserveModalVisible(false);
                    setEditingReserve(null);
                    reserveForm.resetFields();
                  }}
                >
                  取消
                </Button>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                >
                  {editingReserve ? '更新' : '創建'}
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </Modal>
      </div>
    </>
  );
};

export default FinancialManagement; 