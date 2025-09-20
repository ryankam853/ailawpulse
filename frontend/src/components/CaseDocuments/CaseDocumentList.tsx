import React, { useState, useEffect } from 'react';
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
  AutoComplete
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
  InboxOutlined
} from '@ant-design/icons';
import api from '../../services/api';
import type { CaseData } from '../../types';
import { formatDate } from '../../utils/dateUtils';
import { usePaginationWithURL } from '../../hooks/usePaginationWithURL';
import styled from 'styled-components';

const { Option } = Select;
const { TextArea, Search } = Input;
const { Text } = Typography;

interface CaseDocument {
  id: string;
  title: string;
  description?: string;
  type: 'CONTRACT' | 'EVIDENCE' | 'COURT_DOCUMENT' | 'REPORT' | 'OTHER';
  filePath: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  caseId: string;
  uploadedById: string;
  createdAt: string;
  updatedAt: string;
  case?: {
    id: string;
    name: string;
    caseNumber: string;
  };
  uploadedBy?: {
    id: string;
    name: string;
  };
}

interface CaseDocumentListProps {
  caseData: CaseData;
  currentUserId: string;
}

const StyledCard = styled(Card)`
  .ant-card-head {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-bottom: none;
    
    .ant-card-head-title {
      color: white;
      font-weight: 600;
    }
  }
`;

const StyledTable = styled(Table<CaseDocument>)`
  .ant-table-thead > tr > th {
    background-color: #fafafa;
    font-weight: 500;
    text-align: center;
  }

  .ant-table-tbody > tr > td {
    text-align: center;
    vertical-align: middle;
  }

  .file-name {
    cursor: pointer;
    color: #1890ff;
    
    &:hover {
      text-decoration: underline;
    }
  }

  .file-icon {
    margin-right: 8px;
    font-size: 16px;
  }
`;

const SearchContainer = styled.div`
  .ant-input-search {
    .ant-input-search-button {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-color: #667eea;
      
      &:hover {
        background: linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%);
        border-color: #5a6fd8;
      }
    }
  }
`;

const documentTypeOptions = [
  { value: 'CONTRACT', label: '合約文件', color: 'blue' },
  { value: 'EVIDENCE', label: '證據資料', color: 'green' },
  { value: 'COURT_DOCUMENT', label: '法院文件', color: 'red' },
  { value: 'REPORT', label: '報告書', color: 'orange' },
  { value: 'OTHER', label: '其他', color: 'default' }
];

const CaseDocumentList: React.FC<CaseDocumentListProps> = ({ caseData, currentUserId }) => {
  const [documents, setDocuments] = useState<CaseDocument[]>([]);
  const [filteredDocuments, setFilteredDocuments] = useState<CaseDocument[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [searchSuggestions, setSearchSuggestions] = useState<string[]>([]);
  const [isUploadModalVisible, setIsUploadModalVisible] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [isPreviewModalVisible, setIsPreviewModalVisible] = useState(false);
  const [currentDocument, setCurrentDocument] = useState<CaseDocument | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [uploadForm] = Form.useForm();
  const [editForm] = Form.useForm();
  const searchInputRef = React.useRef<any>(null);

  // 使用分頁 Hook
  const { pagination, handlePageChange, resetToFirstPage, updateURLParams } = usePaginationWithURL({
    defaultPageSize: 10
  });

  // 初始化時從 URL 讀取搜索狀態
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const urlSearch = urlParams.get('search') || '';
    if (urlSearch !== searchText) {
      setSearchText(urlSearch);
    }
  }, []);

  useEffect(() => {
    if (caseData?.id) {
      fetchDocuments();
    }
  }, [caseData?.id]);

  // 獲取文件類型標籤的函數
  const getTypeLabel = (type: string): string => {
    const option = documentTypeOptions.find(opt => opt.value === type);
    return option?.label || type;
  };

  // 生成搜索建議
  const generateSearchSuggestions = (): string[] => {
    const suggestions: Set<string> = new Set();
    
    // 添加文件類型建議
    documentTypeOptions.forEach(option => {
      suggestions.add(option.label);
    });
    
    // 添加常見的文件名關鍵詞
    documents.forEach(doc => {
      // 提取文件名中的關鍵詞（去除副檔名和特殊字符）
      const fileName = doc.fileName.replace(/\.[^/.]+$/, ""); // 移除副檔名
      const words = fileName.split(/[\s\-_.]+/).filter(word => word.length > 1);
      words.forEach(word => {
        if (word.length >= 2) {
          suggestions.add(word);
        }
      });
      
      // 添加標題中的關鍵詞
      if (doc.title) {
        const titleWords = doc.title.split(/\s+/).filter(word => word.length > 1);
        titleWords.forEach(word => {
          if (word.length >= 2) {
            suggestions.add(word);
          }
        });
      }
    });
    
    return Array.from(suggestions).slice(0, 10); // 限制建議數量
  };

  // 更新搜索建議
  useEffect(() => {
    if (documents.length > 0) {
      setSearchSuggestions(generateSearchSuggestions());
    }
  }, [documents]);

  // 搜索過濾邏輯
  useEffect(() => {
    if (!searchText.trim()) {
      setFilteredDocuments(documents);
    } else {
      const searchLower = searchText.toLowerCase().trim();
      const filtered = documents.filter(doc => {
        const typeLabel = getTypeLabel(doc.type).toLowerCase();
        return (
          doc.fileName.toLowerCase().includes(searchLower) ||
          doc.title.toLowerCase().includes(searchLower) ||
          (doc.description && doc.description.toLowerCase().includes(searchLower)) ||
          typeLabel.includes(searchLower) ||
          doc.type.toLowerCase().includes(searchLower)
        );
      });
      setFilteredDocuments(filtered);
    }
  }, [documents, searchText]);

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

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const response = await api.getDocuments({ 
        caseId: caseData.id,
        limit: 1000 // 設置較大的限制以獲取所有文件
      });
      setDocuments(response.documents || []);
    } catch (error) {
      message.error('獲取文件列表失敗');
    } finally {
      setLoading(false);
    }
  };

  // 處理搜索
  const handleSearch = (value: string) => {
    setSearchText(value);
    resetToFirstPage();
    updateURLParams({ search: value || null });
  };

  // 清除搜索
  const handleClearSearch = () => {
    setSearchText('');
    resetToFirstPage();
    updateURLParams({ search: null });
  };

  const handleUpload = async (values: any) => {
    try {
      const formData = new FormData();
      formData.append('title', values.title);
      formData.append('description', values.description || '');
      formData.append('type', values.type);
      formData.append('caseId', caseData.id);
      formData.append('uploadedById', currentUserId);
      formData.append('file', values.file.file);

      await api.uploadDocument(formData);
      message.success('文件上傳成功');
      setIsUploadModalVisible(false);
      uploadForm.resetFields();
      fetchDocuments();
    } catch (error) {
      message.error('文件上傳失敗');
    }
  };

  // 處理文件選擇，不再自動填充標題
  const handleFileChange = (info: any) => {
    // 文件選擇變化時的處理邏輯，如果需要的話可以在這裡添加
    console.log('文件選擇變化:', info.file?.name);
  };

  const handleEdit = async (values: any) => {
    if (!currentDocument) return;

    try {
      await api.updateDocument(currentDocument.id, values);
      message.success('文件信息更新成功');
      setIsEditModalVisible(false);
      editForm.resetFields();
      setCurrentDocument(null);
      fetchDocuments();
    } catch (error) {
      message.error('文件信息更新失敗');
    }
  };

  const handleDelete = async (documentId: string) => {
    try {
      await api.deleteDocument(documentId);
      message.success('文件刪除成功');
      fetchDocuments();
    } catch (error) {
      message.error('文件刪除失敗');
    }
  };

  const handleDownload = async (doc: CaseDocument) => {
    try {
      const response = await api.downloadDocument(doc.id);
      
      // 從響應頭中獲取檔名
      let fileName = doc.fileName; // 預設使用資料庫中的檔名
      const contentDisposition = response.headers['content-disposition'];
      if (contentDisposition) {
        const fileNameMatch = contentDisposition.match(/filename\*=UTF-8''(.+)/);
        if (fileNameMatch) {
          fileName = decodeURIComponent(fileNameMatch[1]);
        } else {
          const fallbackMatch = contentDisposition.match(/filename="?([^"]*)"?/);
          if (fallbackMatch) {
            fileName = fallbackMatch[1];
          }
        }
      }
      
      const blob = new Blob([response.data], { type: doc.fileType });
      const url = window.URL.createObjectURL(blob);
      const link = window.document.createElement('a');
      link.href = url;
      link.download = fileName;
      window.document.body.appendChild(link);
      link.click();
      window.document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      message.success('文件下載成功');
    } catch (error) {
      message.error('文件下載失敗');
    }
  };

  const handlePreview = async (doc: CaseDocument) => {
    try {
      const response = await api.previewDocument(doc.id);
      const blob = new Blob([response.data], { type: doc.fileType });
      const url = window.URL.createObjectURL(blob);
      setPreviewUrl(url);
      setCurrentDocument(doc);
      setIsPreviewModalVisible(true);
    } catch (error) {
      message.error('文件預覽失敗');
    }
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.includes('pdf')) return <FilePdfOutlined className="file-icon" style={{ color: '#ff4d4f' }} />;
    if (fileType.includes('word') || fileType.includes('document')) return <FileWordOutlined className="file-icon" style={{ color: '#1890ff' }} />;
    if (fileType.includes('excel') || fileType.includes('spreadsheet')) return <FileExcelOutlined className="file-icon" style={{ color: '#52c41a' }} />;
    if (fileType.includes('image')) return <FileImageOutlined className="file-icon" style={{ color: '#722ed1' }} />;
    if (fileType.includes('text')) return <FileTextOutlined className="file-icon" style={{ color: '#13c2c2' }} />;
    return <FileOutlined className="file-icon" style={{ color: '#8c8c8c' }} />;
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getTypeTag = (type: string, searchText?: string) => {
    const option = documentTypeOptions.find(opt => opt.value === type);
    const label = option?.label || type;
    return (
      <Tag color={option?.color || 'default'}>
        {searchText ? highlightText(label, searchText) : label}
      </Tag>
    );
  };

  const canPreview = (fileType: string): boolean => {
    return fileType.includes('pdf') || 
           fileType.includes('image') || 
           fileType.includes('text');
  };

  // 高亮搜索文字的函數
  const highlightText = (text: string, searchText: string): React.ReactNode => {
    if (!searchText.trim()) return text;
    
    const regex = new RegExp(`(${searchText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    const parts = text.split(regex);
    
    return parts.map((part, index) => 
      regex.test(part) ? (
        <span key={index} style={{ backgroundColor: '#fffb8f', fontWeight: 'bold' }}>
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  const columns: any[] = [
    {
      title: '文件名稱',
      dataIndex: 'fileName',
      key: 'fileName',
      width: 250,
      render: (text: string, record: CaseDocument) => (
        <Space>
          {getFileIcon(record.fileType)}
          <span 
            className="file-name"
            onClick={() => handlePreview(record)}
            title="點擊預覽"
          >
            {highlightText(text, searchText)}
          </span>
        </Space>
      ),
    },
    {
      title: '文件標題',
      dataIndex: 'title',
      key: 'title',
      width: 200,
      ellipsis: true,
      render: (text: string) => highlightText(text, searchText),
    },
    {
      title: '文件類型',
      dataIndex: 'type',
      key: 'type',
      width: 120,
      render: (type: string) => getTypeTag(type, searchText),
    },
    {
      title: '文件大小',
      dataIndex: 'fileSize',
      key: 'fileSize',
      width: 100,
      render: (size: number) => formatFileSize(size),
    },
    {
      title: '上傳者',
      dataIndex: ['uploadedBy', 'name'],
      key: 'uploadedBy',
      width: 100,
    },
    {
      title: '上傳時間',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 150,
      render: (date: string) => formatDate(date),
    },
    {
      title: '操作',
      key: 'actions',
      width: 200,
      render: (_: any, record: CaseDocument) => (
        <Space>
          {canPreview(record.fileType) && (
            <Tooltip title="預覽">
              <Button 
                type="link" 
                icon={<EyeOutlined />} 
                onClick={() => handlePreview(record)}
                size="small"
              />
            </Tooltip>
          )}
          <Tooltip title="下載">
            <Button 
              type="link" 
              icon={<DownloadOutlined />} 
              onClick={() => handleDownload(record)}
              size="small"
            />
          </Tooltip>
          <Tooltip title="編輯">
            <Button 
              type="link" 
              icon={<EditOutlined />} 
              onClick={() => {
                setCurrentDocument(record);
                editForm.setFieldsValue({
                  title: record.title,
                  description: record.description,
                  type: record.type
                });
                setIsEditModalVisible(true);
              }}
              size="small"
            />
          </Tooltip>
          <Popconfirm
            title="確定要刪除此文件嗎？"
            onConfirm={() => handleDelete(record.id)}
            okText="確定"
            cancelText="取消"
          >
            <Tooltip title="刪除">
              <Button 
                type="link" 
                danger 
                icon={<DeleteOutlined />} 
                size="small"
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <StyledCard 
      title={`案件文件管理 - ${caseData.name}`}
      extra={
        <Button 
          type="primary" 
          icon={<UploadOutlined />}
          onClick={() => setIsUploadModalVisible(true)}
        >
          上傳文件
        </Button>
      }
    >
      {/* 搜索框和統計信息 */}
      <div style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={12} md={8}>
            <SearchContainer>
              <AutoComplete
                value={searchText}
                options={searchSuggestions.map(suggestion => ({ value: suggestion }))}
                onChange={handleSearch}
                onSelect={handleSearch}
                filterOption={(inputValue, option) =>
                  option?.value.toLowerCase().includes(inputValue.toLowerCase()) || false
                }
                style={{ width: '100%' }}
              >
                <Search
                  ref={searchInputRef}
                  placeholder="搜索文件名稱、標題、描述或類型..."
                  allowClear
                  enterButton={<SearchOutlined />}
                  size="middle"
                  onSearch={handleSearch}
                />
              </AutoComplete>
            </SearchContainer>
          </Col>
          <Col xs={24} sm={12} md={16}>
            <div style={{ textAlign: 'right' }}>
              <Text type="secondary">
                {searchText ? (
                  <>
                    找到 <Text strong>{filteredDocuments.length}</Text> 個文件
                    （共 <Text strong>{documents.length}</Text> 個文件）
                  </>
                ) : (
                  <>
                    共 <Text strong>{documents.length}</Text> 個文件
                    <br />
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                      提示：按 Ctrl+F 快速搜索，可搜索「合約」、「證據」等類型
                    </Text>
                  </>
                )}
              </Text>
            </div>
          </Col>
        </Row>
      </div>

      <StyledTable
        columns={columns}
        dataSource={filteredDocuments}
        rowKey="id"
        loading={loading}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: filteredDocuments.length,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) => `第 ${range[0]}-${range[1]} 項，共 ${total} 項`,
          onChange: handlePageChange,
          onShowSizeChange: handlePageChange
        }}
        scroll={{ x: 1200 }}
        locale={{
          emptyText: searchText ? (
            <Empty
              image={<SearchOutlined style={{ fontSize: 48, color: '#d9d9d9' }} />}
              description={
                <span>
                  沒有找到包含 &ldquo;<Text strong>{searchText}</Text>&rdquo; 的文件
                  <br />
                  <Button type="link" onClick={handleClearSearch}>
                    清除搜索條件
                  </Button>
                </span>
              }
            />
          ) : (
            <Empty
              image={<InboxOutlined style={{ fontSize: 48, color: '#d9d9d9' }} />}
              description="暫無文件"
            />
          )
        }}
      />

      {/* 上傳文件 Modal */}
      <Modal
        title="上傳文件"
        open={isUploadModalVisible}
        onOk={() => uploadForm.submit()}
        onCancel={() => {
          setIsUploadModalVisible(false);
          uploadForm.resetFields();
        }}
        width={600}
      >
        <Form
          form={uploadForm}
          layout="vertical"
          onFinish={handleUpload}
        >
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item
                name="title"
                label="文件標題"
                rules={[{ required: true, message: '請輸入文件標題' }]}
              >
                <Input placeholder="請輸入文件標題" />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="type"
                label="文件類型"
                rules={[{ required: true, message: '請選擇文件類型' }]}
              >
                <Select placeholder="請選擇文件類型">
                  {documentTypeOptions.map(option => (
                    <Option key={option.value} value={option.value}>
                      {option.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="file"
                label="選擇文件"
                rules={[{ required: true, message: '請選擇要上傳的文件' }]}
              >
                <Upload
                  beforeUpload={() => false}
                  maxCount={1}
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                >
                  <Button icon={<UploadOutlined />}>選擇文件</Button>
                </Upload>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
            label="文件描述"
          >
            <TextArea 
              rows={3} 
              placeholder="請輸入文件描述（選填）" 
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* 編輯文件信息 Modal */}
      <Modal
        title="編輯文件信息"
        open={isEditModalVisible}
        onOk={() => editForm.submit()}
        onCancel={() => {
          setIsEditModalVisible(false);
          editForm.resetFields();
          setCurrentDocument(null);
        }}
        width={600}
      >
        <Form
          form={editForm}
          layout="vertical"
          onFinish={handleEdit}
        >
          <Form.Item
            name="title"
            label="文件標題"
            rules={[{ required: true, message: '請輸入文件標題' }]}
          >
            <Input placeholder="請輸入文件標題" />
          </Form.Item>

          <Form.Item
            name="type"
            label="文件類型"
            rules={[{ required: true, message: '請選擇文件類型' }]}
          >
            <Select placeholder="請選擇文件類型">
              {documentTypeOptions.map(option => (
                <Option key={option.value} value={option.value}>
                  {option.label}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="description"
            label="文件描述"
          >
            <TextArea 
              rows={3} 
              placeholder="請輸入文件描述（選填）" 
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* 文件預覽 Modal */}
      <Modal
        title={`預覽文件 - ${currentDocument?.fileName}`}
        open={isPreviewModalVisible}
        onCancel={() => {
          setIsPreviewModalVisible(false);
          setPreviewUrl('');
          setCurrentDocument(null);
        }}
        footer={[
          <Button 
            key="download" 
            type="primary" 
            icon={<DownloadOutlined />}
            onClick={() => currentDocument && handleDownload(currentDocument)}
          >
            下載文件
          </Button>,
          <Button 
            key="close" 
            onClick={() => {
              setIsPreviewModalVisible(false);
              setPreviewUrl('');
              setCurrentDocument(null);
            }}
          >
            關閉
          </Button>
        ]}
        width="80%"
        style={{ top: 20 }}
        styles={{ body: { height: '70vh', overflow: 'auto' } }}
      >
        {previewUrl && currentDocument && (
          <div style={{ textAlign: 'center' }}>
            {currentDocument.fileType.includes('pdf') ? (
              <iframe
                src={previewUrl}
                style={{ width: '100%', height: '60vh', border: 'none' }}
                title="PDF Preview"
              />
            ) : currentDocument.fileType.includes('image') ? (
              <img
                src={previewUrl}
                alt="Image Preview"
                style={{ maxWidth: '100%', maxHeight: '60vh' }}
              />
            ) : currentDocument.fileType.includes('text') ? (
              <iframe
                src={previewUrl}
                style={{ width: '100%', height: '60vh', border: '1px solid #d9d9d9' }}
                title="Text Preview"
              />
            ) : (
              <div style={{ padding: '40px', textAlign: 'center' }}>
                <FileOutlined style={{ fontSize: '48px', color: '#8c8c8c' }} />
                <div style={{ marginTop: '16px', color: '#8c8c8c' }}>
                  此文件類型不支援線上預覽，請下載後查看
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </StyledCard>
  );
};

export default CaseDocumentList; 