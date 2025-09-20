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
  Row,
  Col,
  Statistic,
  Tag,
  Tooltip,
  Upload,
  DatePicker,
  InputNumber,
  Switch,
  Alert,
  Progress,
  Badge,
  Tabs,
  List,
  Avatar,
  Divider
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  FileTextOutlined,
  FilePdfOutlined,
  FileWordOutlined,
  FileExcelOutlined,
  FileImageOutlined,
  FileOutlined,
  UploadOutlined,
  DownloadOutlined,
  EyeOutlined,
  SearchOutlined,
  ReloadOutlined,
  FolderOutlined,
  TagsOutlined,
  StarOutlined,
  ShareAltOutlined,
  HistoryOutlined,
  LockOutlined,
  UnlockOutlined
} from '@ant-design/icons';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';
import { usePaginationWithURL } from '../hooks/usePaginationWithURL';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TextArea, Search } = Input;
const { RangePicker } = DatePicker;
const { TabPane } = Tabs;

// 知識文檔接口
interface KnowledgeDocument {
  id: string;
  title: string;
  titleEn?: string;
  description?: string;
  fileName: string;
  originalFileName: string;
  fileSize: number;
  fileType: string;
  mimeType: string;
  categoryId: string;
  categoryName: string;
  tags: string[];
  version: string;
  isPublic: boolean;
  isActive: boolean;
  downloadCount: number;
  viewCount: number;
  rating: number;
  createdAt: string;
  updatedAt: string;
  createdBy: {
    id: string;
    name: string;
    username: string;
  };
  updatedBy?: {
    id: string;
    name: string;
    username: string;
  };
}

// 文檔表單數據
interface DocumentFormData {
  title: string;
  titleEn?: string;
  description?: string;
  categoryId: string;
  tags: string[];
  isPublic: boolean;
  isActive: boolean;
}

// 文件類型映射
const fileTypeMap: Record<string, { icon: React.ReactNode; color: string; label: string }> = {
  'pdf': { icon: <FilePdfOutlined />, color: '#ff4d4f', label: 'PDF' },
  'doc': { icon: <FileWordOutlined />, color: '#1890ff', label: 'Word' },
  'docx': { icon: <FileWordOutlined />, color: '#1890ff', label: 'Word' },
  'xls': { icon: <FileExcelOutlined />, color: '#52c41a', label: 'Excel' },
  'xlsx': { icon: <FileExcelOutlined />, color: '#52c41a', label: 'Excel' },
  'jpg': { icon: <FileImageOutlined />, color: '#fa8c16', label: '圖片' },
  'jpeg': { icon: <FileImageOutlined />, color: '#fa8c16', label: '圖片' },
  'png': { icon: <FileImageOutlined />, color: '#fa8c16', label: '圖片' },
  'default': { icon: <FileOutlined />, color: '#8c8c8c', label: '其他' }
};

const KnowledgeDocumentManagement: React.FC = () => {
  const [documents, setDocuments] = useState<KnowledgeDocument[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingDocument, setEditingDocument] = useState<KnowledgeDocument | null>(null);
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [dateRange, setDateRange] = useState<[string, string] | null>(null);
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [uploadForm] = Form.useForm();
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // 使用分頁 Hook
  const { pagination, handlePageChange, resetToFirstPage, setTotal, updateURLParams } = usePaginationWithURL({
    defaultPageSize: 10
  });

  // 模擬數據
  useEffect(() => {
    setDocuments([
      {
        id: '1',
        title: '民事訴訟法條文',
        titleEn: 'Civil Procedure Law',
        description: '澳門民事訴訟法主要條文和解釋',
        fileName: 'civil_procedure_law.pdf',
        originalFileName: '民事訴訟法條文.pdf',
        fileSize: 2048576,
        fileType: 'pdf',
        mimeType: 'application/pdf',
        categoryId: '1',
        categoryName: '民事法律',
        tags: ['民事訴訟', '法律條文', '澳門法律'],
        version: '1.0',
        isPublic: true,
        isActive: true,
        downloadCount: 45,
        viewCount: 123,
        rating: 4.5,
        createdAt: '2025-01-01T00:00:00Z',
        updatedAt: '2025-01-01T00:00:00Z',
        createdBy: { id: '1', name: '張律師', username: 'zhang_lawyer' }
      },
      {
        id: '2',
        title: '合同模板範本',
        titleEn: 'Contract Template',
        description: '常用合同模板和範本',
        fileName: 'contract_template.docx',
        originalFileName: '合同模板範本.docx',
        fileSize: 512000,
        fileType: 'docx',
        mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        categoryId: '3',
        categoryName: '合同糾紛',
        tags: ['合同模板', '範本', '商業合同'],
        version: '2.1',
        isPublic: true,
        isActive: true,
        downloadCount: 89,
        viewCount: 256,
        rating: 4.8,
        createdAt: '2025-01-02T00:00:00Z',
        updatedAt: '2025-01-02T00:00:00Z',
        createdBy: { id: '2', name: '李律師', username: 'li_lawyer' }
      }
    ]);
    setTotal(2);
  }, [setTotal]);

  // 獲取文件類型圖標
  const getFileTypeIcon = (fileType: string) => {
    const type = fileTypeMap[fileType.toLowerCase()] || fileTypeMap.default;
    return React.cloneElement(type.icon as React.ReactElement, { style: { color: type.color } });
  };

  // 格式化文件大小
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // 處理新增/編輯
  const handleSubmit = async (values: DocumentFormData) => {
    try {
      if (editingDocument) {
        // 編輯現有文檔
        const updatedDocument = { ...editingDocument, ...values };
        setDocuments(prev => prev.map(doc => 
          doc.id === editingDocument.id ? updatedDocument : doc
        ));
        message.success('文檔更新成功');
      } else {
        // 新增文檔（這裡應該處理文件上傳）
        message.info('請使用上傳功能添加新文檔');
      }
      setModalVisible(false);
      setEditingDocument(null);
      form.resetFields();
    } catch (error) {
      message.error('操作失敗，請重試');
    }
  };

  // 處理刪除
  const handleDelete = async (id: string) => {
    try {
      setDocuments(prev => prev.filter(doc => doc.id !== id));
      message.success('文檔刪除成功');
    } catch (error) {
      message.error('刪除失敗，請重試');
    }
  };

  // 處理下載
  const handleDownload = (document: KnowledgeDocument) => {
    // TODO: 實現文件下載
    message.success(`開始下載 ${document.originalFileName}`);
  };

  // 處理查看
  const handleView = (document: KnowledgeDocument) => {
    // TODO: 實現文件預覽
    message.info(`查看文檔 ${document.title}`);
  };

  // 打開編輯模態框
  const openEditModal = (document: KnowledgeDocument) => {
    setEditingDocument(document);
    form.setFieldsValue({
      title: document.title,
      titleEn: document.titleEn,
      description: document.description,
      categoryId: document.categoryId,
      tags: document.tags,
      isPublic: document.isPublic,
      isActive: document.isActive
    });
    setModalVisible(true);
  };

  // 重置表單
  const resetForm = () => {
    form.resetFields();
    setEditingDocument(null);
  };

  // 處理搜索
  const handleSearch = (value: string) => {
    setSearchText(value);
    resetToFirstPage();
  };

  // 處理分類篩選
  const handleCategoryFilter = (value: string) => {
    setSelectedCategory(value);
    resetToFirstPage();
  };

  // 處理標籤篩選
  const handleTagFilter = (value: string[]) => {
    setSelectedTags(value);
    resetToFirstPage();
  };

  // 處理日期篩選
  const handleDateFilter = (dates: any) => {
    if (dates) {
      setDateRange([dates[0].format('YYYY-MM-DD'), dates[1].format('YYYY-MM-DD')]);
    } else {
      setDateRange(null);
    }
    resetToFirstPage();
  };

  // 過濾文檔
  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = !searchText || 
      doc.title.toLowerCase().includes(searchText.toLowerCase()) ||
      doc.description?.toLowerCase().includes(searchText.toLowerCase());
    
    const matchesCategory = !selectedCategory || doc.categoryId === selectedCategory;
    
    const matchesTags = selectedTags.length === 0 || 
      selectedTags.some(tag => doc.tags.includes(tag));
    
    const matchesDate = !dateRange || 
      (doc.createdAt >= dateRange[0] && doc.createdAt <= dateRange[1]);
    
    return matchesSearch && matchesCategory && matchesTags && matchesDate;
  });

  // 表格列定義
  const columns = [
    {
      title: '文檔',
      key: 'document',
      render: (_: any, record: KnowledgeDocument) => (
        <Space direction="vertical" size="small" style={{ width: '100%' }}>
          <Space>
            {getFileTypeIcon(record.fileType)}
            <div>
              <div style={{ fontWeight: 'bold' }}>{record.title}</div>
              {record.titleEn && (
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  {record.titleEn}
                </Text>
              )}
            </div>
          </Space>
          <div style={{ fontSize: '12px', color: '#8c8c8c' }}>
            {record.originalFileName}
          </div>
        </Space>
      ),
      width: 300
    },
    {
      title: '分類',
      dataIndex: 'categoryName',
      key: 'categoryName',
      render: (text: string) => (
        <Tag color="blue" icon={<FolderOutlined />}>
          {text}
        </Tag>
      ),
      filters: [
        { text: '民事法律', value: '1' },
        { text: '刑事法律', value: '2' },
        { text: '合同糾紛', value: '3' }
      ]
    },
    {
      title: '標籤',
      key: 'tags',
      render: (_: any, record: KnowledgeDocument) => (
        <Space size="small">
          {record.tags.slice(0, 3).map(tag => (
            <Tag key={tag} color="green" icon={<TagsOutlined />}>
              {tag}
            </Tag>
          ))}
          {record.tags.length > 3 && (
            <Tag color="default">+{record.tags.length - 3}</Tag>
          )}
        </Space>
      )
    },
    {
      title: '文件大小',
      dataIndex: 'fileSize',
      key: 'fileSize',
      render: (size: number) => (
        <Text>{formatFileSize(size)}</Text>
      ),
      sorter: (a: KnowledgeDocument, b: KnowledgeDocument) => a.fileSize - b.fileSize
    },
    {
      title: '統計',
      key: 'stats',
      render: (_: any, record: KnowledgeDocument) => (
        <Space direction="vertical" size="small">
          <div>
            <DownloadOutlined style={{ color: '#1890ff' }} />
            <Text style={{ marginLeft: '4px' }}>{record.downloadCount}</Text>
          </div>
          <div>
            <EyeOutlined style={{ color: '#52c41a' }} />
            <Text style={{ marginLeft: '4px' }}>{record.viewCount}</Text>
          </div>
          <div>
            <StarOutlined style={{ color: '#fa8c16' }} />
            <Text style={{ marginLeft: '4px' }}>{record.rating}</Text>
          </div>
        </Space>
      )
    },
    {
      title: '狀態',
      key: 'status',
      render: (_: any, record: KnowledgeDocument) => (
        <Space direction="vertical" size="small">
          <Tag color={record.isPublic ? 'green' : 'orange'} icon={record.isPublic ? <UnlockOutlined /> : <LockOutlined />}>
            {record.isPublic ? '公開' : '私有'}
          </Tag>
          <Tag color={record.isActive ? 'green' : 'red'}>
            {record.isActive ? '啟用' : '停用'}
          </Tag>
        </Space>
      )
    },
    {
      title: '創建時間',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => new Date(date).toLocaleDateString('zh-TW'),
      sorter: (a: KnowledgeDocument, b: KnowledgeDocument) => 
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: KnowledgeDocument) => (
        <Space size="small" direction="vertical">
          <Space size="small">
            <Tooltip title="查看文檔">
              <Button
                type="text"
                icon={<EyeOutlined />}
                size="small"
                onClick={() => handleView(record)}
              />
            </Tooltip>
            <Tooltip title="下載文檔">
              <Button
                type="text"
                icon={<DownloadOutlined />}
                size="small"
                onClick={() => handleDownload(record)}
              />
            </Tooltip>
          </Space>
          <Space size="small">
            <Tooltip title="編輯文檔">
              <Button
                type="text"
                icon={<EditOutlined />}
                size="small"
                onClick={() => openEditModal(record)}
              />
            </Tooltip>
            <Tooltip title="刪除文檔">
              <Popconfirm
                title="確定要刪除這個文檔嗎？"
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
                />
              </Popconfirm>
            </Tooltip>
          </Space>
        </Space>
      )
    }
  ];

  // 統計數據
  const stats = {
    totalDocuments: documents.length,
    totalSize: documents.reduce((sum, doc) => sum + doc.fileSize, 0),
    publicDocuments: documents.filter(d => d.isPublic).length,
    activeDocuments: documents.filter(d => d.isActive).length
  };

  return (
    <div style={{ padding: '24px' }}>
      {/* 頁面標題 */}
      <div style={{ marginBottom: '24px' }}>
        <Title level={2}>
          <FileTextOutlined style={{ marginRight: '12px', color: '#1890ff' }} />
          知識文檔管理
        </Title>
        <Text type="secondary">
          上傳、分類、搜索和管理法律文檔
        </Text>
      </div>

      {/* 統計卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="總文檔數"
              value={stats.totalDocuments}
              prefix={<FileTextOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="總文件大小"
              value={formatFileSize(stats.totalSize)}
              prefix={<FileOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="公開文檔"
              value={stats.publicDocuments}
              prefix={<UnlockOutlined style={{ color: '#fa8c16' }} />}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="啟用文檔"
              value={stats.activeDocuments}
              prefix={<FileTextOutlined style={{ color: '#722ed1' }} />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 操作按鈕和篩選 */}
      <Card style={{ marginBottom: '24px' }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={12} md={6}>
            <Space>
              <Button
                type="primary"
                icon={<UploadOutlined />}
                onClick={() => setUploadModalVisible(true)}
              >
                上傳文檔
              </Button>
              <Button
                icon={<PlusOutlined />}
                onClick={() => {
                  setModalVisible(true);
                  resetForm();
                }}
              >
                新建文檔
              </Button>
            </Space>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Select
              placeholder="選擇分類"
              style={{ width: '100%' }}
              allowClear
              value={selectedCategory}
              onChange={handleCategoryFilter}
            >
              <Option value="1">民事法律</Option>
              <Option value="2">刑事法律</Option>
              <Option value="3">合同糾紛</Option>
            </Select>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Select
              mode="multiple"
              placeholder="選擇標籤"
              style={{ width: '100%' }}
              allowClear
              value={selectedTags}
              onChange={handleTagFilter}
            >
              <Option value="民事訴訟">民事訴訟</Option>
              <Option value="法律條文">法律條文</Option>
              <Option value="合同模板">合同模板</Option>
              <Option value="商業合同">商業合同</Option>
            </Select>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <RangePicker
              placeholder={['開始日期', '結束日期']}
              onChange={handleDateFilter}
              style={{ width: '100%' }}
            />
          </Col>
        </Row>
        <Row style={{ marginTop: '16px' }}>
          <Col span={24}>
            <Search
              placeholder="搜索文檔標題或描述"
              allowClear
              enterButton={<SearchOutlined />}
              size="large"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onSearch={handleSearch}
            />
          </Col>
        </Row>
      </Card>

      {/* 文檔表格 */}
      <Card title="文檔列表">
        <Table
          columns={columns}
          dataSource={filteredDocuments}
          rowKey="id"
          loading={loading}
          pagination={{
            ...pagination,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => 
              `第 ${range[0]}-${range[1]} 條，共 ${total} 條`
          }}
          onChange={(pagination, filters, sorter) => {
            handlePageChange(pagination.current || 1, pagination.pageSize || 10);
          }}
        />
      </Card>

      {/* 新增/編輯模態框 */}
      <Modal
        title={editingDocument ? '編輯文檔' : '新建文檔'}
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
            isPublic: true,
            isActive: true
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="文檔標題"
                name="title"
                rules={[{ required: true, message: '請輸入文檔標題' }]}
              >
                <Input placeholder="請輸入文檔標題" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="英文標題"
                name="titleEn"
              >
                <Input placeholder="請輸入英文標題（可選）" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="描述"
            name="description"
          >
            <TextArea
              rows={3}
              placeholder="請輸入文檔描述（可選）"
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="分類"
                name="categoryId"
                rules={[{ required: true, message: '請選擇分類' }]}
              >
                <Select placeholder="請選擇分類">
                  <Option value="1">民事法律</Option>
                  <Option value="2">刑事法律</Option>
                  <Option value="3">合同糾紛</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="標籤"
                name="tags"
              >
                <Select
                  mode="tags"
                  placeholder="請輸入標籤"
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="公開狀態"
                name="isPublic"
                valuePropName="checked"
              >
                <Switch checkedChildren="公開" unCheckedChildren="私有" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="啟用狀態"
                name="isActive"
                valuePropName="checked"
              >
                <Switch checkedChildren="啟用" unCheckedChildren="停用" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* 上傳模態框 */}
      <Modal
        title="上傳文檔"
        open={uploadModalVisible}
        onCancel={() => setUploadModalVisible(false)}
        footer={null}
        width={600}
        destroyOnHidden
      >
        <Form
          form={uploadForm}
          layout="vertical"
          onFinish={(values) => {
            // TODO: 實現文件上傳
            message.success('文件上傳成功');
            setUploadModalVisible(false);
            uploadForm.resetFields();
          }}
        >
          <Form.Item
            label="選擇文件"
            name="file"
            rules={[{ required: true, message: '請選擇要上傳的文件' }]}
          >
            <Upload
              beforeUpload={() => false}
              maxCount={1}
              accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
            >
              <Button icon={<UploadOutlined />}>選擇文件</Button>
            </Upload>
          </Form.Item>

          <Form.Item
            label="文檔標題"
            name="title"
            rules={[{ required: true, message: '請輸入文檔標題' }]}
          >
            <Input placeholder="請輸入文檔標題" />
          </Form.Item>

          <Form.Item
            label="分類"
            name="categoryId"
            rules={[{ required: true, message: '請選擇分類' }]}
          >
            <Select placeholder="請選擇分類">
              <Option value="1">民事法律</Option>
              <Option value="2">刑事法律</Option>
              <Option value="3">合同糾紛</Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="標籤"
            name="tags"
          >
            <Select
              mode="tags"
              placeholder="請輸入標籤"
              style={{ width: '100%' }}
            />
          </Form.Item>

          <Form.Item
            label="描述"
            name="description"
          >
            <TextArea
              rows={3}
              placeholder="請輸入文檔描述（可選）"
            />
          </Form.Item>

          <Form.Item
            label="公開狀態"
            name="isPublic"
            valuePropName="checked"
            initialValue={true}
          >
            <Switch checkedChildren="公開" unCheckedChildren="私有" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={uploading}>
                上傳
              </Button>
              <Button onClick={() => setUploadModalVisible(false)}>
                取消
              </Button>
            </Space>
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

export default KnowledgeDocumentManagement;
