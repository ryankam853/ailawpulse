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
  CalendarOutlined
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import api from '../services/api';
import { usePaginationWithURL } from '../hooks/usePaginationWithURL';
import DynamicSelect from '../components/DynamicSelect';
import debounce from 'lodash.debounce';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';
import { useAuth } from '../contexts/AuthContext';
import ErrorBoundary from '../components/ErrorBoundary';

const { Option } = Select;
const { Search } = Input;

interface User {
  id: string;
  username: string;
  name: string;
  email?: string;
  role: 'ADMIN' | 'STAFF';
  isLawyer: boolean;
  // 新增的擴展欄位
  birthDate?: string;
  contactAddress?: string;
  phoneNumbers?: string[];
  idNumber?: string;
  idType?: string;
  createdAt: string;
  updatedAt: string;
}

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
        params.role = roleFilter;
      }

      console.log('📤 fetchUsers 請求參數:', params);
      console.log('🔐 當前 token:', token ? 'exists' : 'missing');
      
      const response = await api.getUsers(params);
      
      console.log('📥 fetchUsers 完整響應:', {
        response,
        type: typeof response,
        isObject: typeof response === 'object' && response !== null,
        keys: typeof response === 'object' ? Object.keys(response) : null
      });
      
      // 嚴格的響應驗證和數據提取
      let extractedUsers = [];
      let extractedTotal = 0;
      
      // 檢查標準化響應格式
      if (response && typeof response === 'object' && response.success && response.data) {
        console.log('✅ 使用標準化響應格式');
        const usersData = response.data.users;
        const paginationData = response.data.pagination;
        
        console.log('📊 標準格式數據:', {
          usersData,
          usersType: typeof usersData,
          usersIsArray: Array.isArray(usersData),
          usersLength: usersData?.length,
          paginationData
        });
        
        if (Array.isArray(usersData)) {
          extractedUsers = usersData;
          extractedTotal = paginationData?.total || usersData.length;
        } else {
          console.error('❌ response.data.users is not array:', usersData);
          extractedUsers = [];
          extractedTotal = 0;
        }
      }
      // 檢查簡化響應格式
      else if (response && typeof response === 'object') {
        console.log('🔄 嘗試簡化響應格式');
        
        // 檢查直接的 users 屬性
        if (response.users && Array.isArray(response.users)) {
          console.log('✅ 找到 response.users 數組');
          extractedUsers = response.users;
          extractedTotal = response.total || response.users.length;
        }
        // 檢查是否整個響應就是用戶數組
        else if (Array.isArray(response)) {
          console.log('✅ 響應本身是數組');
          extractedUsers = response;
          extractedTotal = response.length;
        }
        // 檢查其他可能的數組屬性
        else if (response.data && Array.isArray(response.data)) {
          console.log('✅ 找到 response.data 數組');
          extractedUsers = response.data;
          extractedTotal = response.total || response.data.length;
        }
        // 檢查是否有其他常見的數組屬性
        else if (response.items && Array.isArray(response.items)) {
          console.log('✅ 找到 response.items 數組');
          extractedUsers = response.items;
          extractedTotal = response.total || response.items.length;
        }
        else {
          console.error('❌ 無法從響應中提取用戶數組:', {
            response,
            hasUsers: 'users' in response,
            hasData: 'data' in response,
            hasItems: 'items' in response,
            responseKeys: Object.keys(response)
          });
          extractedUsers = [];
          extractedTotal = 0;
        }
      }
      else {
        console.error('❌ 無效的響應格式:', {
          response,
          type: typeof response,
          isNull: response === null,
          isUndefined: response === undefined
        });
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
    if (pagination.current && pagination.pageSize) {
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
      const errorMessage = error.response?.data?.message || '操作失敗';
      message.error(errorMessage);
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
      // 傳遞管理員密碼進行驗證
      await api.deleteUser(deletingUser.id, adminPassword);
      message.success('用戶刪除成功');
      setIsDeleteModalVisible(false);
      setDeletingUser(null);
      setAdminPassword('');
      fetchUsers();
    } catch (error: any) {
      console.error('刪除失敗:', error);
      const errorMessage = error.response?.data?.message || '刪除失敗';
      message.error(errorMessage);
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
        <Space>
          <Button
            type="default"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleView(record)}
          >
            查看
          </Button>
          <Button
            type="primary"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            編輯
          </Button>
          <Button
            type="primary"
            danger
            size="small"
            icon={<DeleteOutlined />}
            onClick={() => handleDeleteConfirm(record)}
          >
            刪除
          </Button>
        </Space>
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
                    { min: 3, message: '用戶名至少 3 個字符' }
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
                    { min: 6, message: '密碼至少 6 個字符' }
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
                          rules={[{ pattern: /^[0-9\-+\s()]+$/, message: '請輸入有效的電話號碼' }]}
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
      </div>
      </>
    </ErrorBoundary>
  );
};

export default UserManagement; 