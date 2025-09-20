import React, { useState, useEffect, useRef } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  message,
  Upload,
  Space,
  Popconfirm,
  Tooltip,
  Tag,
  Typography,
  Card,
  Row,
  Col,
  Divider,
  Empty,
  AutoComplete,
  DatePicker,
  Progress,
  Badge,
  Statistic,
  Tabs,
  List,
  Avatar,
  Dropdown,
  Menu,
  Checkbox,
  Alert
} from 'antd';
import {
  UploadOutlined,
  DownloadOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  FileTextOutlined,
  FilePdfOutlined,
  FileWordOutlined,
  FileExcelOutlined,
  FileImageOutlined,
  FileOutlined,
  SearchOutlined,
  InboxOutlined,
  FolderOutlined,
  FilterOutlined,
  ReloadOutlined,
  CloudUploadOutlined,
  FileZipOutlined,
  FilePptOutlined,
  FileUnknownOutlined,
  SortAscendingOutlined,
  SortDescendingOutlined,
  MoreOutlined,
  InfoCircleOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { formatDate, formatFileSize } from '../utils/dateUtils';
import styled from 'styled-components';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';

const { Option } = Select;
const { TextArea, Search } = Input;
const { Text, Title } = Typography;
const { RangePicker } = DatePicker;
const { TabPane } = Tabs;

// 樣式組件
const PageContainer = styled.div`
  padding: 24px;
  background: #f5f5f5;
  min-height: 100vh;
`;

const HeaderCard = styled(Card)`
  margin-bottom: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const FilterCard = styled(Card)`
  margin-bottom: 16px;
  border-radius: 8px;
`;

const FileCard = styled(Card)`
  margin-bottom: 16px;
  border-radius: 8px;
  transition: all 0.3s ease;
  
  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    transform: translateY(-2px);
  }
`;

const UploadArea = styled.div`
  border: 2px dashed #d9d9d9;
  border-radius: 8px;
  padding: 40px;
  text-align: center;
  background: #fafafa;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: #1890ff;
    background: #f0f8ff;
  }
`;

const FileIcon = styled.div<{ type: string }>`
  font-size: 2rem;
  margin-bottom: 8px;
  color: ${props => {
    switch (props.type) {
      case 'pdf': return '#ff4d4f';
      case 'doc': case 'docx': return '#1890ff';
      case 'xls': case 'xlsx': return '#52c41a';
      case 'ppt': case 'pptx': return '#fa8c16';
      case 'jpg': case 'jpeg': case 'png': case 'gif': return '#722ed1';
      case 'zip': case 'rar': return '#13c2c2';
      default: return '#8c8c8c';
    }
  }};
`;

// 文件類型接口
interface Document {
  id: string;
  title: string;
  description?: string;
  type: 'CONTRACT' | 'EVIDENCE' | 'COURT_DOCUMENT' | 'REPORT' | 'OTHER';
  filePath: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  caseId?: string;
  clientId?: string;
  uploadedById: string;
  createdAt: string;
  updatedAt: string;
  case?: {
    id: string;
    name: string;
    caseNumber: string;
  };
  client?: {
    id: string;
    name: string;
    memberNumber: number;
  };
  uploadedBy?: {
    id: string;
    name: string;
  };
}

// 文件統計接口
interface DocumentStats {
  totalFiles: number;
  totalSize: number;
  byType: Record<string, number>;
  byStatus: Record<string, number>;
  recentUploads: number;
}

const DocumentManagement: React.FC = () => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [filteredDocuments, setFilteredDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [stats, setStats] = useState<DocumentStats>({
    totalFiles: 0,
    totalSize: 0,
    byType: {},
    byStatus: {},
    recentUploads: 0
  });

  // 搜索和篩選狀態
  const [searchText, setSearchText] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [dateRange, setDateRange] = useState<[string, string] | null>(null);
  const [sortBy, setSortBy] = useState<string>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // 模態框狀態
  const [isUploadModalVisible, setUploadModalVisible] = useState(false);
  const [isPreviewModalVisible, setPreviewModalVisible] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');

  // 批量操作狀態
  const [selectedRowKeys, setSelectedRowKeys] = useState<string[]>([]);
  const [batchLoading, setBatchLoading] = useState(false);

  // 表單引用
  const [uploadForm] = Form.useForm();
  const searchInputRef = useRef<any>(null);

  // 從用戶狀態獲取權限
  const getUserPermissions = () => {
    if (!user) return [];
    return [user.role];
  };

  // 獲取文件列表
  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const response = await api.getDocuments({
        limit: 1000,
        search: searchText || undefined,
        type: selectedType !== 'all' ? selectedType : undefined,
        status: selectedStatus !== 'all' ? selectedStatus : undefined,
        startDate: dateRange?.[0],
        endDate: dateRange?.[1],
        sortBy,
        sortOrder
      });
      setDocuments(response.documents || []);
      setFilteredDocuments(response.documents || []);
    } catch (error) {
      message.error('獲取文件列表失敗');
    } finally {
      setLoading(false);
    }
  };

  // 獲取統計數據
  const fetchStats = async () => {
    try {
      const response = await api.getDocumentStats();
      setStats(response);
    } catch (error) {
      console.error('獲取統計數據失敗:', error);
    }
  };

  // 初始化數據
  useEffect(() => {
    fetchDocuments();
    fetchStats();
  }, []);

  // 搜索和篩選效果
  useEffect(() => {
    fetchDocuments();
  }, [searchText, selectedType, selectedStatus, dateRange, sortBy, sortOrder]);

  // 快捷鍵支持
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'f') {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // 處理搜索
  const handleSearch = (value: string) => {
    setSearchText(value);
  };

  // 清除搜索
  const handleClearSearch = () => {
    setSearchText('');
  };

  // 處理文件上傳
  const handleUpload = async (values: any) => {
    try {
      setUploadLoading(true);
      const formData = new FormData();
      formData.append('title', values.title);
      formData.append('description', values.description || '');
      formData.append('type', values.type);
      formData.append('uploadedById', user!.id);
      formData.append('file', values.file.file);

      await api.uploadDocument(formData);
      message.success('文件上傳成功');
      setUploadModalVisible(false);
      uploadForm.resetFields();
      fetchDocuments();
      fetchStats();
    } catch (error) {
      message.error('文件上傳失敗');
    } finally {
      setUploadLoading(false);
    }
  };

  // 處理文件下載
  const handleDownload = async (documentItem: Document) => {
    try {
      const response = await api.downloadDocument(documentItem.id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = window.document.createElement('a');
      link.href = url;
      link.setAttribute('download', documentItem.fileName);
      window.document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      message.error('文件下載失敗');
    }
  };

  // 處理文件刪除
  const handleDelete = async (documentId: string) => {
    try {
      await api.deleteDocument(documentId);
      message.success('文件刪除成功');
      fetchDocuments();
      fetchStats();
    } catch (error) {
      message.error('文件刪除失敗');
    }
  };

  // 處理批量刪除
  const handleBatchDelete = async () => {
    try {
      setBatchLoading(true);
      await Promise.all(selectedRowKeys.map(id => api.deleteDocument(id)));
      message.success(`成功刪除 ${selectedRowKeys.length} 個文件`);
      setSelectedRowKeys([]);
      fetchDocuments();
      fetchStats();
    } catch (error) {
      message.error('批量刪除失敗');
    } finally {
      setBatchLoading(false);
    }
  };

  // 處理文件預覽
  const handlePreview = async (document: Document) => {
    try {
      setSelectedDocument(document);
      const response = await api.downloadDocument(document.id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      setPreviewUrl(url);
      setPreviewModalVisible(true);
    } catch (error) {
      message.error('文件預覽失敗');
    }
  };

  // 獲取文件圖標
  const getFileIcon = (fileType: string) => {
    const type = fileType.toLowerCase();
    if (type.includes('pdf')) return <FilePdfOutlined />;
    if (type.includes('doc')) return <FileWordOutlined />;
    if (type.includes('xls')) return <FileExcelOutlined />;
    if (type.includes('ppt')) return <FilePptOutlined />;
    if (type.includes('zip') || type.includes('rar')) return <FileZipOutlined />;
    if (type.includes('jpg') || type.includes('jpeg') || type.includes('png') || type.includes('gif')) return <FileImageOutlined />;
    return <FileOutlined />;
  };

  // 獲取文件類型標籤顏色
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'CONTRACT': return 'blue';
      case 'EVIDENCE': return 'green';
      case 'COURT_DOCUMENT': return 'red';
      case 'REPORT': return 'orange';
      case 'OTHER': return 'default';
      default: return 'default';
    }
  };

  // 表格列定義
  const columns = [
    {
      title: '文件名',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: Document) => (
        <Space>
          {getFileIcon(record.fileType)}
          <div>
            <div style={{ fontWeight: 500 }}>{text}</div>
            <div style={{ fontSize: '12px', color: '#8c8c8c' }}>
              {record.fileName}
            </div>
          </div>
        </Space>
      ),
      sorter: true,
    },
    {
      title: '類型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => (
        <Tag color={getTypeColor(type)}>
          {type === 'CONTRACT' ? '合同' :
           type === 'EVIDENCE' ? '證據' :
           type === 'COURT_DOCUMENT' ? '法院文件' :
           type === 'REPORT' ? '報告' : '其他'}
        </Tag>
      ),
      filters: [
        { text: '合同', value: 'CONTRACT' },
        { text: '證據', value: 'EVIDENCE' },
        { text: '法院文件', value: 'COURT_DOCUMENT' },
        { text: '報告', value: 'REPORT' },
        { text: '其他', value: 'OTHER' },
      ],
    },
    {
      title: '大小',
      dataIndex: 'fileSize',
      key: 'fileSize',
      render: (size: number) => formatFileSize(size),
      sorter: true,
    },
    {
      title: '關聯',
      key: 'related',
      render: (record: Document) => (
        <Space direction="vertical" size="small">
          {record.case && (
            <Tag color="blue">案件: {record.case.caseNumber}</Tag>
          )}
          {record.client && (
            <Tag color="green">客戶: {record.client.name}</Tag>
          )}
        </Space>
      ),
    },
    {
      title: '上傳者',
      dataIndex: ['uploadedBy', 'name'],
      key: 'uploadedBy',
    },
    {
      title: '上傳時間',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => formatDate(date),
      sorter: true,
    },
    {
      title: '操作',
      key: 'action',
      render: (record: Document) => (
        <Space>
          <Tooltip title="預覽">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => handlePreview(record)}
            />
          </Tooltip>
          <Tooltip title="下載">
            <Button
              type="text"
              icon={<DownloadOutlined />}
              onClick={() => handleDownload(record)}
            />
          </Tooltip>
          <Tooltip title="刪除">
            <Popconfirm
              title="確定要刪除這個文件嗎？"
              onConfirm={() => handleDelete(record.id)}
              okText="確定"
              cancelText="取消"
            >
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
              />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
    },
  ];

  // 行選擇配置
  const rowSelection = {
    selectedRowKeys,
    onChange: (selectedKeys: React.Key[]) => {
      setSelectedRowKeys(selectedKeys as string[]);
    },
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
      <PageContainer>
        {/* 頁面標題和統計 */}
        <HeaderCard>
          <Row gutter={24}>
            <Col span={6}>
              <Statistic
                title="總文件數"
                value={stats.totalFiles}
                prefix={<FileOutlined />}
              />
            </Col>
            <Col span={6}>
              <Statistic
                title="總大小"
                value={formatFileSize(stats.totalSize)}
                prefix={<InboxOutlined />}
              />
            </Col>
            <Col span={6}>
              <Statistic
                title="今日上傳"
                value={stats.recentUploads}
                prefix={<CloudUploadOutlined />}
              />
            </Col>
            <Col span={6}>
              <Statistic
                title="文件類型"
                value={Object.keys(stats.byType).length}
                prefix={<FolderOutlined />}
              />
            </Col>
          </Row>
        </HeaderCard>

        {/* 篩選和搜索 */}
        <FilterCard>
          <Row gutter={16} align="middle">
            <Col span={6}>
              <Search
                ref={searchInputRef}
                placeholder="搜索文件名或描述..."
                value={searchText}
                onChange={(e) => handleSearch(e.target.value)}
                onClear={handleClearSearch}
                allowClear
              />
            </Col>
            <Col span={4}>
              <Select
                placeholder="文件類型"
                value={selectedType}
                onChange={setSelectedType}
                style={{ width: '100%' }}
              >
                <Option value="all">全部類型</Option>
                <Option value="CONTRACT">合同</Option>
                <Option value="EVIDENCE">證據</Option>
                <Option value="COURT_DOCUMENT">法院文件</Option>
                <Option value="REPORT">報告</Option>
                <Option value="OTHER">其他</Option>
              </Select>
            </Col>
            <Col span={4}>
              <Select
                placeholder="排序方式"
                value={`${sortBy}-${sortOrder}`}
                onChange={(value) => {
                  const [field, order] = value.split('-');
                  setSortBy(field);
                  setSortOrder(order as 'asc' | 'desc');
                }}
                style={{ width: '100%' }}
              >
                <Option value="createdAt-desc">上傳時間 ↓</Option>
                <Option value="createdAt-asc">上傳時間 ↑</Option>
                <Option value="title-asc">文件名 ↑</Option>
                <Option value="title-desc">文件名 ↓</Option>
                <Option value="fileSize-desc">文件大小 ↓</Option>
                <Option value="fileSize-asc">文件大小 ↑</Option>
              </Select>
            </Col>
            <Col span={6}>
              <RangePicker
                placeholder={['開始日期', '結束日期']}
                onChange={(dates) => {
                  if (dates) {
                    setDateRange([
                      dates[0]!.format('YYYY-MM-DD'),
                      dates[1]!.format('YYYY-MM-DD')
                    ]);
                  } else {
                    setDateRange(null);
                  }
                }}
                style={{ width: '100%' }}
              />
            </Col>
            <Col span={4}>
              <Space>
                <Button
                  icon={<ReloadOutlined />}
                  onClick={() => {
                    fetchDocuments();
                    fetchStats();
                  }}
                >
                  刷新
                </Button>
                <Button
                  type="primary"
                  icon={<UploadOutlined />}
                  onClick={() => setUploadModalVisible(true)}
                >
                  上傳文件
                </Button>
              </Space>
            </Col>
          </Row>
        </FilterCard>

        {/* 批量操作 */}
        {selectedRowKeys.length > 0 && (
          <Alert
            message={`已選擇 ${selectedRowKeys.length} 個文件`}
            description={
              <Space>
                <Button
                  size="small"
                  danger
                  loading={batchLoading}
                  onClick={handleBatchDelete}
                >
                  批量刪除
                </Button>
                <Button
                  size="small"
                  onClick={() => setSelectedRowKeys([])}
                >
                  取消選擇
                </Button>
              </Space>
            }
            type="info"
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}

        {/* 文件列表 */}
        <Card>
          <Table
            columns={columns}
            dataSource={filteredDocuments}
            rowKey="id"
            loading={loading}
            rowSelection={rowSelection}
            pagination={{
              total: filteredDocuments.length,
              pageSize: 20,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) =>
                `第 ${range[0]}-${range[1]} 條，共 ${total} 條記錄`,
            }}
            scroll={{ x: 1200 }}
          />
        </Card>

        {/* 上傳模態框 */}
        <Modal
          title="上傳文件"
          open={isUploadModalVisible}
          onCancel={() => setUploadModalVisible(false)}
          footer={null}
          width={600}
        >
          <Form
            form={uploadForm}
            layout="vertical"
            onFinish={handleUpload}
          >
            <Form.Item
              name="title"
              label="文件標題"
              rules={[{ required: true, message: '請輸入文件標題' }]}
            >
              <Input placeholder="請輸入文件標題" />
            </Form.Item>

            <Form.Item
              name="description"
              label="文件描述"
            >
              <TextArea
                rows={3}
                placeholder="請輸入文件描述（可選）"
              />
            </Form.Item>

            <Form.Item
              name="type"
              label="文件類型"
              rules={[{ required: true, message: '請選擇文件類型' }]}
            >
              <Select placeholder="請選擇文件類型">
                <Option value="CONTRACT">合同</Option>
                <Option value="EVIDENCE">證據</Option>
                <Option value="COURT_DOCUMENT">法院文件</Option>
                <Option value="REPORT">報告</Option>
                <Option value="OTHER">其他</Option>
              </Select>
            </Form.Item>

            <Form.Item
              name="file"
              label="選擇文件"
              rules={[{ required: true, message: '請選擇要上傳的文件' }]}
            >
              <Upload.Dragger
                name="file"
                beforeUpload={() => false}
                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.gif,.zip,.rar"
              >
                <p className="ant-upload-drag-icon">
                  <InboxOutlined />
                </p>
                <p className="ant-upload-text">點擊或拖拽文件到此區域上傳</p>
                <p className="ant-upload-hint">
                  支持 PDF、Word、Excel、PowerPoint、圖片、壓縮包等格式，最大 50MB
                </p>
              </Upload.Dragger>
            </Form.Item>

            <Form.Item>
              <Space>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={uploadLoading}
                >
                  上傳
                </Button>
                <Button onClick={() => setUploadModalVisible(false)}>
                  取消
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </Modal>

        {/* 預覽模態框 */}
        <Modal
          title={`文件預覽 - ${selectedDocument?.title}`}
          open={isPreviewModalVisible}
          onCancel={() => {
            setPreviewModalVisible(false);
            setSelectedDocument(null);
            if (previewUrl) {
              window.URL.revokeObjectURL(previewUrl);
              setPreviewUrl('');
            }
          }}
          footer={null}
          width={800}
          bodyStyle={{ height: '600px', overflow: 'auto' }}
        >
          {selectedDocument && (
            <div>
              <Row gutter={16} style={{ marginBottom: 16 }}>
                <Col span={12}>
                  <Text strong>文件名：</Text>
                  <Text>{selectedDocument.fileName}</Text>
                </Col>
                <Col span={12}>
                  <Text strong>文件大小：</Text>
                  <Text>{formatFileSize(selectedDocument.fileSize)}</Text>
                </Col>
              </Row>
              <Row gutter={16} style={{ marginBottom: 16 }}>
                <Col span={12}>
                  <Text strong>上傳者：</Text>
                  <Text>{selectedDocument.uploadedBy?.name}</Text>
                </Col>
                <Col span={12}>
                  <Text strong>上傳時間：</Text>
                  <Text>{formatDate(selectedDocument.createdAt)}</Text>
                </Col>
              </Row>
              {selectedDocument.description && (
                <Row style={{ marginBottom: 16 }}>
                  <Col span={24}>
                    <Text strong>描述：</Text>
                    <Text>{selectedDocument.description}</Text>
                  </Col>
                </Row>
              )}
              <Divider />
              {previewUrl && (
                <div style={{ textAlign: 'center' }}>
                  {selectedDocument.fileType.toLowerCase().includes('pdf') ? (
                    <iframe
                      src={previewUrl}
                      width="100%"
                      height="500"
                      style={{ border: 'none' }}
                    />
                  ) : selectedDocument.fileType.toLowerCase().match(/\.(jpg|jpeg|png|gif)$/i) ? (
                    <img
                      src={previewUrl}
                      alt={selectedDocument.title}
                      style={{ maxWidth: '100%', maxHeight: '500px' }}
                    />
                  ) : (
                    <div style={{ padding: '40px', textAlign: 'center' }}>
                      <FileUnknownOutlined style={{ fontSize: '48px', color: '#d9d9d9' }} />
                      <p>此文件類型不支持預覽，請下載後查看</p>
                      <Button
                        type="primary"
                        icon={<DownloadOutlined />}
                        onClick={() => handleDownload(selectedDocument)}
                      >
                        下載文件
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </Modal>
      </PageContainer>
    </>
  );
};

export default DocumentManagement; 