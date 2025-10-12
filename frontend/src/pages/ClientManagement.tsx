import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, message, Popconfirm, Select, Space, Tag, Tabs, DatePicker, Card, Row, Col, Statistic } from 'antd';
import { LinkOutlined, FileOutlined, PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, EyeOutlined, UserOutlined, PhoneOutlined, MailOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import api from '../services/api';
import type { components } from '../types/api';
type ApiClient = components['schemas']['Client'] | any;
import ClientInfoModal from '../components/ClientInfoModal';
import ClientDocumentList from '../components/ClientDocuments/ClientDocumentList';
import { CaseData } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { usePaginationWithURL } from '../hooks/usePaginationWithURL';
import DynamicSelect from '../components/DynamicSelect';

import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';
import { ActionButtons, CommonActions } from '../components/common/ActionButtons';

interface LocalClient {
  id: string;
  memberNumber: string;
  name: string;
  gender?: string;
  address?: string;
  email?: string;
  phone?: string;
  bankAccount?: string;
  wechatId?: string;
  idNumber?: string;
  birthDate?: string;
  source?: string;
  createdAt: string;
  type?: string;
  relatedCases?: CaseData[];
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
    cases: number;
    documents: number;
    financialRecords: number;
  };
}

interface RelatedCase {
  id: string;
  caseNumber: string;
  name: string;
  status: string;
  type: string;
  clientId: string;
  opposingParty: string;
  role?: string;
}

// 案件類型映射
const caseTypeMap: Record<string, string> = {
  CIVIL: '民事',
  CRIMINAL: '刑事',
  ADMINISTRATIVE: '行政',
  FAMILY: '家事',
  CORPORATE: '公司',
  OTHER: '其他',
};

// 關聯角色映射
const roleMap: Record<string, { text: string; color: string }> = {
  CLIENT: { text: '我方客戶', color: 'blue' },
  OPPOSING_PARTY: { text: '對方當事人', color: 'red' },
};

const ClientManagement: React.FC = () => {
  const { user } = useAuth();
  const [clients, setClients] = useState<LocalClient[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingClient, setEditingClient] = useState<LocalClient | null>(null);
  const [form] = Form.useForm();
  const [relatedCasesModalVisible, setRelatedCasesModalVisible] = useState(false);
  const [selectedClient, setSelectedClient] = useState<LocalClient | null>(null);
  const [relatedCases, setRelatedCases] = useState<RelatedCase[]>([]);
  const [loadingRelatedCases, setLoadingRelatedCases] = useState(false);
  const [isClientInfoModalVisible, setIsClientInfoModalVisible] = useState(false);
  const [clientDetail, setClientDetail] = useState<LocalClient | null>(null);
  const [searchName, setSearchName] = useState('');
  const [isClientDocumentModalVisible, setIsClientDocumentModalVisible] = useState(false);
  const [selectedClientForDocuments, setSelectedClientForDocuments] = useState<LocalClient | null>(null);

  // 添加狀態來存儲來源配置
  const [sourceConfigs, setSourceConfigs] = useState<Record<string, string>>({});

  // 使用分頁 Hook
  const {
    pagination,
    handlePageChange,
    resetToFirstPage,
    setTotal,
    updateURLParams
  } = usePaginationWithURL();

  // 獲取來源配置
  const fetchSourceConfigs = async () => {
    try {
      const response = await api.getSystemConfigs({
        category: 'CLIENT_SOURCE',
        page: 1,
        pageSize: 1000,
        isActive: true
      });
      
      const configMap: Record<string, string> = {};
      response.configs.forEach((config: any) => {
        configMap[config.key] = config.label;
      });
      
      setSourceConfigs(configMap);
    } catch (error) {
      console.error('獲取來源配置失敗:', error);
    }
  };

  // 搜索狀態
  const [searchQuery, setSearchQuery] = useState<string>('');

  // 搜索處理
  const handleSearch = (value: string) => {
    setSearchQuery(value);
    resetToFirstPage(); // 搜索時回到第一頁
  };

  const fetchClients = async () => {
    setLoading(true);
          try {
        const params: any = {
          page: pagination.current,
          limit: pagination.pageSize
        };
        
        if (searchQuery) {
          params.search = searchQuery;
        }
        
        const response = await api.getClients(params);
        const payload = response as any;
        const toLocalClient = (c: any): LocalClient => ({
          id: c.id ?? '',
          memberNumber: String((c as any).memberNumber ?? '0'),
          name: c.name ?? '',
          gender: (c as any).gender,
          address: c.address,
          email: c.email,
          phone: c.phone,
          bankAccount: (c as any).bankAccount,
          wechatId: (c as any).wechatId,
          idNumber: (c as any).idNumber,
          birthDate: (c as any).birthDate,
          source: (c as any).source,
          createdAt: c.createdAt ?? new Date().toISOString(),
          type: (c as any).type,
          relatedCases: Array.isArray((c as any).relatedCases) ? (c as any).relatedCases : [],
          updatedAt: c.updatedAt ?? c.createdAt ?? new Date().toISOString(),
          createdBy: (c as any).createdBy,
          updatedBy: (c as any).updatedBy,
          _count: (c as any)._count
        });

        if (payload?.success && payload.data?.clients) {
          setClients((payload.data.clients as any[]).map(toLocalClient));
          setTotal(payload.data.pagination?.total || (payload.data.clients as any[]).length || 0);
        } else if (Array.isArray(payload)) {
          setClients((payload as any[]).map(toLocalClient));
          setTotal((payload as any[]).length);
        } else if (payload?.clients) {
          setClients((payload.clients as any[]).map(toLocalClient));
          setTotal(payload.total || (payload.clients as any[]).length || 0);
        } else {
          setClients([]);
          setTotal(0);
        }
    } catch (error) {
      console.error('獲取客戶列表失敗:', error);
      message.error('獲取客戶列表失敗');
      setClients([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

        useEffect(() => {
    fetchClients();
  }, [pagination.current, pagination.pageSize, searchQuery]);

  // 組件加載時獲取來源配置
  useEffect(() => {
    fetchSourceConfigs();
  }, []);

  const handleAdd = () => {
    setEditingClient(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (client: LocalClient) => {
    setEditingClient(client);
    // 正確設置表單值，將字符串日期轉換為 dayjs 對象
    form.setFieldsValue({
      ...client,
      birthDate: client.birthDate ? dayjs(client.birthDate) : undefined,
    });
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteClient(id);
      message.success('刪除成功');
      fetchClients();
    } catch {
      message.error('刪除失敗');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      // 處理日期值，將 dayjs 對象轉換為字符串
      if (values.birthDate && values.birthDate.$d) {
        values.birthDate = values.birthDate.$d.toISOString().split('T')[0];
      }
      
      const filteredValues = Object.fromEntries(
        Object.entries(values).filter(([_, v]) => v !== undefined && v !== '')
      );
      
      // 新增客戶時自動加入當前日期和客戶類型
      if (!editingClient) {
        filteredValues.createdAt = new Date().toISOString();
        // 如果沒有指定類型，預設為個人客戶
        if (!filteredValues.type) {
          filteredValues.type = 'INDIVIDUAL';
        }
      }
      
      if (editingClient) {
        await api.updateClient(editingClient.id, filteredValues);
      } else {
        await api.createClient(filteredValues);
      }
      message.success(`${editingClient ? '更新' : '新增'}客戶成功`);
      setModalVisible(false);
      fetchClients();
    } catch (error) {
      console.error('提交失敗:', error);
      message.error(`${editingClient ? '更新' : '新增'}客戶失敗`);
    }
  };

  const handleViewRelatedCases = async (client: LocalClient) => {
    setSelectedClient(client);
    setLoadingRelatedCases(true);
    try {
      // 獲取該客戶的所有關聯案件
      const cases = await api.getClientRelatedCases(client.id);
      console.log('當前客戶ID:', client.id);
      console.log('關聯案件完整資料:', JSON.stringify(cases, null, 2));
      
      // 直接使用後端返回的案件數據，包含角色信息
      setRelatedCases(cases);
      setRelatedCasesModalVisible(true);
    } catch (error) {
      message.error('獲取關聯案件失敗');
    } finally {
      setLoadingRelatedCases(false);
    }
  };

  const handleShowClientDetail = (client: LocalClient) => {
    setClientDetail(client);
    setIsClientInfoModalVisible(true);
  };

  const handleCloseClientDetail = () => {
    setIsClientInfoModalVisible(false);
    setClientDetail(null);
  };

  const handleViewClientDocuments = (client: LocalClient) => {
    setSelectedClientForDocuments(client);
    setIsClientDocumentModalVisible(true);
  };

  const handleCloseClientDocuments = () => {
    setIsClientDocumentModalVisible(false);
    setSelectedClientForDocuments(null);
  };

  // 搜尋過濾客戶
  const filteredClients = clients.filter(client =>
    client.name.toLowerCase().includes(searchName.trim().toLowerCase())
  );

  const columns = [
    { title: '會員編號', dataIndex: 'memberNumber', key: 'memberNumber' },
    { 
      title: '姓名', 
      dataIndex: 'name', 
      key: 'name',
      render: (_: unknown, record: LocalClient) => (
        <Button type="link" onClick={() => handleShowClientDetail(record)}>{record.name}</Button>
      )
    },
    { title: '電話', dataIndex: 'phone', key: 'phone' },
    { title: '信箱', dataIndex: 'email', key: 'email' },
    { 
      title: '來源', 
      dataIndex: 'source', 
      key: 'source',
      render: (source: string) => sourceConfigs[source] || source
    },
    { 
      title: '新增日期', 
      dataIndex: 'createdAt', 
      key: 'createdAt',
      render: (date: string) => new Date(date).toLocaleDateString('zh-TW', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      })
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: LocalClient) => (
        <ActionButtons
          size="small"
          actions={[
            CommonActions.RelatedCases(() => handleViewRelatedCases(record)),
            CommonActions.Documents(() => handleViewClientDocuments(record)),
            CommonActions.Edit(() => handleEdit(record)),
            CommonActions.Delete(() => handleDelete(record.id), false, `確定要刪除客戶「${record.name}」嗎？`)
          ]}
        />
      )
    }
  ];

  // 從用戶狀態獲取權限
  const getUserPermissions = () => {
    if (!user) return [];
    return [user.role];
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
        <div>
      <Card title="客戶管理" style={{ marginBottom: '24px' }}>
        <Row gutter={16} style={{ marginBottom: '16px' }}>
          <Col span={8}>
            <Input.Search
              placeholder="搜索客戶姓名、電話、郵件或身份證號"
              allowClear
              enterButton={<SearchOutlined />}
              size="large"
              onSearch={handleSearch}
              defaultValue={searchQuery}
            />
          </Col>
          <Col span={16} style={{ textAlign: 'right' }}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              size="large"
              onClick={handleAdd}
            >
              新增客戶
            </Button>
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={filteredClients}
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
            onChange: handlePageChange,
            onShowSizeChange: handlePageChange,
            pageSizeOptions: ['10', '20', '50', '100'],
          }}
          scroll={{ x: 1200 }}
        />
      </Card>

      <Modal
        title={editingClient ? '編輯客戶' : '新增客戶'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        destroyOnHidden
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="姓名" rules={[{ required: true, message: '請輸入姓名' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="gender" label="性別" rules={[{ required: true, message: '請選擇性別' }]}>
            <DynamicSelect 
              category="GENDER"
              placeholder="請選擇性別"
            />
          </Form.Item>
          <Form.Item name="phone" label="電話" rules={[{ required: true, message: '請輸入電話' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="email" label="信箱">
            <Input />
          </Form.Item>
          <Form.Item name="source" label="來源" rules={[{ required: true, message: '請選擇來源' }]}>
            <DynamicSelect 
              category="CLIENT_SOURCE"
              placeholder="請選擇客戶來源"
            />
          </Form.Item>
          <Form.Item name="address" label="地址">
            <Input />
          </Form.Item>
          <Form.Item name="idNumber" label="身份證號" rules={[{ required: true, message: '請輸入身份證號' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="birthDate" label="生日" rules={[{ required: true, message: '請選擇生日' }]}>
            <DatePicker 
              style={{ width: '100%' }} 
              placeholder="請選擇出生日期"
              format="YYYY-MM-DD"
            />
          </Form.Item>
          <Form.Item name="bankAccount" label="銀行帳號">
            <Input />
          </Form.Item>
          <Form.Item name="wechatId" label="微信ID">
            <Input />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`${selectedClient?.name} 的關聯案件`}
        open={relatedCasesModalVisible}
        onCancel={() => setRelatedCasesModalVisible(false)}
        footer={null}
        width={800}
      >
        <Table
          dataSource={relatedCases}
          loading={loadingRelatedCases}
          rowKey="id"
          columns={[
            {
              title: '案件編號',
              dataIndex: 'caseNumber',
              key: 'caseNumber',
            },
            {
              title: '案件名稱',
              dataIndex: 'name',
              key: 'name',
            },
            {
              title: '案件類型',
              dataIndex: 'type',
              key: 'type',
              render: (type: string) => caseTypeMap[type] || type,
            },
            {
              title: '案件狀態',
              dataIndex: 'status',
              key: 'status',
              render: (status: string) => {
                const statusColors: Record<string, string> = {
                  'ACTIVE': 'green',
                  'PENDING': 'orange',
                  'CLOSED': 'gray',
                  'ARCHIVED': 'blue',
                  'IN_PROGRESS': 'cyan',
                  'ON_HOLD': 'purple'
                };
                return <Tag color={statusColors[status] || 'default'}>{status}</Tag>;
              }
            },
            {
              title: '關聯角色',
              dataIndex: 'role',
              key: 'role',
              render: (role: string) => {
                const roleInfo = roleMap[role] || { text: '未知角色', color: 'default' };
                return (
                  <Tag color={roleInfo.color}>
                    {roleInfo.text}
                  </Tag>
                );
              },
            }
          ]}
        />
      </Modal>

      <ClientInfoModal
        visible={isClientInfoModalVisible}
        client={clientDetail as any}
        onClose={handleCloseClientDetail}
        enableCopy={true}
      />

      {/* 客戶文件管理 Modal */}
      <Modal
        title="客戶文件管理"
        open={isClientDocumentModalVisible}
        onCancel={handleCloseClientDocuments}
        footer={null}
        width={1400}
        style={{ top: 20 }}
      >
        {selectedClientForDocuments && user && (
          <ClientDocumentList
            clientData={{
              id: selectedClientForDocuments.id,
              name: selectedClientForDocuments.name,
              memberNumber: parseInt(selectedClientForDocuments.memberNumber)
            }}
            currentUserId={user.id}
          />
        )}
      </Modal>
      </div>
      </div>
    </>
  );
};

export default ClientManagement; 