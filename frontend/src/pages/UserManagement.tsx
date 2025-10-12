import React, { useState, useEffect, useMemo } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  message,
  Space,
  Popconfirm,
  Tag,
  Card,
  Row,
  Col,
  DatePicker,
  Descriptions,
  Divider,
  Spin
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  UserOutlined,
  LockOutlined,
  EyeOutlined,
  PhoneOutlined,
  MinusCircleOutlined,
  IdcardOutlined,
  HomeOutlined,
  CalendarOutlined,
  FileOutlined
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import api from '../services/api';
import { UserDto } from '../types/user';
import { usePaginationWithURL } from '../hooks/usePaginationWithURL';
import DynamicSelect from '../components/DynamicSelect';
import debounce from 'lodash.debounce';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';
import { useAuth } from '../contexts/AuthContext';
import ErrorBoundary from '../components/ErrorBoundary';
import UserDocumentList from '../components/UserDocuments/UserDocumentList';
import { ActionButtons, CommonActions } from '../components/common/ActionButtons';

const { Option } = Select;
const { Search } = Input;

type User = UserDto & {
  // 向後相容：頁面可能用到的可選欄位
  birthDate?: string;
  contactAddress?: string;
  phoneNumbers?: string[];
  idNumber?: string;
  idType?: string;
};

interface UserResponse {
  users: User[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const UserManagement: React.FC = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  
  // 確保 users 始終是數組 - 嚴格的數據驗證
  const safeUsers = useMemo(() => {
    console.log('🔍 safeUsers 計算:', {
      users,
      type: typeof users,
      isArray: Array.isArray(users),
      length: users?.length,
      constructor: users?.constructor?.name,
      isObject: typeof users === 'object' && users !== null
    });
    
    // 第一層檢查：null 或 undefined
    if (users === null || users === undefined) {
      console.warn('⚠️ users is null/undefined, returning empty array');
      return [];
    }
    
    // 第二層檢查：確保是數組
    if (!Array.isArray(users)) {
      console.error('❌ users is not array!', {
        actualType: typeof users,
        value: users,
        keys: typeof users === 'object' ? Object.keys(users) : null
      });
      
      // 嘗試從對象中提取數組
      if (typeof users === 'object' && users !== null) {
        const usersObj = users as Record<string, any>;
        
        // 檢查常見的數據結構
        if (usersObj.users && Array.isArray(usersObj.users)) {
          console.log('🔄 Extracting users.users array');
          return usersObj.users;
        }
        if (usersObj.data && Array.isArray(usersObj.data)) {
          console.log('🔄 Extracting users.data array');
          return usersObj.data;
        }
        if (usersObj.items && Array.isArray(usersObj.items)) {
          console.log('🔄 Extracting users.items array');
          return usersObj.items;
        }
        
        // 如果對象的值看起來像用戶記錄，轉換為數組
        const values = Object.values(usersObj);
        if (values.length > 0 && values.every(item => 
          typeof item === 'object' && item !== null && 
          ((item as any).id || (item as any).username || (item as any).name)
        )) {
          console.log('🔄 Converting object values to user array');
          return values;
        }
      }
      
      // 如果無法轉換，返回空數組
      console.warn('⚠️ Unable to convert to array, returning empty array');
      return [];
    }
    
    // 第三層檢查：驗證數組內容
    if (!users.every(user => typeof user === 'object' && user !== null)) {
      console.error('❌ Array contains invalid user objects');
      const validUsers = users.filter(user => 
        typeof user === 'object' && user !== null && (user.id || user.username)
      );
      console.log('🔄 Filtered to', validUsers.length, 'valid users');
      return validUsers;
    }
    
    console.log('✅ users is valid array with', users.length, 'items');
    return users;
  }, [users]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form] = Form.useForm();
  
  // 查看用戶詳情相關狀態
  const [viewingUser, setViewingUser] = useState<User | null>(null);
  const [isViewModalVisible, setIsViewModalVisible] = useState(false);
  
  // 刪除確認相關狀態
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);
  const [adminPassword, setAdminPassword] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);
  
  // 用戶文件管理相關狀態
  const [isUserDocumentModalVisible, setIsUserDocumentModalVisible] = useState(false);
  const [selectedUserForDocuments, setSelectedUserForDocuments] = useState<User | null>(null);

  // 使用分頁 Hook
  const {
    pagination,
    handlePageChange,
    resetToFirstPage,
    setTotal,
    updateURLParams
  } = usePaginationWithURL();

  // 搜索和篩選狀態
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [roleFilter, setRoleFilter] = useState<string>('');
  const [searchInput, setSearchInput] = useState(searchQuery);

  // 防抖搜尋
  const debouncedSearch = useMemo(() => debounce((value: string) => {
    setSearchQuery(value);
    resetToFirstPage();
  }, 300), []);

  // 處理輸入變更
  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchInput(e.target.value);
    debouncedSearch(e.target.value);
  };

  // 保留 Enter 搜尋
  const handleSearch = (value: string) => {
    setSearchQuery(value);
    resetToFirstPage();
  };

  // 角色篩選處理
  const handleRoleFilter = (value: string) => {
    setRoleFilter(value);
    resetToFirstPage();
  };

  // 獲取用戶列表
  const fetchUsers = async () => {
    setLoading(true);
    try {
      // 檢查認證狀態
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('No authentication token found');
        message.error('請先登入');
        setUsers([]);
        setTotal(0);
        return;
      }

      console.log('fetchUsers called with pagination:', pagination);
      const params: any = {
        page: pagination.current,
        limit: pagination.pageSize
      };

      if (searchQuery) {
        params.search = searchQuery;
      }

      if (roleFilter) {
        if (roleFilter === 'LAWYER') {
          params.isLawyer = true;
        } else {
          params.role = roleFilter;
        }
      }

      console.log('📤 fetchUsers 請求參數:', params);
      console.log('🔐 當前 token:', token ? 'exists' : 'missing');
      
      const response = await api.getUsers(params);
      const resp: any = response as any;
      
      console.log('📥 fetchUsers 完整響應:', {
        resp,
        type: typeof resp,
        isObject: typeof resp === 'object' && resp !== null,
        keys: typeof resp === 'object' ? Object.keys(resp) : null
      });
      
      // 嚴格的響應驗證和數據提取（以類型守衛避免 union 屬性存取報錯）
      let extractedUsers: any[] = [];
      let extractedTotal = 0;
      
      if (Array.isArray(resp)) {
        // 直接是用戶數組
        extractedUsers = resp;
        extractedTotal = resp.length;
      } else if ('success' in resp && resp.success && resp.data) {
        // 標準化格式 { success, data: { users, pagination } }
        const usersData = resp.data?.users;
        const paginationData = resp.data?.pagination;
        if (Array.isArray(usersData)) {
          extractedUsers = usersData;
          extractedTotal = paginationData?.total || usersData.length || 0;
        }
      } else if ('users' in resp && Array.isArray(resp.users)) {
        // 簡化格式 { users, total? }
        extractedUsers = resp.users;
        extractedTotal = ('total' in resp && typeof resp.total === 'number') ? resp.total : resp.users.length;
      } else if ('data' in resp && Array.isArray(resp.data)) {
        // 其他格式 { data: [...] }
        extractedUsers = resp.data;
        extractedTotal = ('total' in resp && typeof resp.total === 'number') ? resp.total : resp.data.length;
      } else if ('items' in resp && Array.isArray(resp.items)) {
        // 其他格式 { items: [...] }
        extractedUsers = resp.items;
        extractedTotal = ('total' in resp && typeof resp.total === 'number') ? resp.total : resp.items.length;
      } else {
        console.warn('⚠️ 無法識別的響應格式，將回退為空陣列');
        extractedUsers = [];
        extractedTotal = 0;
      }
      
      console.log('📋 最終提取的數據:', {
        extractedUsers,
        usersCount: extractedUsers.length,
        extractedTotal,
        isValidArray: Array.isArray(extractedUsers)
      });
      
      // 確保設置的數據是數組
      setUsers(Array.isArray(extractedUsers) ? extractedUsers : []);
      setTotal(typeof extractedTotal === 'number' ? extractedTotal : 0);
      
      // 更新分頁信息到 URL
      updateURLParams({
        page: pagination.current,
        pageSize: pagination.pageSize
      });
    } catch (error: any) {
      console.error('獲取用戶列表失敗:', error);
      
      // 檢查是否是認證錯誤
      if (error?.response?.status === 401) {
        console.error('Authentication failed, clearing token');
        localStorage.removeItem('token');
        message.error('登入已過期，請重新登入');
        // 可以重定向到登入頁面
        // window.location.href = '/login';
      } else {
        message.error('獲取用戶列表失敗');
      }
      
      // 確保在錯誤情況下設置空數組
      setUsers([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log('useEffect triggered with:', {
      'pagination.current': pagination.current,
      'pagination.pageSize': pagination.pageSize,
      searchQuery,
      roleFilter
    });
    if (pagination.current > 0 && pagination.pageSize > 0) {
      fetchUsers();
    }
  }, [pagination.current, pagination.pageSize, searchQuery, roleFilter]);

  // 創建或更新用戶
  const handleSubmit = async (values: any) => {
    try {
      const userData = {
        ...values,
        isLawyer: values.isLawyer || false,
        birthDate: values.birthDate ? values.birthDate.format('YYYY-MM-DD') : undefined,
        phoneNumbers: values.phoneNumbers || []
      };

      if (editingUser) {
        await api.updateUser(editingUser.id, userData);
        message.success('用戶更新成功');
      } else {
        await api.createUser(userData);
        message.success('用戶創建成功');
      }

      setIsModalVisible(false);
      form.resetFields();
      setEditingUser(null);
      fetchUsers();
    } catch (error: any) {
      console.error('操作失敗:', error);
      
      // 處理驗證錯誤，顯示具體的錯誤信息
      if (error.response?.data?.error?.details?.fields) {
        const validationErrors = error.response.data.error.details.fields;
        const errorMessages = validationErrors.map((field: any) => field.message).join('；');
        message.error(`驗證失敗：${errorMessages}`);
      } else if (error.response?.data?.error?.message) {
        message.error(`操作失敗：${error.response.data.error.message}`);
      } else if (error.response?.data?.message) {
        message.error(`操作失敗：${error.response.data.message}`);
      } else {
        message.error('操作失敗，請檢查輸入資料');
      }
    }
  };

  // 查看用戶詳情
  const handleView = (user: User) => {
    setViewingUser(user);
    setIsViewModalVisible(true);
  };

  // 確認刪除用戶
  const handleDeleteConfirm = (user: User) => {
    setDeletingUser(user);
    setIsDeleteModalVisible(true);
    setAdminPassword('');
  };

  // 刪除用戶
  const handleDelete = async () => {
    if (!deletingUser || !adminPassword) {
      message.error('請輸入管理員密碼');
      return;
    }

    setDeleteLoading(true);
    try {
      // 檢查令牌是否存在
      const token = localStorage.getItem('token');
      console.log('🔐 刪除用戶前檢查令牌:', token ? '存在' : '不存在');
      
      if (!token) {
        message.error('認證令牌不存在，請重新登錄');
        return;
      }

      // 傳遞管理員密碼進行驗證
      await api.deleteUser(deletingUser.id, adminPassword);
      message.success('用戶刪除成功');
      setIsDeleteModalVisible(false);
      setDeletingUser(null);
      setAdminPassword('');
      fetchUsers();
    } catch (error: any) {
      console.error('刪除失敗:', error);
      console.error('錯誤詳情:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
      
      // 獲取錯誤信息，支持標準化和舊格式
      const errorMessage = error.response?.data?.error?.message || 
                           error.response?.data?.message || 
                           error.message || 
                           '刪除失敗';
      
      // 如果是認證令牌錯誤（但不是管理員密碼錯誤），提示重新登錄
      if ((errorMessage.includes('認證令牌') || errorMessage.includes('無效的認證令牌')) && 
          !errorMessage.includes('管理員密碼錯誤')) {
        message.error('認證失效，請重新登錄');
        localStorage.removeItem('token');
        // 可以在這裡添加跳轉到登錄頁面的邏輯
      } else {
        message.error(errorMessage);
      }
    } finally {
      setDeleteLoading(false);
    }
  };

  // 打開編輯模態框
  const handleEdit = (user: User) => {
    setEditingUser(user);
    form.setFieldsValue({
      ...user,
      password: '', // 不顯示密碼
      birthDate: user.birthDate ? dayjs(user.birthDate) : undefined,
      phoneNumbers: user.phoneNumbers || []
    });
    setIsModalVisible(true);
  };
  
  // 查看用戶文件管理
  const handleViewUserDocuments = (user: User) => {
    setSelectedUserForDocuments(user);
    setIsUserDocumentModalVisible(true);
  };

  const handleCloseUserDocuments = () => {
    setIsUserDocumentModalVisible(false);
    setSelectedUserForDocuments(null);
  };

  const roleColorMap = {
    'ADMIN': 'red',
    'STAFF': 'green'
  };

  const roleNameMap = {
    'ADMIN': '管理員',
    'STAFF': '職員'
  };

  const columns: ColumnsType<User> = [
    {
      title: '序號',
      key: 'index',
      width: 80,
      fixed: 'left',
      render: (_: any, __: any, index: number) => {
        const currentPage = pagination.current;
        const pageSize = pagination.pageSize;
        return (currentPage - 1) * pageSize + index + 1;
      },
    },
    {
      title: '用戶名',
      dataIndex: 'username',
      key: 'username',
      width: 120,
    },
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      width: 120,
    },
    {
      title: '電子郵件',
      dataIndex: 'email',
      key: 'email',
      width: 180,
      render: (email: string) => email || '未設定',
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      width: 100,
      render: (role: string) => (
        <Tag color={roleColorMap[role as keyof typeof roleColorMap]}>
          {roleNameMap[role as keyof typeof roleNameMap]}
        </Tag>
      ),
    },
    {
      title: '律師',
      dataIndex: 'isLawyer',
      key: 'isLawyer',
      width: 80,
      render: (isLawyer: boolean) => (
        <Tag color={isLawyer ? 'blue' : 'default'}>
          {isLawyer ? '是' : '否'}
        </Tag>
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
      key: 'action',
      width: 180,
      fixed: 'right',
      render: (_: any, record: User) => (
        <ActionButtons
          size="small"
          actions={[
            CommonActions.View(() => handleView(record)),
            CommonActions.PersonalDocuments(() => handleViewUserDocuments(record)),
            CommonActions.Edit(() => handleEdit(record)),
            {
              key: 'delete',
              type: 'primary',
              icon: <DeleteOutlined />,
              text: '刪除',
              onClick: () => handleDeleteConfirm(record),
              danger: true,
              tooltip: '刪除用戶'
            }
          ]}
        />
      ),
    },
  ];

  // 從用戶狀態獲取權限
  const getUserPermissions = () => {
    if (!user) return [];
    return [user.role];
  };

  return (
    <ErrorBoundary>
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
        <Card title="用戶管理" style={{ marginBottom: '24px' }}>
          <Row gutter={16} style={{ marginBottom: '16px' }}>
            <Col span={6}>
              <Search
                id="user-search"
                placeholder="搜索用戶名、姓名或郵件"
                allowClear
                enterButton={<SearchOutlined />}
                size="large"
                value={searchInput}
                onChange={handleSearchInputChange}
                onSearch={handleSearch}
              />
            </Col>
            <Col span={4}>
              <Select
                id="user-role-filter"
                placeholder="角色篩選"
                style={{ width: '100%' }}
                allowClear
                onChange={handleRoleFilter}
                value={roleFilter || undefined}
              >
                <Option value="ADMIN">管理員</Option>
                <Option value="STAFF">職員</Option>
                <Option value="LAWYER">律師</Option>
              </Select>
            </Col>
            <Col span={14} style={{ textAlign: 'right' }}>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                size="large"
                onClick={() => {
                  setEditingUser(null);
                  form.resetFields();
                  setIsModalVisible(true);
                }}
              >
                新增用戶
              </Button>
            </Col>
          </Row>

        {/* 條件渲染確保數據準備就緒 */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <Spin size="large" />
            <div style={{ marginTop: '16px', color: '#666' }}>
              正在加載用戶數據...
            </div>
          </div>
        ) : (
          <Table
            columns={columns}
            dataSource={(() => {
              // 最終的數據安全檢查
              console.log('🔍 Table 最終 dataSource 檢查:', {
                safeUsers,
                type: typeof safeUsers,
                isArray: Array.isArray(safeUsers),
                length: safeUsers?.length,
                loading
              });
              
              // 確保返回有效數組
              if (!Array.isArray(safeUsers)) {
                console.error('❌ FINAL CHECK: safeUsers is not array, forcing empty array');
                return [];
              }
              
              console.log('✅ Final dataSource is valid array with', safeUsers.length, 'items');
              return safeUsers;
            })()}
            rowKey={(record) => {
              // 確保 rowKey 的安全性
              if (record && (record.id || record.username)) {
                return record.id || record.username;
              }
              console.warn('⚠️ Record missing id/username:', record);
              return Math.random().toString();
            }}
            loading={loading}
            locale={{
              emptyText: (
                <div style={{ padding: '20px', textAlign: 'center' }}>
                  <div style={{ fontSize: '16px', color: '#999' }}>暫無用戶數據</div>
                  <div style={{ fontSize: '14px', color: '#ccc', marginTop: '8px' }}>
                    請檢查網絡連接或聯繫系統管理員
                  </div>
                </div>
              )
            }}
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
            scroll={{ x: 1280 }}
          />
        )}
        </Card>

        {/* 新增/編輯用戶模態框 */}
        <Modal
          title={editingUser ? '編輯用戶' : '新增用戶'}
          open={isModalVisible}
          onCancel={() => {
            setIsModalVisible(false);
            form.resetFields();
            setEditingUser(null);
          }}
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
                  label="用戶名"
                  name="username"
                  rules={[
                    { required: true, message: '請輸入用戶名' },
                    { min: 3, message: '用戶名至少 3 個字符' },
                    { max: 20, message: '用戶名最多 20 個字符' },
                    { 
                      pattern: /^[a-zA-Z0-9_]+$/, 
                      message: '用戶名只能包含字母、數字和下劃線' 
                    }
                  ]}
                >
                  <Input 
                    id="user-username"
                    prefix={<UserOutlined />} 
                    placeholder="請輸入用戶名"
                    disabled={!!editingUser} // 編輯時不允許修改用戶名
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="姓名"
                  name="name"
                  rules={[{ required: true, message: '請輸入姓名' }]}
                >
                  <Input id="user-name" placeholder="請輸入姓名" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label={editingUser ? '新密碼（留空不修改）' : '密碼'}
                  name="password"
                  rules={editingUser ? [] : [
                    { required: true, message: '請輸入密碼' },
                    { min: 6, message: '密碼至少 6 個字符' },
                    { 
                      pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 
                      message: '密碼必須包含大小寫字母和數字' 
                    }
                  ]}
                >
                  <Input.Password 
                    id="user-password"
                    prefix={<LockOutlined />} 
                    placeholder={editingUser ? '留空不修改密碼' : '請輸入密碼'}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="電子郵件"
                  name="email"
                  rules={[
                    { type: 'email', message: '請輸入有效的電子郵件地址' }
                  ]}
                >
                  <Input id="user-email" placeholder="請輸入電子郵件（可選）" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="角色"
                  name="role"
                  rules={[{ required: true, message: '請選擇角色' }]}
                >
                  <Select id="user-role" placeholder="請選擇角色">
                    <Option value="ADMIN">管理員</Option>
                    <Option value="STAFF">職員</Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="是否為律師"
                  name="isLawyer"
                  initialValue={false}
                >
                  <Select id="user-is-lawyer" placeholder="是否為律師">
                    <Option value={true}>是</Option>
                    <Option value={false}>否</Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            <Divider orientation="left">詳細資料（可選）</Divider>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="出生日期"
                  name="birthDate"
                >
                  <DatePicker
                    id="user-birth-date"
                    placeholder="請選擇出生日期"
                    style={{ width: '100%' }}
                    format="YYYY-MM-DD"
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="證件類別"
                  name="idType"
                >
                  <DynamicSelect
                    category="ID_TYPE"
                    placeholder="請選擇證件類別"
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="證件編號"
                  name="idNumber"
                >
                  <Input 
                    id="user-id-number"
                    prefix={<IdcardOutlined />}
                    placeholder="請輸入證件編號"
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="聯絡地址"
                  name="contactAddress"
                >
                  <Input 
                    id="user-contact-address"
                    prefix={<HomeOutlined />}
                    placeholder="請輸入聯絡地址"
                  />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item
              label="電話號碼"
              tooltip="可添加多個電話號碼"
            >
              <Form.List name="phoneNumbers">
                {(fields, { add, remove }) => (
                  <>
                    {fields.map(({ key, name, ...restField }) => (
                      <Space key={key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                        <Form.Item
                          {...restField}
                          name={[name]}
                          rules={[
                            { 
                              min: 8, 
                              message: '電話號碼至少需要8位字符' 
                            },
                            { 
                              max: 20, 
                              message: '電話號碼不能超過20位字符' 
                            },
                            { 
                              pattern: /^[0-9\-+\s()]+$/, 
                              message: '電話號碼只能包含數字、+、-、空格和括號' 
                            },
                            {
                              validator: (_, value) => {
                                if (!value) return Promise.resolve();
                                const digits = value.replace(/[^0-9]/g, '');
                                if (digits.length < 8) {
                                  return Promise.reject(new Error('電話號碼的數字部分至少需要8位'));
                                }
                                return Promise.resolve();
                              }
                            }
                          ]}
                          style={{ margin: 0, flex: 1 }}
                        >
                          <Input 
                            id={`user-phone-${key}`}
                            prefix={<PhoneOutlined />}
                            placeholder="請輸入電話號碼"
                          />
                        </Form.Item>
                        <Button 
                          type="text" 
                          danger 
                          icon={<MinusCircleOutlined />} 
                          onClick={() => remove(name)}
                        />
                      </Space>
                    ))}
                    <Button
                      type="dashed"
                      onClick={() => add()}
                      block
                      icon={<PlusOutlined />}
                    >
                      新增電話號碼
                    </Button>
                  </>
                )}
              </Form.List>
            </Form.Item>

            <Form.Item style={{ textAlign: 'right', marginBottom: 0 }}>
              <Space>
                <Button onClick={() => {
                  setIsModalVisible(false);
                  form.resetFields();
                  setEditingUser(null);
                }}>
                  取消
                </Button>
                <Button type="primary" htmlType="submit">
                  {editingUser ? '更新' : '創建'}
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </Modal>

        {/* 查看用戶詳情模態框 */}
        <Modal
          title="用戶詳情"
          open={isViewModalVisible}
          onCancel={() => {
            setIsViewModalVisible(false);
            setViewingUser(null);
          }}
          footer={[
            <Button key="close" onClick={() => {
              setIsViewModalVisible(false);
              setViewingUser(null);
            }}>
              關閉
            </Button>
          ]}
          width={800}
        >
          {viewingUser && (
            <Descriptions bordered column={2}>
              <Descriptions.Item label="用戶名">
                {viewingUser.username}
              </Descriptions.Item>
              <Descriptions.Item label="姓名">
                {viewingUser.name}
              </Descriptions.Item>
              <Descriptions.Item label="電子郵件">
                {viewingUser.email || '未設定'}
              </Descriptions.Item>
              <Descriptions.Item label="角色">
                <Tag color={roleColorMap[viewingUser.role as keyof typeof roleColorMap]}>
                  {roleNameMap[viewingUser.role as keyof typeof roleNameMap]}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="律師">
                <Tag color={viewingUser.isLawyer ? 'blue' : 'default'}>
                  {viewingUser.isLawyer ? '是' : '否'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="出生日期">
                {viewingUser.birthDate ? dayjs(viewingUser.birthDate).format('YYYY-MM-DD') : '未設定'}
              </Descriptions.Item>
              <Descriptions.Item label="證件類別">
                {viewingUser.idType || '未設定'}
              </Descriptions.Item>
              <Descriptions.Item label="證件編號">
                {viewingUser.idNumber || '未設定'}
              </Descriptions.Item>
              <Descriptions.Item label="聯絡地址" span={2}>
                {viewingUser.contactAddress || '未設定'}
              </Descriptions.Item>
              <Descriptions.Item label="電話號碼" span={2}>
                {viewingUser.phoneNumbers && viewingUser.phoneNumbers.length > 0 
                  ? viewingUser.phoneNumbers.map((phone, index) => (
                      <Tag key={index} style={{ margin: '2px' }}>{phone}</Tag>
                    ))
                  : '未設定'
                }
              </Descriptions.Item>
              <Descriptions.Item label="創建時間">
                {dayjs(viewingUser.createdAt).format('YYYY-MM-DD HH:mm:ss')}
              </Descriptions.Item>
              <Descriptions.Item label="更新時間">
                {dayjs(viewingUser.updatedAt).format('YYYY-MM-DD HH:mm:ss')}
              </Descriptions.Item>
            </Descriptions>
          )}
        </Modal>

        {/* 刪除確認模態框 */}
        <Modal
          title="刪除用戶確認"
          open={isDeleteModalVisible}
          onCancel={() => {
            setIsDeleteModalVisible(false);
            setDeletingUser(null);
            setAdminPassword('');
          }}
          footer={[
            <Button key="cancel" onClick={() => {
              setIsDeleteModalVisible(false);
              setDeletingUser(null);
              setAdminPassword('');
            }}>
              取消
            </Button>,
            <Button
              key="delete"
              type="primary"
              danger
              loading={deleteLoading}
              onClick={handleDelete}
            >
              確認刪除
            </Button>
          ]}
          width={500}
        >
          {deletingUser && (
            <div>
              <p style={{ marginBottom: 16 }}>
                <strong>警告：</strong>您即將刪除用戶 <strong>{deletingUser.name}</strong> ({deletingUser.username})。
              </p>
              <p style={{ marginBottom: 16, color: '#ff4d4f' }}>
                此操作無法撤銷，請謹慎操作！
              </p>
              <Form.Item
                label="管理員密碼"
                required
                style={{ marginBottom: 0 }}
              >
                <Input.Password
                  id="admin-password-confirm"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="請輸入管理員密碼以確認刪除"
                  prefix={<LockOutlined />}
                />
              </Form.Item>
            </div>
          )}
        </Modal>

        {/* 用戶文件管理 Modal */}
        <Modal
          title="用戶個人文件管理"
          open={isUserDocumentModalVisible}
          onCancel={handleCloseUserDocuments}
          footer={null}
          width={1400}
          style={{ top: 20 }}
        >
          {selectedUserForDocuments && user && (
            <UserDocumentList
              userData={{
                id: selectedUserForDocuments.id,
                name: selectedUserForDocuments.name,
                username: selectedUserForDocuments.username
              }}
              currentUserId={user.id}
              currentUserRole={user.role}
            />
          )}
        </Modal>
      </div>
      </>
    </ErrorBoundary>
  );
};

export default UserManagement; 