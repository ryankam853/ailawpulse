import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Upload,
  message,
  Space,
  Tooltip,
  Popconfirm,
  Tag,
  Row,
  Col,
  AutoComplete,
  Card
} from 'antd';
import {
  UploadOutlined,
  DownloadOutlined,
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  SearchOutlined,
  ClearOutlined
} from '@ant-design/icons';
import styled from 'styled-components';
import api from '../../services/api';

const { Option } = Select;
const { TextArea } = Input;
const { Search } = Input;

// 客戶文件類型選項
const clientDocumentTypeOptions = [
  { value: 'IDENTITY', label: '身份證明', color: 'blue' },
  { value: 'CONTRACT', label: '合約文件', color: 'green' },
  { value: 'FINANCIAL', label: '財務文件', color: 'orange' },
  { value: 'LEGAL', label: '法律文件', color: 'purple' },
  { value: 'CORRESPONDENCE', label: '通信記錄', color: 'cyan' },
  { value: 'OTHER', label: '其他文件', color: 'default' }
];

interface ClientDocument {
  id: string;
  title: string;
  description?: string;
  type: string;
  filePath: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  clientId: string;
  uploadedById: string;
  createdAt: string;
  updatedAt: string;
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

interface ClientData {
  id: string;
  name: string;
  memberNumber: number;
}

interface ClientDocumentListProps {
  clientData: ClientData;
  currentUserId: string;
}

const StyledCard = styled(Card)`
  .ant-card-head {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-bottom: none;
    
    .ant-card-head-title {
      color: white;
      font-weight: 600;
      font-size: 16px;
    }
    
    .ant-card-extra {
      .ant-btn {
        border-color: rgba(255, 255, 255, 0.3);
        color: white;
        
        &:hover {
          background-color: rgba(255, 255, 255, 0.1);
          border-color: rgba(255, 255, 255, 0.5);
        }
      }
    }
  }
`;

const SearchContainer = styled.div`
  .ant-input-search {
    .ant-input-search-button {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border: none;
      
      &:hover {
        background: linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%);
      }
    }
  }
`;

// 高亮搜索文字的函數
const highlightText = (text: string, searchText: string) => {
  if (!searchText) return text;
  
  const regex = new RegExp(`(${searchText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);
  
  return parts.map((part, index) => 
    regex.test(part) ? (
      <span key={index} style={{ backgroundColor: '#fff566', fontWeight: 'bold' }}>
        {part}
      </span>
    ) : part
  );
};

const ClientDocumentList: React.FC<ClientDocumentListProps> = ({ clientData, currentUserId }) => {
  const [documents, setDocuments] = useState<ClientDocument[]>([]);
  const [filteredDocuments, setFilteredDocuments] = useState<ClientDocument[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [searchSuggestions, setSearchSuggestions] = useState<string[]>([]);
  const [isUploadModalVisible, setIsUploadModalVisible] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [isPreviewModalVisible, setIsPreviewModalVisible] = useState(false);
  const [currentDocument, setCurrentDocument] = useState<ClientDocument | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [uploadForm] = Form.useForm();
  const [editForm] = Form.useForm();
  const searchInputRef = React.useRef<any>(null);

  useEffect(() => {
    if (clientData?.id) {
      fetchDocuments();
    }
  }, [clientData?.id]);

  // 獲取文件類型標籤的函數
  const getTypeLabel = (type: string): string => {
    const option = clientDocumentTypeOptions.find(opt => opt.value === type);
    return option?.label || type;
  };

  // 實時搜索過濾
  useEffect(() => {
    if (!searchText.trim()) {
      setFilteredDocuments(documents);
      return;
    }

    const keyword = searchText.toLowerCase();
    const filtered = documents.filter(doc => {
      return (
        doc.title.toLowerCase().includes(keyword) ||
        doc.fileName.toLowerCase().includes(keyword) ||
        (doc.description && doc.description.toLowerCase().includes(keyword)) ||
        getTypeLabel(doc.type).toLowerCase().includes(keyword) ||
        doc.type.toLowerCase().includes(keyword)
      );
    });
    
    setFilteredDocuments(filtered);
  }, [searchText, documents]);

  // 生成搜索建議
  useEffect(() => {
    const suggestions = new Set<string>();
    
    documents.forEach(doc => {
      // 從標題提取關鍵詞
      const titleWords = doc.title.split(/\s+/).filter(word => word.length > 1);
      titleWords.forEach(word => suggestions.add(word));
      
      // 從檔名提取關鍵詞（去除副檔名）
      const nameWithoutExt = doc.fileName.replace(/\.[^/.]+$/, '');
      const nameWords = nameWithoutExt.split(/[\s_-]+/).filter(word => word.length > 1);
      nameWords.forEach(word => suggestions.add(word));
      
      // 添加文件類型標籤
      suggestions.add(getTypeLabel(doc.type));
    });
    
    setSearchSuggestions(Array.from(suggestions).slice(0, 10));
  }, [documents]);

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
        clientId: clientData.id,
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
  };

  // 清除搜索
  const handleClearSearch = () => {
    setSearchText('');
  };

  const handleUpload = async (values: any) => {
    try {
      const formData = new FormData();
      formData.append('title', values.title);
      formData.append('description', values.description || '');
      formData.append('type', values.type);
      formData.append('clientId', clientData.id);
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

  const handleDownload = async (doc: ClientDocument) => {
    try {
      const response = await api.downloadDocument(doc.id);
      
      // 從響應頭中獲取檔名
      let fileName = doc.fileName;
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

  const handlePreview = async (doc: ClientDocument) => {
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
    if (fileType.includes('pdf')) return <span style={{ color: '#ff4d4f', fontSize: '16px' }}>📄</span>;
    if (fileType.includes('word') || fileType.includes('document')) return <span style={{ color: '#1890ff', fontSize: '16px' }}>📝</span>;
    if (fileType.includes('excel') || fileType.includes('spreadsheet')) return <span style={{ color: '#52c41a', fontSize: '16px' }}>📊</span>;
    if (fileType.includes('image')) return <span style={{ color: '#722ed1', fontSize: '16px' }}>🖼️</span>;
    if (fileType.includes('text')) return <span style={{ color: '#13c2c2', fontSize: '16px' }}>📋</span>;
    return <span style={{ color: '#8c8c8c', fontSize: '16px' }}>📎</span>;
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getTypeTag = (type: string, searchText?: string) => {
    const option = clientDocumentTypeOptions.find(opt => opt.value === type);
    const label = option?.label || type;
    return (
      <Tag color={option?.color || 'default'}>
        {searchText ? highlightText(label, searchText) : label}
      </Tag>
    );
  };

  const canPreview = (fileType: string): boolean => {
    return fileType.includes('pdf') || fileType.includes('image');
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleString('zh-TW', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const columns: any[] = [
    {
      title: '檔案',
      dataIndex: 'fileName',
      key: 'fileName',
      width: 200,
      render: (fileName: string, record: ClientDocument) => (
        <Space>
          {getFileIcon(record.fileType)}
          <span title={fileName}>
            {searchText ? highlightText(fileName, searchText) : fileName}
          </span>
        </Space>
      ),
    },
    {
      title: '標題',
      dataIndex: 'title',
      key: 'title',
      width: 200,
      render: (title: string) => (
        <span title={title}>
          {searchText ? highlightText(title, searchText) : title}
        </span>
      ),
    },
    {
      title: '類型',
      dataIndex: 'type',
      key: 'type',
      width: 120,
      render: (type: string) => getTypeTag(type, searchText),
    },
    {
      title: '大小',
      dataIndex: 'fileSize',
      key: 'fileSize',
      width: 100,
      render: (size: number) => formatFileSize(size),
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      width: 200,
      render: (description: string) => (
        <span title={description}>
          {description ? (searchText ? highlightText(description, searchText) : description) : '-'}
        </span>
      ),
    },
    {
      title: '上傳者',
      dataIndex: 'uploadedBy',
      key: 'uploadedBy',
      width: 120,
      render: (uploadedBy: any) => uploadedBy?.name || '-',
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
      render: (_: any, record: ClientDocument) => (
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
      title={`客戶文件管理 - ${clientData.name} (${String(clientData.memberNumber).padStart(6, '0')})`}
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
          
          <Col xs={24} sm={12} md={8}>
            <div style={{ color: '#666', fontSize: '14px' }}>
              {searchText ? (
                <>
                  找到 <strong>{filteredDocuments.length}</strong> 個文件，共 <strong>{documents.length}</strong> 個
                  <Button 
                    type="link" 
                    icon={<ClearOutlined />} 
                    onClick={handleClearSearch}
                    size="small"
                    style={{ marginLeft: 8 }}
                  >
                    清除搜索
                  </Button>
                </>
              ) : (
                <>共 <strong>{documents.length}</strong> 個文件</>
              )}
            </div>
          </Col>
          
          <Col xs={24} sm={24} md={8}>
            <div style={{ fontSize: '12px', color: '#999', textAlign: 'right' }}>
              💡 提示：按 Ctrl+F 快速搜索
            </div>
          </Col>
        </Row>
      </div>

      {/* 文件列表 */}
      {filteredDocuments.length === 0 && searchText ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '40px 0', 
          color: '#999',
          background: '#fafafa',
          borderRadius: '6px',
          border: '1px dashed #d9d9d9'
        }}>
          <SearchOutlined style={{ fontSize: '24px', marginBottom: '12px' }} />
          <div style={{ fontSize: '16px', marginBottom: '8px' }}>
            沒有找到匹配 &ldquo;{searchText}&rdquo; 的文件
          </div>
          <div style={{ fontSize: '14px', marginBottom: '16px' }}>
            請嘗試使用其他關鍵詞搜索
          </div>
          <Button 
            type="primary" 
            ghost 
            icon={<ClearOutlined />} 
            onClick={handleClearSearch}
          >
            清除搜索條件
          </Button>
        </div>
      ) : (
        <Table
          columns={columns}
          dataSource={filteredDocuments}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `第 ${range[0]}-${range[1]} 項，共 ${total} 項`,
            pageSizeOptions: ['10', '20', '50', '100'],
          }}
          scroll={{ x: 1200 }}
        />
      )}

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
                  {clientDocumentTypeOptions.map(option => (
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
              {clientDocumentTypeOptions.map(option => (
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
        width={800}
        footer={null}
      >
        {previewUrl && currentDocument && (
          <div style={{ textAlign: 'center' }}>
            {currentDocument.fileType.includes('pdf') ? (
              <iframe
                src={previewUrl}
                width="100%"
                height="600px"
                style={{ border: 'none' }}
              />
            ) : currentDocument.fileType.includes('image') ? (
              <img
                src={previewUrl}
                alt={currentDocument.fileName}
                style={{ maxWidth: '100%', maxHeight: '600px' }}
              />
            ) : (
              <div>此文件類型不支援預覽</div>
            )}
          </div>
        )}
      </Modal>
    </StyledCard>
  );
};

export default ClientDocumentList; 