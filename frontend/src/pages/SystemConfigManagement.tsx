import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Switch,
  Space,
  message,
  Popconfirm,
  Tag,
  Tabs,
  InputNumber,
  Badge,
  Typography,
  Tooltip,
  Row,
  Col,
  Statistic,
  Divider
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SettingOutlined,
  ReloadOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
  SaveOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import api from '../services/api';

import { useAuth } from '../contexts/AuthContext';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';

// 系統配置類型定義
interface SystemConfig {
  id: string;
  category: string;
  key: string;
  label: string;
  labelEn?: string;
  order: number;
  isActive: boolean;
  isDefault: boolean;
  isSystem: boolean;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

interface SystemConfigFormData {
  category: string;
  key: string;
  label: string;
  labelEn?: string;
  order?: number;
  isActive?: boolean;
  isDefault?: boolean;
  isSystem?: boolean;
  description?: string;
}

interface SystemConfigCategory {
  category: string;
  count: number;
}

// 系統配置分類常量
const SYSTEM_CONFIG_CATEGORIES = {
  GENDER: 'GENDER',
  CASE_TYPE: 'CASE_TYPE',
  CASE_SOURCE: 'CASE_SOURCE',
  CASE_STATUS: 'CASE_STATUS',
  CASE_PRIORITY: 'CASE_PRIORITY',
  CLIENT_SOURCE: 'CLIENT_SOURCE',
  ID_TYPE: 'ID_TYPE'
} as const;

const { Title, Text } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;
const { TextArea } = Input;

const SystemConfigManagement: React.FC = () => {
  const [configs, setConfigs] = useState<SystemConfig[]>([]);
  const [categories, setCategories] = useState<SystemConfigCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingConfig, setEditingConfig] = useState<SystemConfig | null>(null);
  const [form] = Form.useForm();
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [searchText, setSearchText] = useState('');

  // 載入系統配置列表
  const loadSystemConfigs = async () => {
    try {
      setLoading(true);
      const response = await api.getSystemConfigs({
        category: activeCategory === 'ALL' ? undefined : activeCategory,
        search: searchText
      });
      setConfigs(response.configs || []);
    } catch (error) {
      message.error('載入系統配置失敗');
      console.error(error);
      setConfigs([]);
    } finally {
      setLoading(false);
    }
  };

  // 載入配置分類
  const loadCategories = async () => {
    try {
      const response = await api.getSystemConfigCategories();
      setCategories(response);
    } catch (error) {
      message.error('載入配置分類失敗');
      console.error(error);
    }
  };

  useEffect(() => {
    loadSystemConfigs();
    loadCategories();
  }, [activeCategory, searchText]);

  // 新增配置
  const handleAdd = () => {
    setEditingConfig(null);
    form.resetFields();
    form.setFieldsValue({
      isActive: true,
      isDefault: false,
      isSystem: false,
      order: 0
    });
    setModalVisible(true);
  };

  // 編輯配置
  const handleEdit = (config: SystemConfig) => {
    setEditingConfig(config);
    form.setFieldsValue(config);
    setModalVisible(true);
  };

  // 保存配置
  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      
      if (editingConfig) {
        await api.updateSystemConfig(editingConfig.id, values);
        message.success('更新配置成功');
      } else {
        await api.createSystemConfig(values);
        message.success('創建配置成功');
      }

      setModalVisible(false);
      loadSystemConfigs();
      loadCategories();
    } catch (error) {
      message.error(editingConfig ? '更新配置失敗' : '創建配置失敗');
      console.error(error);
    }
  };

  // 刪除配置
  const handleDelete = async (id: string) => {
    try {
      await api.deleteSystemConfig(id);
      message.success('刪除配置成功');
      loadSystemConfigs();
      loadCategories();
    } catch (error) {
      message.error('刪除配置失敗');
      console.error(error);
    }
  };

  // 切換狀態
  const handleToggleStatus = async (id: string) => {
    try {
      await api.toggleSystemConfigStatus(id);
      message.success('狀態切換成功');
      loadSystemConfigs();
    } catch (error) {
      message.error('狀態切換失敗');
      console.error(error);
    }
  };

  // 表格列定義
  const columns: ColumnsType<SystemConfig> = [
    {
      title: '分類',
      dataIndex: 'category',
      key: 'category',
      width: 120,
      render: (category: string) => <Tag color="blue">{category}</Tag>
    },
    {
      title: '鍵值',
      dataIndex: 'key',
      key: 'key',
      width: 120,
      render: (key: string) => <Text code>{key}</Text>
    },
    {
      title: '顯示標籤',
      dataIndex: 'label',
      key: 'label',
      width: 150
    },
    {
      title: '排序',
      dataIndex: 'order',
      key: 'order',
      width: 80,
      sorter: (a, b) => a.order - b.order
    },
    {
      title: '狀態',
      key: 'status',
      width: 120,
      render: (_, record) => (
        <Space>
          <Badge
            status={record.isActive ? 'success' : 'default'}
            text={record.isActive ? '啟用' : '停用'}
          />
          {record.isDefault && <Tag color="orange">預設</Tag>}
          {record.isSystem && <Tag color="red">系統</Tag>}
        </Space>
      )
    },
    {
      title: '操作',
      key: 'actions',
      width: 200,
      render: (_, record) => (
        <Space>
          <Tooltip title="編輯">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Tooltip title={record.isActive ? '停用' : '啟用'}>
            <Button
              type="text"
              icon={record.isActive ? <EyeInvisibleOutlined /> : <EyeOutlined />}
              onClick={() => handleToggleStatus(record.id)}
            />
          </Tooltip>
          <Popconfirm
            title="確定要刪除這個配置嗎？"
            onConfirm={() => handleDelete(record.id)}
          >
            <Tooltip title="刪除">
              <Button
                type="text"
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
      <Card>
        <div style={{ marginBottom: '16px' }}>
          <Row justify="space-between" align="middle">
            <Col>
              <Title level={3}>
                <SettingOutlined /> 系統配置管理
              </Title>
            </Col>
            <Col>
              <Space>
                <Input.Search
                  placeholder="搜尋配置..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  style={{ width: 250 }}
                />
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
                  新增配置
                </Button>
                <Button icon={<ReloadOutlined />} onClick={loadSystemConfigs}>
                  重新載入
                </Button>
              </Space>
            </Col>
          </Row>
        </div>

        <Tabs activeKey={activeCategory} onChange={setActiveCategory}>
          <TabPane tab="全部" key="ALL" />
          {categories.map(cat => (
            <TabPane
              tab={<Badge count={cat.count} showZero><span>{cat.category}</span></Badge>}
              key={cat.category}
            />
          ))}
        </Tabs>

        <Table
          columns={columns}
          dataSource={configs}
          rowKey="id"
          loading={loading}
        />
      </Card>

      {/* 新增/編輯配置 Modal */}
      <Modal
        title={editingConfig ? '編輯系統配置' : '新增系統配置'}
        open={modalVisible}
        onOk={handleSave}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="category"
                label="配置分類"
                rules={[{ required: true, message: '請選擇配置分類' }]}
              >
                <Select 
                  placeholder="選擇分類"
                >
                  {Object.entries(SYSTEM_CONFIG_CATEGORIES).map(([key, value]) => (
                    <Option key={value} value={value}>
                      {value}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="key"
                label="鍵值"
                rules={[
                  { required: true, message: '請輸入鍵值' },
                  { pattern: /^[A-Z0-9_]+$/, message: '鍵值只能包含大寫字母、數字和下劃線' }
                ]}
              >
                <Input 
                  placeholder="例如: MALE, FEMALE" 
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="label"
                label="中文標籤"
                rules={[{ required: true, message: '請輸入中文標籤' }]}
              >
                <Input placeholder="例如: 男性" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="labelEn" label="英文標籤">
                <Input placeholder="例如: Male" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="order"
                label="排序"
                rules={[{ required: true, message: '請輸入排序' }]}
              >
                <InputNumber min={0} placeholder="0" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="isActive" label="啟用狀態" valuePropName="checked">
                <Switch checkedChildren="啟用" unCheckedChildren="停用" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="isDefault" label="預設值" valuePropName="checked">
                <Switch checkedChildren="是" unCheckedChildren="否" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="description" label="描述">
            <TextArea rows={3} placeholder="選填：配置描述" />
          </Form.Item>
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

export default SystemConfigManagement; 