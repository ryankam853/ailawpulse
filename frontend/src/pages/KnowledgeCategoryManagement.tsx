import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Space,
  message,
  Popconfirm,
  Typography,
  Tree,
  Row,
  Col,
  Statistic,
  Tag,
  Tooltip,
  InputNumber,
  Switch,
  Alert
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  FolderOutlined,
  FolderOpenOutlined,
  FileTextOutlined,
  EyeOutlined,
  SearchOutlined,
  ReloadOutlined,
  SortAscendingOutlined,
  SortDescendingOutlined
} from '@ant-design/icons';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TextArea } = Input;

// 知識分類接口
interface KnowledgeCategory {
  id: string;
  name: string;
  nameEn?: string;
  description?: string;
  parentId?: string;
  level: number;
  order: number;
  isActive: boolean;
  isSystem: boolean;
  documentCount: number;
  subCategoryCount: number;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    name: string;
  };
  updatedBy?: {
    id: string;
    name: string;
  };
}

// 分類表單數據
interface CategoryFormData {
  name: string;
  nameEn?: string;
  description?: string;
  parentId?: string;
  order: number;
  isActive: boolean;
}

const KnowledgeCategoryManagement: React.FC = () => {
  const [categories, setCategories] = useState<KnowledgeCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<KnowledgeCategory | null>(null);
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState('');
  const [selectedParentId, setSelectedParentId] = useState<string | undefined>();

  // 模擬數據
  useEffect(() => {
    setCategories([
      {
        id: '1',
        name: '民事法律',
        nameEn: 'Civil Law',
        description: '民事法律相關文檔和案例',
        parentId: undefined,
        level: 1,
        order: 1,
        isActive: true,
        isSystem: true,
        documentCount: 45,
        subCategoryCount: 3,
        createdAt: '2025-01-01T00:00:00Z',
        updatedAt: '2025-01-01T00:00:00Z',
        createdBy: { id: '1', name: '系統管理員' }
      },
      {
        id: '2',
        name: '刑事法律',
        nameEn: 'Criminal Law',
        description: '刑事法律相關文檔和案例',
        parentId: undefined,
        level: 1,
        order: 2,
        isActive: true,
        isSystem: true,
        documentCount: 32,
        subCategoryCount: 2,
        createdAt: '2025-01-01T00:00:00Z',
        updatedAt: '2025-01-01T00:00:00Z',
        createdBy: { id: '1', name: '系統管理員' }
      },
      {
        id: '3',
        name: '合同糾紛',
        nameEn: 'Contract Disputes',
        description: '合同糾紛相關文檔',
        parentId: '1',
        level: 2,
        order: 1,
        isActive: true,
        isSystem: false,
        documentCount: 18,
        subCategoryCount: 0,
        createdAt: '2025-01-01T00:00:00Z',
        updatedAt: '2025-01-01T00:00:00Z',
        createdBy: { id: '1', name: '系統管理員' }
      }
    ]);
  }, []);

  // 獲取父分類選項
  const getParentOptions = () => {
    return categories
      .filter(cat => cat.level < 3 && cat.isActive) // 最多支持3級分類
      .map(cat => ({
        value: cat.id,
        label: `${'　'.repeat(cat.level - 1)}${cat.name}`,
        disabled: editingCategory && editingCategory.id === cat.id // 不能選擇自己作為父分類
      }));
  };

  // 構建樹形數據
  const buildTreeData = (data: KnowledgeCategory[]) => {
    const map = new Map();
    const roots: any[] = [];

    data.forEach(item => {
      map.set(item.id, { ...item, children: [] });
    });

    data.forEach(item => {
      if (item.parentId) {
        const parent = map.get(item.parentId);
        if (parent) {
          parent.children.push(map.get(item.id));
        }
      } else {
        roots.push(map.get(item.id));
      }
    });

    return roots;
  };

  // 處理新增/編輯
  const handleSubmit = async (values: CategoryFormData) => {
    try {
      if (editingCategory) {
        // 編輯現有分類
        const updatedCategory = { ...editingCategory, ...values };
        setCategories(prev => prev.map(cat => 
          cat.id === editingCategory.id ? updatedCategory : cat
        ));
        message.success('分類更新成功');
      } else {
        // 新增分類
        const newCategory: KnowledgeCategory = {
          id: Date.now().toString(),
          ...values,
          level: values.parentId ? 
            (categories.find(c => c.id === values.parentId)?.level || 1) + 1 : 1,
          documentCount: 0,
          subCategoryCount: 0,
          isSystem: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          createdBy: { id: '1', name: '當前用戶' }
        };
        setCategories(prev => [...prev, newCategory]);
        message.success('分類創建成功');
      }
      setModalVisible(false);
      setEditingCategory(null);
      form.resetFields();
    } catch (error) {
      message.error('操作失敗，請重試');
    }
  };

  // 處理刪除
  const handleDelete = async (id: string) => {
    try {
      const category = categories.find(c => c.id === id);
      if (category && category.documentCount > 0) {
        message.error('該分類下還有文檔，無法刪除');
        return;
      }
      if (category && category.subCategoryCount > 0) {
        message.error('該分類下還有子分類，無法刪除');
        return;
      }
      
      setCategories(prev => prev.filter(cat => cat.id !== id));
      message.success('分類刪除成功');
    } catch (error) {
      message.error('刪除失敗，請重試');
    }
  };

  // 打開編輯模態框
  const openEditModal = (category: KnowledgeCategory) => {
    setEditingCategory(category);
    form.setFieldsValue({
      name: category.name,
      nameEn: category.nameEn,
      description: category.description,
      parentId: category.parentId,
      order: category.order,
      isActive: category.isActive
    });
    setModalVisible(true);
  };

  // 重置表單
  const resetForm = () => {
    form.resetFields();
    setEditingCategory(null);
    setSelectedParentId(undefined);
  };

  // 表格列定義
  const columns = [
    {
      title: '分類名稱',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: KnowledgeCategory) => (
        <Space>
          <FolderOutlined style={{ color: '#52c41a' }} />
          <span>{'　'.repeat(record.level - 1)}{text}</span>
          {record.nameEn && (
            <Text type="secondary" style={{ fontSize: '12px' }}>
              ({record.nameEn})
            </Text>
          )}
        </Space>
      ),
      sorter: (a: KnowledgeCategory, b: KnowledgeCategory) => a.name.localeCompare(b.name)
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      render: (text: string) => text || '-',
      ellipsis: true
    },
    {
      title: '文檔數量',
      dataIndex: 'documentCount',
      key: 'documentCount',
      render: (count: number) => (
        <Tag color="blue">{count}</Tag>
      ),
      sorter: (a: KnowledgeCategory, b: KnowledgeCategory) => a.documentCount - b.documentCount
    },
    {
      title: '子分類',
      dataIndex: 'subCategoryCount',
      key: 'subCategoryCount',
      render: (count: number) => (
        <Tag color="green">{count}</Tag>
      )
    },
    {
      title: '排序',
      dataIndex: 'order',
      key: 'order',
      render: (order: number) => (
        <Tag color="orange">{order}</Tag>
      ),
      sorter: (a: KnowledgeCategory, b: KnowledgeCategory) => a.order - b.order
    },
    {
      title: '狀態',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'green' : 'red'}>
          {isActive ? '啟用' : '停用'}
        </Tag>
      )
    },
    {
      title: '創建時間',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => new Date(date).toLocaleDateString('zh-TW'),
      sorter: (a: KnowledgeCategory, b: KnowledgeCategory) => 
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: KnowledgeCategory) => (
        <Space size="small">
          <Tooltip title="查看詳情">
            <Button
              type="text"
              icon={<EyeOutlined />}
              size="small"
              onClick={() => {/* TODO: 實現查看詳情 */}}
            />
          </Tooltip>
          <Tooltip title="編輯分類">
            <Button
              type="text"
              icon={<EditOutlined />}
              size="small"
              onClick={() => openEditModal(record)}
              disabled={record.isSystem}
            />
          </Tooltip>
          <Tooltip title="刪除分類">
            <Popconfirm
              title="確定要刪除這個分類嗎？"
              description="刪除後無法恢復，請謹慎操作"
              onConfirm={() => handleDelete(record.id)}
              okText="確定"
              cancelText="取消"
            >
              <Button
                type="text"
                icon={<DeleteOutlined />}
                size="small"
                danger
                disabled={record.isSystem || record.documentCount > 0 || record.subCategoryCount > 0}
              />
            </Popconfirm>
          </Tooltip>
        </Space>
      )
    }
  ];

  // 統計數據
  const stats = {
    totalCategories: categories.length,
    activeCategories: categories.filter(c => c.isActive).length,
    systemCategories: categories.filter(c => c.isSystem).length,
    maxLevel: Math.max(...categories.map(c => c.level), 0)
  };

  return (
    <div style={{ padding: '24px' }}>
      {/* 頁面標題 */}
      <div style={{ marginBottom: '24px' }}>
        <Title level={2}>
          <FolderOutlined style={{ marginRight: '12px', color: '#52c41a' }} />
          知識分類管理
        </Title>
        <Text type="secondary">
          管理知識庫的分類結構，建立清晰的知識體系
        </Text>
      </div>

      {/* 統計卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="總分類數"
              value={stats.totalCategories}
              prefix={<FolderOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="啟用分類"
              value={stats.activeCategories}
              prefix={<FolderOpenOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="系統分類"
              value={stats.systemCategories}
              prefix={<FolderOutlined style={{ color: '#fa8c16' }} />}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="最大深度"
              value={stats.maxLevel}
              prefix={<FolderOutlined style={{ color: '#722ed1' }} />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 操作按鈕 */}
      <Card style={{ marginBottom: '24px' }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Space>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => {
                  setModalVisible(true);
                  resetForm();
                }}
              >
                新建分類
              </Button>
              <Button
                icon={<ReloadOutlined />}
                onClick={() => {/* TODO: 刷新數據 */}}
              >
                刷新
              </Button>
            </Space>
          </Col>
          <Col>
            <Input.Search
              placeholder="搜索分類名稱"
              style={{ width: 300 }}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onSearch={(value) => setSearchText(value)}
            />
          </Col>
        </Row>
      </Card>

      {/* 分類表格 */}
      <Card title="分類列表">
        <Table
          columns={columns}
          dataSource={categories.filter(cat => 
            !searchText || cat.name.toLowerCase().includes(searchText.toLowerCase())
          )}
          rowKey="id"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => 
              `第 ${range[0]}-${range[1]} 條，共 ${total} 條`
          }}
        />
      </Card>

      {/* 新增/編輯模態框 */}
      <Modal
        title={editingCategory ? '編輯分類' : '新建分類'}
        open={modalVisible}
        onOk={() => form.submit()}
        onCancel={() => {
          setModalVisible(false);
          resetForm();
        }}
        width={600}
        destroyOnHidden
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            order: 1,
            isActive: true
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="分類名稱"
                name="name"
                rules={[{ required: true, message: '請輸入分類名稱' }]}
              >
                <Input placeholder="請輸入分類名稱" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="英文名稱"
                name="nameEn"
              >
                <Input placeholder="請輸入英文名稱（可選）" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="父分類"
            name="parentId"
          >
            <Select
              placeholder="請選擇父分類（可選）"
              allowClear
              onChange={(value) => setSelectedParentId(value)}
              options={getParentOptions().map(option => ({
                ...option,
                disabled: option.disabled ?? false
              }))}
            />
          </Form.Item>

          <Form.Item
            label="描述"
            name="description"
          >
            <TextArea
              rows={3}
              placeholder="請輸入分類描述（可選）"
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="排序"
                name="order"
                rules={[{ required: true, message: '請輸入排序值' }]}
              >
                <InputNumber
                  min={1}
                  max={999}
                  style={{ width: '100%' }}
                  placeholder="排序值"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="狀態"
                name="isActive"
                valuePropName="checked"
              >
                <Switch checkedChildren="啟用" unCheckedChildren="停用" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* 側欄導覽組件 */}
      <SidebarNavigation
        modules={navigationModules}
        categories={navigationCategories}
        defaultExpandedCategories={['system']}
      />
    </div>
  );
};

export default KnowledgeCategoryManagement;
