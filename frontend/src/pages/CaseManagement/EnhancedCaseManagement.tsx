import React, { useState, useEffect, useCallback } from 'react';
import { 
  Button, 
  Space, 
  Tag, 
  Tooltip, 
  Modal, 
  Form, 
  Input, 
  Select, 
  DatePicker, 
  message,
  Typography,
  Row,
  Col,
  Card
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  SearchOutlined,
  FilterOutlined,
  ExportOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import { UnifiedPageLayout } from '../../components/layout/UnifiedPageLayout';
import { ResponsiveTable, useEnhancedResponsive } from '../../components/common/EnhancedResponsive';
import { EnhancedLoading } from '../../components/common/EnhancedLoadingStates';
import { useErrorHandler, ErrorType } from '../../components/common/EnhancedErrorHandling';
import { EnhancedForm, FormFieldGroup } from '../../components/common/EnhancedForm';
import { SidebarNavigation } from '../../components/SidebarNavigation';
import { navigationModules, navigationCategories } from '../../components/SidebarNavigation/navigationConfig';
import api from '../../services/api';
import type { CaseData, Client, User } from '../../types';
import { formatDate } from '../../utils/dateUtils';
import styled from 'styled-components';
import { theme } from '../../styles/theme';

const { Text } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

// 搜索和過濾器卡片
const FilterCard = styled(Card)`
  margin-bottom: ${theme.spacing.lg};
  border-radius: ${theme.borderRadius.large};
  box-shadow: ${theme.shadows.small};
  
  .ant-card-body {
    padding: ${theme.spacing.lg};
  }
`;

// 案件狀態標籤樣式
const getStatusColor = (status: string) => {
  const colorMap: Record<string, string> = {
    'ACTIVE': '#52c41a',
    'PENDING': '#faad14', 
    'COMPLETED': '#1890ff',
    'CANCELLED': '#f5222d',
    'ON_HOLD': '#722ed1'
  };
  return colorMap[status] || '#d9d9d9';
};

const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    'ACTIVE': '進行中',
    'PENDING': '待處理',
    'COMPLETED': '已完成', 
    'CANCELLED': '已取消',
    'ON_HOLD': '暫停'
  };
  return textMap[status] || status;
};

export const EnhancedCaseManagement: React.FC = () => {
  // 狀態管理
  const [cases, setCases] = useState<CaseData[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [lawyers, setLawyers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCase, setEditingCase] = useState<CaseData | null>(null);
  const [selectedRowKeys, setSelectedRowKeys] = useState<string[]>([]);
  
  // 搜索和過濾
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [lawyerFilter, setLawyerFilter] = useState<string>('');
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null] | null>(null);
  
  // Hooks
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { isMobile, isTablet } = useEnhancedResponsive();
  const { error, handleError, clearError } = useErrorHandler();

  // 載入數據
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      clearError();
      
      const [casesRes, clientsRes, lawyersRes] = await Promise.all([
        api.get('/cases'),
        api.get('/clients'), 
        api.get('/users?role=LAWYER')
      ]);
      
      setCases(casesRes.data.data || []);
      setClients(clientsRes.data.data || []);
      setLawyers(lawyersRes.data.data || []);
    } catch (error: any) {
      handleError(error, { context: 'load_case_data' });
    } finally {
      setLoading(false);
    }
  }, [handleError, clearError]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // 過濾數據
  const filteredCases = cases.filter(caseItem => {
    const matchesSearch = !searchText || 
      caseItem.name.toLowerCase().includes(searchText.toLowerCase()) ||
      caseItem.caseNumber.toLowerCase().includes(searchText.toLowerCase());
    
    const matchesStatus = !statusFilter || caseItem.status === statusFilter;
    const matchesLawyer = !lawyerFilter || caseItem.lawyerId === lawyerFilter;
    
    const matchesDate = !dateRange || (
      dayjs(caseItem.startDate).isAfter(dateRange[0]?.startOf('day')) &&
      dayjs(caseItem.startDate).isBefore(dateRange[1]?.endOf('day'))
    );
    
    return matchesSearch && matchesStatus && matchesLawyer && matchesDate;
  });

  // 新增/編輯案件
  const handleSaveCase = async (values: any) => {
    try {
      setSubmitting(true);
      
      const caseData = {
        ...values,
        startDate: values.startDate?.toISOString(),
        endDate: values.endDate?.toISOString()
      };
      
      if (editingCase) {
        await api.put(`/cases/${editingCase.id}`, caseData);
        message.success('案件更新成功');
      } else {
        await api.post('/cases', caseData);
        message.success('案件創建成功');
      }
      
      setModalVisible(false);
      setEditingCase(null);
      form.resetFields();
      loadData();
    } catch (error: any) {
      handleError(error, { context: 'save_case' });
    } finally {
      setSubmitting(false);
    }
  };

  // 刪除案件
  const handleDeleteCase = async (caseId: string) => {
    try {
      await api.delete(`/cases/${caseId}`);
      message.success('案件刪除成功');
      loadData();
    } catch (error: any) {
      handleError(error, { context: 'delete_case' });
    }
  };

  // 批量刪除
  const handleBatchDelete = async () => {
    if (selectedRowKeys.length === 0) return;
    
    Modal.confirm({
      title: '確認刪除',
      content: `確定要刪除選中的 ${selectedRowKeys.length} 個案件嗎？`,
      okText: '刪除',
      okType: 'danger',
      cancelText: '取消',
      onOk: async () => {
        try {
          await Promise.all(
            selectedRowKeys.map(id => api.delete(`/cases/${id}`))
          );
          message.success('批量刪除成功');
          setSelectedRowKeys([]);
          loadData();
        } catch (error: any) {
          handleError(error, { context: 'batch_delete' });
        }
      }
    });
  };

  // 表格列配置
  const columns = [
    {
      title: '案件編號',
      dataIndex: 'caseNumber',
      key: 'caseNumber',
      width: 120,
      fixed: isMobile ? undefined : 'left' as const
    },
    {
      title: '案件名稱',
      dataIndex: 'name',
      key: 'name',
      width: 200,
      ellipsis: true,
      render: (text: string, record: CaseData) => (
        <Tooltip title={text}>
          <Button 
            type="link" 
            onClick={() => navigate(`/case-management/${record.id}`)}
            style={{ padding: 0, height: 'auto' }}
          >
            {text}
          </Button>
        </Tooltip>
      )
    },
    {
      title: '客戶名稱',
      dataIndex: 'clientName',
      key: 'clientName',
      width: 120,
      render: (text: string, record: CaseData) => (
        clients.find(c => c.id === record.clientId)?.name || '未知'
      )
    },
    {
      title: '負責律師',
      dataIndex: 'lawyerId',
      key: 'lawyerId',
      width: 120,
      render: (lawyerId: string) => (
        lawyers.find(l => l.id === lawyerId)?.name || '未分配'
      )
    },
    {
      title: '案件狀態',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>
          {getStatusText(status)}
        </Tag>
      )
    },
    {
      title: '開始日期',
      dataIndex: 'startDate',
      key: 'startDate',
      width: 110,
      render: (date: string) => formatDate(date)
    },
    {
      title: '操作',
      key: 'actions',
      width: 140,
      fixed: isMobile ? undefined : 'right' as const,
      render: (_: any, record: CaseData) => (
        <Space size="small">
          <Tooltip title="查看詳情">
            <Button
              type="text"
              icon={<EyeOutlined />}
              size="small"
              onClick={() => navigate(`/case-management/${record.id}`)}
            />
          </Tooltip>
          <Tooltip title="編輯">
            <Button
              type="text"
              icon={<EditOutlined />}
              size="small"
              onClick={() => {
                setEditingCase(record);
                form.setFieldsValue({
                  ...record,
                  startDate: record.startDate ? dayjs(record.startDate) : null,
                  endDate: record.expectedEndDate ? dayjs(record.expectedEndDate) : null
                });
                setModalVisible(true);
              }}
            />
          </Tooltip>
          <Tooltip title="刪除">
            <Button
              type="text"
              icon={<DeleteOutlined />}
              size="small"
              danger
              onClick={() => {
                Modal.confirm({
                  title: '確認刪除',
                  content: `確定要刪除案件「${record.name}」嗎？`,
                  okText: '刪除',
                  okType: 'danger',
                  cancelText: '取消',
                  onOk: () => handleDeleteCase(record.id)
                });
              }}
            />
          </Tooltip>
        </Space>
      )
    }
  ];

  // 移動端卡片渲染
  const mobileCardRender = (record: CaseData) => (
    <Card size="small" style={{ marginBottom: 8 }}>
      <Row gutter={[8, 8]}>
        <Col span={24}>
          <Space style={{ width: '100%', justifyContent: 'space-between' }}>
            <Text strong>{record.name}</Text>
            <Tag color={getStatusColor(record.status)}>
              {getStatusText(record.status)}
            </Tag>
          </Space>
        </Col>
        <Col span={12}>
          <Text type="secondary">案件編號：</Text>
          <Text>{record.caseNumber}</Text>
        </Col>
        <Col span={12}>
          <Text type="secondary">開始日期：</Text>
          <Text>{formatDate(record.startDate)}</Text>
        </Col>
        <Col span={24}>
          <Space>
            <Button 
              size="small" 
              icon={<EyeOutlined />}
              onClick={() => navigate(`/case-management/${record.id}`)}
            >
              查看
            </Button>
            <Button 
              size="small" 
              icon={<EditOutlined />}
              onClick={() => {
                setEditingCase(record);
                form.setFieldsValue({
                  ...record,
                  startDate: record.startDate ? dayjs(record.startDate) : null,
                  endDate: record.expectedEndDate ? dayjs(record.expectedEndDate) : null
                });
                setModalVisible(true);
              }}
            >
              編輯
            </Button>
          </Space>
        </Col>
      </Row>
    </Card>
  );

  // 頁面操作按鈕
  const pageActions = (
    <Space wrap>
      <Button
        type="primary"
        icon={<PlusOutlined />}
        onClick={() => {
          setEditingCase(null);
          form.resetFields();
          setModalVisible(true);
        }}
      >
        新增案件
      </Button>
      
      {selectedRowKeys.length > 0 && (
        <Button
          danger
          icon={<DeleteOutlined />}
          onClick={handleBatchDelete}
        >
          批量刪除 ({selectedRowKeys.length})
        </Button>
      )}
      
      <Button
        icon={<ExportOutlined />}
        onClick={() => {
          // 導出功能
          message.info('導出功能開發中');
        }}
      >
        導出數據
      </Button>
    </Space>
  );

  return (
    <>
      <SidebarNavigation 
        modules={navigationModules}
        categories={navigationCategories}
      />
      <UnifiedPageLayout
        title="案件管理"
        subtitle={`共 ${filteredCases.length} 個案件`}
        actions={pageActions}
        loading={loading}
        error={error}
        onRetry={loadData}
      >
        {/* 搜索和過濾器 */}
        <FilterCard>
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={8}>
              <Input
                placeholder="搜索案件名稱或編號"
                prefix={<SearchOutlined />}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                allowClear
              />
            </Col>
            
            <Col xs={24} sm={4}>
              <Select
                placeholder="案件狀態"
                value={statusFilter}
                onChange={setStatusFilter}
                allowClear
                style={{ width: '100%' }}
              >
                <Option value="">全部狀態</Option>
                <Option value="ACTIVE">進行中</Option>
                <Option value="PENDING">待處理</Option>
                <Option value="COMPLETED">已完成</Option>
                <Option value="CANCELLED">已取消</Option>
                <Option value="ON_HOLD">暫停</Option>
              </Select>
            </Col>
            
            <Col xs={24} sm={4}>
              <Select
                placeholder="負責律師"
                value={lawyerFilter}
                onChange={setLawyerFilter}
                allowClear
                style={{ width: '100%' }}
              >
                <Option value="">全部律師</Option>
                {lawyers.map(lawyer => (
                  <Option key={lawyer.id} value={lawyer.id}>
                    {lawyer.name}
                  </Option>
                ))}
              </Select>
            </Col>
            
            <Col xs={24} sm={8}>
              <RangePicker
                placeholder={['開始日期', '結束日期']}
                value={dateRange}
                onChange={setDateRange}
                style={{ width: '100%' }}
              />
            </Col>
          </Row>
        </FilterCard>

        {/* 案件列表 */}
        <ResponsiveTable
          columns={columns}
          dataSource={filteredCases}
          loading={loading}
          rowKey="id"
          pagination={{
            total: filteredCases.length,
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total: number, range: [number, number]) =>
              `第 ${range[0]}-${range[1]} 項，共 ${total} 項`
          }}
          rowSelection={{
            selectedRowKeys,
            onChange: setSelectedRowKeys,
            selections: [
              {
                key: 'all',
                text: '選擇全部',
                onSelect: () => {
                  setSelectedRowKeys(filteredCases.map(item => item.id));
                }
              },
              {
                key: 'none',
                text: '清除選擇',
                onSelect: () => {
                  setSelectedRowKeys([]);
                }
              }
            ]
          }}
          mobileCardRender={mobileCardRender}
        />

        {/* 新增/編輯案件模態框 */}
        <Modal
          title={editingCase ? '編輯案件' : '新增案件'}
          open={modalVisible}
          onCancel={() => {
            setModalVisible(false);
            setEditingCase(null);
            form.resetFields();
          }}
          footer={null}
          width={isMobile ? '95%' : 800}
          destroyOnClose
        >
          <EnhancedForm
            form={form}
            onSubmit={handleSaveCase}
            loading={submitting}
            submitText={editingCase ? '更新案件' : '創建案件'}
            showReset={false}
            showCancel
            onCancel={() => {
              setModalVisible(false);
              setEditingCase(null);
            }}
            sections={[
              {
                key: 'basic',
                title: '基本信息',
                children: (
                  <FormFieldGroup columns={isMobile ? 1 : 2}>
                    <Form.Item
                      name="name"
                      label="案件名稱"
                      rules={[{ required: true, message: '請輸入案件名稱' }]}
                    >
                      <Input placeholder="請輸入案件名稱" />
                    </Form.Item>

                    <Form.Item
                      name="caseNumber"
                      label="案件編號"
                      rules={[{ required: true, message: '請輸入案件編號' }]}
                    >
                      <Input placeholder="請輸入案件編號" />
                    </Form.Item>

                    <Form.Item
                      name="clientId"
                      label="客戶"
                      rules={[{ required: true, message: '請選擇客戶' }]}
                    >
                      <Select placeholder="請選擇客戶" showSearch>
                        {clients.map(client => (
                          <Option key={client.id} value={client.id}>
                            {client.name}
                          </Option>
                        ))}
                      </Select>
                    </Form.Item>

                    <Form.Item
                      name="lawyerId"
                      label="負責律師"
                      rules={[{ required: true, message: '請選擇負責律師' }]}
                    >
                      <Select placeholder="請選擇負責律師" showSearch>
                        {lawyers.map(lawyer => (
                          <Option key={lawyer.id} value={lawyer.id}>
                            {lawyer.name}
                          </Option>
                        ))}
                      </Select>
                    </Form.Item>

                    <Form.Item
                      name="type"
                      label="案件類型"
                      rules={[{ required: true, message: '請選擇案件類型' }]}
                    >
                      <Select placeholder="請選擇案件類型">
                        <Option value="CIVIL">民事案件</Option>
                        <Option value="CRIMINAL">刑事案件</Option>
                        <Option value="ADMINISTRATIVE">行政案件</Option>
                        <Option value="COMMERCIAL">商事案件</Option>
                      </Select>
                    </Form.Item>

                    <Form.Item
                      name="status"
                      label="案件狀態"
                      rules={[{ required: true, message: '請選擇案件狀態' }]}
                    >
                      <Select placeholder="請選擇案件狀態">
                        <Option value="ACTIVE">進行中</Option>
                        <Option value="PENDING">待處理</Option>
                        <Option value="COMPLETED">已完成</Option>
                        <Option value="CANCELLED">已取消</Option>
                        <Option value="ON_HOLD">暫停</Option>
                      </Select>
                    </Form.Item>

                    <Form.Item
                      name="startDate"
                      label="開始日期"
                      rules={[{ required: true, message: '請選擇開始日期' }]}
                    >
                      <DatePicker style={{ width: '100%' }} />
                    </Form.Item>

                    <Form.Item
                      name="endDate"
                      label="結束日期"
                    >
                      <DatePicker style={{ width: '100%' }} />
                    </Form.Item>
                  </FormFieldGroup>
                )
              },
              {
                key: 'details',
                title: '詳細信息',
                children: (
                  <FormFieldGroup columns={1}>
                    <Form.Item
                      name="description"
                      label="案件描述"
                    >
                      <Input.TextArea 
                        rows={4} 
                        placeholder="請輸入案件詳細描述" 
                      />
                    </Form.Item>

                    <Form.Item
                      name="opposingParty"
                      label="對方當事人"
                    >
                      <Input placeholder="請輸入對方當事人信息" />
                    </Form.Item>

                    <Form.Item
                      name="courtName"
                      label="審理法院"
                    >
                      <Input placeholder="請輸入審理法院名稱" />
                    </Form.Item>
                  </FormFieldGroup>
                )
              }
            ]}
          />
        </Modal>
      </UnifiedPageLayout>
    </>
  );
};

export default EnhancedCaseManagement;
