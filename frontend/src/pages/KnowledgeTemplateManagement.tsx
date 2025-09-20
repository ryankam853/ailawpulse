import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Upload,
  Space,
  Tag,
  message,
  Popconfirm,
  Typography,
  Row,
  Col,
  Statistic,
  Tooltip,
  Badge,
  Timeline,
  Divider,
  Alert,
  Progress,
  Switch,
  InputNumber,
  DatePicker
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  DownloadOutlined,
  EyeOutlined,
  CopyOutlined,
  HistoryOutlined,
  StarOutlined,
  FileTextOutlined,
  FilePdfOutlined,
  FileWordOutlined,
  FileExcelOutlined,
  FileImageOutlined,
  UploadOutlined,
  SaveOutlined,
  ShareAltOutlined,
  TagsOutlined,
  FolderOutlined,
  UserOutlined,
  CalendarOutlined
} from '@ant-design/icons';
import { usePaginationWithURL } from '../hooks/usePaginationWithURL';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TextArea } = Input;
const { RangePicker } = DatePicker;

interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  tags: string[];
  version: string;
  status: 'draft' | 'published' | 'archived';
  fileType: string;
  fileSize: string;
  downloadCount: number;
  viewCount: number;
  rating: number;
  isPublic: boolean;
  author: string;
  createdAt: string;
  updatedAt: string;
  lastUsedAt?: string;
  usageCount: number;
  templateType: 'contract' | 'agreement' | 'letter' | 'form' | 'other';
  applicableLaws: string[];
  estimatedTime: number; // 預計使用時間（分鐘）
  complexity: 'simple' | 'medium' | 'complex';
  language: 'zh' | 'en' | 'pt';
}

interface TemplateVersion {
  id: string;
  version: string;
  changes: string;
  author: string;
  createdAt: string;
  fileSize: string;
  isCurrent: boolean;
}

const KnowledgeTemplateManagement: React.FC = () => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isVersionModalVisible, setIsVersionModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string[]>([]);

  const { pagination, handlePageChange, setTotal } = usePaginationWithURL();

  // 模擬模板數據
  const mockTemplates: Template[] = [
    {
      id: '1',
      name: '標準勞動合同模板',
      description: '適用於一般勞動關係的標準合同模板，包含完整的勞動條款和權益保護',
      category: '勞動法',
      tags: ['勞動合同', '標準模板', '勞動法'],
      version: '2.1',
      status: 'published',
      fileType: 'docx',
      fileSize: '2.3MB',
      downloadCount: 156,
      viewCount: 342,
      rating: 4.8,
      isPublic: true,
      author: '張律師',
      createdAt: '2025-01-15',
      updatedAt: '2025-01-20',
      lastUsedAt: '2025-01-25',
      usageCount: 89,
      templateType: 'contract',
      applicableLaws: ['勞動合同法', '勞動法實施條例'],
      estimatedTime: 30,
      complexity: 'medium',
      language: 'zh'
    },
    {
      id: '2',
      name: '商業租賃協議模板',
      description: '商業物業租賃的標準協議模板，涵蓋租金、期限、維護等關鍵條款',
      category: '商業法',
      tags: ['租賃協議', '商業物業', '商業法'],
      version: '1.5',
      status: 'published',
      fileType: 'pdf',
      fileSize: '1.8MB',
      downloadCount: 89,
      viewCount: 203,
      rating: 4.6,
      isPublic: true,
      author: '李律師',
      createdAt: '2025-01-10',
      updatedAt: '2025-01-18',
      lastUsedAt: '2025-01-22',
      usageCount: 45,
      templateType: 'agreement',
      applicableLaws: ['合同法', '物權法'],
      estimatedTime: 45,
      complexity: 'complex',
      language: 'zh'
    },
    {
      id: '3',
      name: '知識產權轉讓協議',
      description: '專利、商標、版權等知識產權轉讓的標準協議模板',
      category: '知識產權',
      tags: ['知識產權', '轉讓協議', '專利'],
      version: '1.0',
      status: 'draft',
      fileType: 'docx',
      fileSize: '3.1MB',
      downloadCount: 23,
      viewCount: 67,
      rating: 4.2,
      isPublic: false,
      author: '王律師',
      createdAt: '2025-01-05',
      updatedAt: '2025-01-12',
      usageCount: 12,
      templateType: 'agreement',
      applicableLaws: ['專利法', '商標法', '著作權法'],
      estimatedTime: 60,
      complexity: 'complex',
      language: 'zh'
    }
  ];

  // 模擬版本歷史
  const mockVersions: TemplateVersion[] = [
    {
      id: '1',
      version: '2.1',
      changes: '更新勞動條款，增加彈性工作時間選項，優化格式',
      author: '張律師',
      createdAt: '2025-01-20',
      fileSize: '2.3MB',
      isCurrent: true
    },
    {
      id: '2',
      version: '2.0',
      changes: '重構合同結構，增加爭議解決條款',
      author: '張律師',
      createdAt: '2025-01-10',
      fileSize: '2.1MB',
      isCurrent: false
    },
    {
      id: '3',
      version: '1.0',
      changes: '初始版本創建',
      author: '張律師',
      createdAt: '2025-01-01',
      fileSize: '1.9MB',
      isCurrent: false
    }
  ];

  useEffect(() => {
    setTemplates(mockTemplates);
    setTotal(mockTemplates.length);
  }, [setTotal]);

  const handleCreateTemplate = () => {
    setModalMode('create');
    setSelectedTemplate(null);
    setIsModalVisible(true);
  };

  const handleEditTemplate = (template: Template) => {
    setModalMode('edit');
    setSelectedTemplate(template);
    setIsModalVisible(true);
  };

  const handleViewVersions = (template: Template) => {
    setSelectedTemplate(template);
    setIsVersionModalVisible(true);
  };

  const handleDeleteTemplate = (id: string) => {
    setTemplates(prev => prev.filter(t => t.id !== id));
    message.success('模板已刪除');
  };

  const handleModalOk = () => {
    // 這裡應該調用API保存數據
    message.success(modalMode === 'create' ? '模板創建成功' : '模板更新成功');
    setIsModalVisible(false);
  };

  const handleModalCancel = () => {
    setIsModalVisible(false);
  };

  const getFileTypeIcon = (fileType: string) => {
    const iconMap: Record<string, React.ReactNode> = {
      'pdf': <FilePdfOutlined style={{ color: '#ff4d4f' }} />,
      'doc': <FileWordOutlined style={{ color: '#1890ff' }} />,
      'docx': <FileWordOutlined style={{ color: '#1890ff' }} />,
      'xls': <FileExcelOutlined style={{ color: '#52c41a' }} />,
      'xlsx': <FileExcelOutlined style={{ color: '#fa8c16' }} />,
      'jpg': <FileImageOutlined style={{ color: '#fa8c16' }} />,
      'jpeg': <FileImageOutlined style={{ color: '#fa8c16' }} />,
      'png': <FileImageOutlined style={{ color: '#fa8c16' }} />
    };
    return iconMap[fileType.toLowerCase()] || <FileTextOutlined />;
  };

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      'draft': 'default',
      'published': 'success',
      'archived': 'warning'
    };
    return colorMap[status] || 'default';
  };

  const getComplexityColor = (complexity: string) => {
    const colorMap: Record<string, string> = {
      'simple': 'success',
      'medium': 'warning',
      'complex': 'error'
    };
    return colorMap[complexity] || 'default';
  };

  const columns = [
    {
      title: '模板名稱',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Template) => (
        <div>
          <div style={{ fontWeight: 'bold', marginBottom: 4 }}>
            {getFileTypeIcon(record.fileType)}
            <span style={{ marginLeft: 8 }}>{text}</span>
            {record.isPublic && <Badge status="processing" text="公開" />}
          </div>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {record.description.substring(0, 60)}...
          </Text>
        </div>
      ),
      width: '25%'
    },
    {
      title: '分類/標籤',
      key: 'category',
      render: (record: Template) => (
        <div>
          <div style={{ marginBottom: 4 }}>
            <Tag color="blue">{record.category}</Tag>
          </div>
          <div>
            {record.tags.slice(0, 2).map(tag => (
              <Tag key={tag} color="green">{tag}</Tag>
            ))}
            {record.tags.length > 2 && (
              <Tag color="default">+{record.tags.length - 2}</Tag>
            )}
          </div>
        </div>
      ),
      width: '15%'
    },
    {
      title: '版本/狀態',
      key: 'version',
      render: (record: Template) => (
        <div>
          <div style={{ marginBottom: 4 }}>
            <Tag color="blue" icon={<FileTextOutlined />}>
              v{record.version}
            </Tag>
          </div>
          <div>
            <Tag color={getStatusColor(record.status)}>
              {record.status === 'draft' ? '草稿' : 
               record.status === 'published' ? '已發布' : '已歸檔'}
            </Tag>
          </div>
        </div>
      ),
      width: '12%'
    },
    {
      title: '統計',
      key: 'stats',
      render: (record: Template) => (
        <div style={{ textAlign: 'center' }}>
          <div style={{ marginBottom: 4 }}>
            <Tooltip title="下載次數">
              <DownloadOutlined style={{ marginRight: 4 }} />
              {record.downloadCount}
            </Tooltip>
          </div>
          <div>
            <Tooltip title="瀏覽次數">
              <EyeOutlined style={{ marginRight: 4 }} />
              {record.viewCount}
            </Tooltip>
          </div>
        </div>
      ),
      width: '10%'
    },
    {
      title: '評分',
      dataIndex: 'rating',
      key: 'rating',
      render: (rating: number) => (
        <div style={{ textAlign: 'center' }}>
          <div style={{ marginBottom: 4 }}>
            <StarOutlined style={{ color: '#faad14' }} />
            <span style={{ marginLeft: 4, fontWeight: 'bold' }}>{rating}</span>
          </div>
          <Progress 
            percent={rating * 20} 
            size="small" 
            showInfo={false}
            strokeColor="#faad14"
          />
        </div>
      ),
      width: '10%'
    },
    {
      title: '複雜度',
      dataIndex: 'complexity',
      key: 'complexity',
      render: (complexity: string) => (
        <Tag color={getComplexityColor(complexity)}>
          {complexity === 'simple' ? '簡單' : 
           complexity === 'medium' ? '中等' : '複雜'}
        </Tag>
      ),
      width: '8%'
    },
    {
      title: '操作',
      key: 'actions',
      render: (record: Template) => (
        <Space direction="vertical" size="small">
          <Button type="link" size="small" icon={<EyeOutlined />}>
            查看
          </Button>
          <Button type="link" size="small" icon={<DownloadOutlined />}>
            下載
          </Button>
          <Button type="link" size="small" icon={<EditOutlined />}>
            編輯
          </Button>
          <Button type="link" size="small" icon={<HistoryOutlined />}>
            版本
          </Button>
          <Button type="link" size="small" icon={<CopyOutlined />}>
            複製
          </Button>
          <Popconfirm
            title="確定要刪除此模板嗎？"
            onConfirm={() => handleDeleteTemplate(record.id)}
            okText="確定"
            cancelText="取消"
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              刪除
            </Button>
          </Popconfirm>
        </Space>
      ),
      width: '20%'
    }
  ];

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchText.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchText.toLowerCase()) ||
                         template.tags.some(tag => tag.toLowerCase().includes(searchText.toLowerCase()));
    const matchesStatus = selectedStatus.length === 0 || selectedStatus.includes(template.status);
    const matchesCategory = selectedCategory.length === 0 || selectedCategory.includes(template.category);
    
    return matchesSearch && matchesStatus && matchesCategory;
  });

  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <div style={{ marginBottom: 24 }}>
          <Row justify="space-between" align="middle">
            <Col>
              <Title level={2}>
                <FileTextOutlined style={{ marginRight: 12, color: '#1890ff' }} />
                知識模板管理
              </Title>
              <Paragraph>
                管理法律文檔模板，包括合同、協議、函件等標準化文檔
              </Paragraph>
            </Col>
            <Col>
              <Button type="primary" icon={<PlusOutlined />} onClick={handleCreateTemplate}>
                創建模板
              </Button>
            </Col>
          </Row>

          {/* 統計信息 */}
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col span={6}>
              <Card size="small">
                <Statistic
                  title="總模板數"
                  value={templates.length}
                  prefix={<FileTextOutlined />}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card size="small">
                <Statistic
                  title="已發布"
                  value={templates.filter(t => t.status === 'published').length}
                  valueStyle={{ color: '#3f8600' }}
                  prefix={<Badge status="success" />}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card size="small">
                <Statistic
                  title="草稿"
                  value={templates.filter(t => t.status === 'draft').length}
                  valueStyle={{ color: '#cf1322' }}
                  prefix={<Badge status="processing" />}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card size="small">
                <Statistic
                  title="總下載量"
                  value={templates.reduce((sum, t) => sum + t.downloadCount, 0)}
                  prefix={<DownloadOutlined />}
                />
              </Card>
            </Col>
          </Row>

          {/* 搜索和篩選 */}
          <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
            <Col span={8}>
              <Input.Search
                placeholder="搜索模板名稱、描述或標籤..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                allowClear
              />
            </Col>
            <Col span={4}>
              <Select
                mode="multiple"
                placeholder="狀態"
                value={selectedStatus}
                onChange={setSelectedStatus}
                style={{ width: '100%' }}
                allowClear
              >
                <Option value="draft">草稿</Option>
                <Option value="published">已發布</Option>
                <Option value="archived">已歸檔</Option>
              </Select>
            </Col>
            <Col span={4}>
              <Select
                mode="multiple"
                placeholder="分類"
                value={selectedCategory}
                onChange={setSelectedCategory}
                style={{ width: '100%' }}
                allowClear
              >
                <Option value="勞動法">勞動法</Option>
                <Option value="商業法">商業法</Option>
                <Option value="知識產權">知識產權</Option>
                <Option value="刑事法">刑事法</Option>
                <Option value="民事法">民事法</Option>
              </Select>
            </Col>
            <Col span={8}>
              <Space>
                <Button icon={<DownloadOutlined />}>批量下載</Button>
                <Button icon={<ShareAltOutlined />}>批量分享</Button>
                <Button icon={<TagsOutlined />}>批量標籤</Button>
              </Space>
            </Col>
          </Row>

          {/* 模板列表 */}
          <Table
            columns={columns}
            dataSource={filteredTemplates}
            rowKey="id"
            pagination={{
              current: pagination.current,
              pageSize: pagination.pageSize,
              total: filteredTemplates.length,
              onChange: (page, size) => handlePageChange(page, size),
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) => `第 ${range[0]}-${range[1]} 條，共 ${total} 條`
            }}
            scroll={{ x: 1200 }}
          />
        </div>
      </Card>

      {/* 創建/編輯模板模態框 */}
      <Modal
        title={modalMode === 'create' ? '創建新模板' : '編輯模板'}
        open={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
        width={800}
        okText="保存"
        cancelText="取消"
      >
        <Form layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="模板名稱" required>
                <Input placeholder="輸入模板名稱" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="模板類型" required>
                <Select placeholder="選擇模板類型">
                  <Option value="contract">合同</Option>
                  <Option value="agreement">協議</Option>
                  <Option value="letter">函件</Option>
                  <Option value="form">表格</Option>
                  <Option value="other">其他</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item label="描述" required>
            <TextArea rows={3} placeholder="描述模板的用途和適用場景" />
          </Form.Item>
          
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="分類" required>
                <Select placeholder="選擇分類">
                  <Option value="勞動法">勞動法</Option>
                  <Option value="商業法">商業法</Option>
                  <Option value="知識產權">知識產權</Option>
                  <Option value="刑事法">刑事法</Option>
                  <Option value="民事法">民事法</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="複雜度">
                <Select placeholder="選擇複雜度">
                  <Option value="simple">簡單</Option>
                  <Option value="medium">中等</Option>
                  <Option value="complex">複雜</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="預計使用時間（分鐘）">
                <InputNumber min={1} max={480} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item label="標籤">
            <Select mode="tags" placeholder="輸入或選擇標籤" />
          </Form.Item>
          
          <Form.Item label="適用法律">
            <Select mode="tags" placeholder="輸入適用的法律條文" />
          </Form.Item>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="語言">
                <Select placeholder="選擇語言">
                  <Option value="zh">中文</Option>
                  <Option value="en">英文</Option>
                  <Option value="pt">葡文</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="公開性">
                <Switch checkedChildren="公開" unCheckedChildren="私有" />
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item label="模板文件">
            <Upload>
              <Button icon={<UploadOutlined />}>上傳文件</Button>
            </Upload>
          </Form.Item>
        </Form>
      </Modal>

      {/* 版本歷史模態框 */}
      <Modal
        title={`${selectedTemplate?.name} - 版本歷史`}
        open={isVersionModalVisible}
        onCancel={() => setIsVersionModalVisible(false)}
        footer={null}
        width={600}
      >
        <Timeline>
          {mockVersions.map(version => (
            <Timeline.Item
              key={version.id}
              dot={version.isCurrent ? <Badge status="processing" /> : undefined}
            >
              <div style={{ marginBottom: 8 }}>
                <Space>
                  <Text strong>v{version.version}</Text>
                  {version.isCurrent && <Tag color="blue">當前版本</Tag>}
                  <Text type="secondary">{version.createdAt}</Text>
                </Space>
              </div>
              <div style={{ marginBottom: 8 }}>
                <Text>{version.changes}</Text>
              </div>
              <div>
                <Space>
                  <Text type="secondary">作者: {version.author}</Text>
                  <Text type="secondary">文件大小: {version.fileSize}</Text>
                </Space>
              </div>
            </Timeline.Item>
          ))}
        </Timeline>
      </Modal>
    </div>
  );
};

export default KnowledgeTemplateManagement;
