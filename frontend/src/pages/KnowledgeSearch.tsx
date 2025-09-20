import React, { useState, useEffect } from 'react';
import {
  Card,
  Input,
  Button,
  Table,
  Tag,
  Space,
  Row,
  Col,
  Select,
  DatePicker,
  Form,
  Typography,
  Divider,
  List,
  Avatar,
  Tooltip,
  Badge,
  Empty,
  Spin,
  Alert,
  Tabs,
  Collapse,
  Statistic,
  Progress
} from 'antd';
import {
  SearchOutlined,
  FileTextOutlined,
  FolderOutlined,
  BookOutlined,
  HistoryOutlined,
  StarOutlined,
  EyeOutlined,
  DownloadOutlined,
  FilterOutlined,
  ReloadOutlined,
  SaveOutlined,
  ShareAltOutlined,
  TagsOutlined,
  CalendarOutlined,
  UserOutlined
} from '@ant-design/icons';
import { usePaginationWithURL } from '../hooks/usePaginationWithURL';

const { Search } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;
const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { Panel } = Collapse;

interface SearchResult {
  id: string;
  title: string;
  content: string;
  type: 'document' | 'category' | 'template' | 'case';
  category: string;
  tags: string[];
  author: string;
  createdAt: string;
  updatedAt: string;
  views: number;
  downloads: number;
  rating: number;
  relevance: number;
  fileSize?: string;
  fileType?: string;
}

interface SearchHistory {
  id: string;
  query: string;
  timestamp: string;
  resultCount: number;
  filters: any;
}

const KnowledgeSearch: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchHistory, setSearchHistory] = useState<SearchHistory[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState({
    type: [],
    category: [],
    tags: [],
    dateRange: null,
    author: '',
    rating: null
  });
  const [activeTab, setActiveTab] = useState('search');
  const [expandedFilters, setExpandedFilters] = useState(false);

  const { pagination, handlePageChange, setTotal } = usePaginationWithURL();

  // 模擬搜索結果數據
  const mockSearchResults: SearchResult[] = [
    {
      id: '1',
      title: '勞動合同法範本',
      content: '標準勞動合同模板，包含完整的勞動條款和權益保護...',
      type: 'template',
      category: '勞動法',
      tags: ['勞動合同', '模板', '勞動法'],
      author: '張律師',
      createdAt: '2025-01-15',
      updatedAt: '2025-01-20',
      views: 156,
      downloads: 89,
      rating: 4.8,
      relevance: 95,
      fileSize: '2.3MB',
      fileType: 'docx'
    },
    {
      id: '2',
      title: '商業租賃糾紛案例分析',
      content: '分析商業租賃中的常見糾紛類型、法律依據和解決方案...',
      type: 'case',
      category: '商業法',
      tags: ['租賃', '糾紛', '案例分析'],
      author: '李律師',
      createdAt: '2025-01-10',
      updatedAt: '2025-01-18',
      views: 203,
      downloads: 67,
      rating: 4.6,
      relevance: 88,
      fileSize: '1.8MB',
      fileType: 'pdf'
    },
    {
      id: '3',
      title: '知識產權保護指南',
      content: '全面介紹知識產權的類型、保護方式和法律程序...',
      type: 'document',
      category: '知識產權',
      tags: ['知識產權', '保護', '指南'],
      author: '王律師',
      createdAt: '2025-01-05',
      updatedAt: '2025-01-12',
      views: 342,
      downloads: 156,
      rating: 4.9,
      relevance: 92,
      fileSize: '3.1MB',
      fileType: 'pdf'
    }
  ];

  // 模擬搜索歷史
  const mockSearchHistory: SearchHistory[] = [
    {
      id: '1',
      query: '勞動合同',
      timestamp: '2025-01-27 14:30',
      resultCount: 15,
      filters: { type: ['template'], category: ['勞動法'] }
    },
    {
      id: '2',
      query: '商業租賃',
      timestamp: '2025-01-27 13:15',
      resultCount: 8,
      filters: { type: ['case'], category: ['商業法'] }
    },
    {
      id: '3',
      query: '知識產權',
      timestamp: '2025-01-27 11:45',
      resultCount: 23,
      filters: { type: ['document'], category: ['知識產權'] }
    }
  ];

  useEffect(() => {
    setSearchHistory(mockSearchHistory);
  }, []);

  const handleSearch = async (query?: string) => {
    const searchTerm = query || searchQuery;
    if (!searchTerm.trim()) return;

    setIsSearching(true);
    
    // 模擬API調用延遲
    setTimeout(() => {
      const filteredResults = mockSearchResults.filter(result => 
        result.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        result.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        result.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
      
      setSearchResults(filteredResults);
      setIsSearching(false);
      
      // 添加到搜索歷史
      const newHistory: SearchHistory = {
        id: Date.now().toString(),
        query: searchTerm,
        timestamp: new Date().toLocaleString(),
        resultCount: filteredResults.length,
        filters: selectedFilters
      };
      setSearchHistory(prev => [newHistory, ...prev.slice(0, 9)]);
    }, 1000);
  };

  const handleFilterChange = (key: string, value: any) => {
    setSelectedFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const clearFilters = () => {
    setSelectedFilters({
      type: [],
      category: [],
      tags: [],
      dateRange: null,
      author: '',
      rating: null
    });
  };

  const applyFilters = () => {
    handleSearch();
  };

  const handleHistoryClick = (history: SearchHistory) => {
    setSearchQuery(history.query);
    setSelectedFilters(history.filters);
    handleSearch(history.query);
  };

  const columns = [
    {
      title: '標題',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: SearchResult) => (
        <div>
          <div style={{ fontWeight: 'bold', marginBottom: 4 }}>
            {record.type === 'template' && <FileTextOutlined style={{ color: '#1890ff', marginRight: 8 }} />}
            {record.type === 'case' && <BookOutlined style={{ color: '#52c41a', marginRight: 8 }} />}
            {record.type === 'document' && <FolderOutlined style={{ color: '#fa8c16', marginRight: 8 }} />}
            {text}
          </div>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {record.content.substring(0, 100)}...
          </Text>
        </div>
      ),
      width: '40%'
    },
    {
      title: '分類',
      dataIndex: 'category',
      key: 'category',
      render: (text: string) => <Tag color="blue">{text}</Tag>,
      width: '12%'
    },
    {
      title: '標籤',
      dataIndex: 'tags',
      key: 'tags',
      render: (tags: string[]) => (
        <Space wrap>
                     {tags.map(tag => (
             <Tag key={tag}>{tag}</Tag>
           ))}
        </Space>
      ),
      width: '15%'
    },
    {
      title: '作者',
      dataIndex: 'author',
      key: 'author',
      render: (text: string) => (
        <Space>
          <UserOutlined />
          {text}
        </Space>
      ),
      width: '10%'
    },
    {
      title: '統計',
      key: 'stats',
      render: (record: SearchResult) => (
        <div style={{ textAlign: 'center' }}>
          <div style={{ marginBottom: 4 }}>
            <Tooltip title="瀏覽次數">
              <EyeOutlined style={{ marginRight: 4 }} />
              {record.views}
            </Tooltip>
          </div>
          <div>
            <Tooltip title="下載次數">
              <DownloadOutlined style={{ marginRight: 4 }} />
              {record.downloads}
            </Tooltip>
          </div>
        </div>
      ),
      width: '8%'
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
      width: '8%'
    },
    {
      title: '操作',
      key: 'actions',
      render: (record: SearchResult) => (
        <Space>
          <Button type="link" size="small" icon={<EyeOutlined />}>
            查看
          </Button>
          <Button type="link" size="small" icon={<DownloadOutlined />}>
            下載
          </Button>
          <Button type="link" size="small" icon={<SaveOutlined />}>
            收藏
          </Button>
          <Button type="link" size="small" icon={<ShareAltOutlined />}>
            分享
          </Button>
        </Space>
      ),
      width: '15%'
    }
  ];

  const filterPanel = (
    <Card 
      title={
        <Space>
          <FilterOutlined />
          搜索篩選器
        </Space>
      }
      size="small"
      style={{ marginBottom: 16 }}
    >
      <Row gutter={[16, 16]}>
        <Col span={8}>
          <Form.Item label="文檔類型">
            <Select
              mode="multiple"
              placeholder="選擇文檔類型"
              value={selectedFilters.type}
              onChange={(value) => handleFilterChange('type', value)}
              style={{ width: '100%' }}
            >
              <Option value="document">文檔</Option>
              <Option value="template">模板</Option>
              <Option value="case">案例</Option>
              <Option value="category">分類</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item label="分類">
            <Select
              mode="multiple"
              placeholder="選擇分類"
              value={selectedFilters.category}
              onChange={(value) => handleFilterChange('category', value)}
              style={{ width: '100%' }}
            >
              <Option value="勞動法">勞動法</Option>
              <Option value="商業法">商業法</Option>
              <Option value="知識產權">知識產權</Option>
              <Option value="刑事法">刑事法</Option>
              <Option value="民事法">民事法</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item label="標籤">
            <Select
              mode="tags"
              placeholder="輸入或選擇標籤"
              value={selectedFilters.tags}
              onChange={(value) => handleFilterChange('tags', value)}
              style={{ width: '100%' }}
            >
              <Option value="勞動合同">勞動合同</Option>
              <Option value="模板">模板</Option>
              <Option value="糾紛">糾紛</Option>
              <Option value="案例分析">案例分析</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item label="日期範圍">
            <RangePicker
              value={selectedFilters.dateRange}
              onChange={(value) => handleFilterChange('dateRange', value)}
              style={{ width: '100%' }}
            />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item label="作者">
            <Input
              placeholder="輸入作者姓名"
              value={selectedFilters.author}
              onChange={(e) => handleFilterChange('author', e.target.value)}
            />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item label="最低評分">
            <Select
              placeholder="選擇最低評分"
              value={selectedFilters.rating}
              onChange={(value) => handleFilterChange('rating', value)}
              style={{ width: '100%' }}
            >
              <Option value={3}>3星以上</Option>
              <Option value={4}>4星以上</Option>
              <Option value={4.5}>4.5星以上</Option>
            </Select>
          </Form.Item>
        </Col>
      </Row>
      <Row>
        <Col span={24} style={{ textAlign: 'right' }}>
          <Space>
            <Button onClick={clearFilters}>清除篩選</Button>
            <Button type="primary" onClick={applyFilters}>
              應用篩選
            </Button>
          </Space>
        </Col>
      </Row>
    </Card>
  );

  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <Title level={2}>
          <SearchOutlined style={{ marginRight: 12, color: '#1890ff' }} />
          知識庫搜索
        </Title>
        <Paragraph>
          搜索法律文檔、模板、案例和最佳實踐，快速找到您需要的法律知識資源
        </Paragraph>

        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="搜索" key="search">
            <div style={{ marginBottom: 24 }}>
              <Search
                placeholder="輸入關鍵詞搜索法律文檔、模板、案例..."
                enterButton={
                  <Button type="primary" icon={<SearchOutlined />} loading={isSearching}>
                    搜索
                  </Button>
                }
                size="large"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onSearch={handleSearch}
                style={{ marginBottom: 16 }}
              />

              <Collapse 
                ghost 
                activeKey={expandedFilters ? ['filters'] : []}
                onChange={(keys) => setExpandedFilters(keys.length > 0)}
              >
                <Panel 
                  header={
                    <Space>
                      <FilterOutlined />
                      高級篩選
                      {Object.values(selectedFilters).some(v => v && (Array.isArray(v) ? v.length > 0 : v !== '')) && (
                        <Badge count={Object.values(selectedFilters).filter(v => v && (Array.isArray(v) ? v.length > 0 : v !== '')).length} />
                      )}
                    </Space>
                  } 
                  key="filters"
                >
                  {filterPanel}
                </Panel>
              </Collapse>
            </div>

            {isSearching ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <Spin size="large" />
                <div style={{ marginTop: 16 }}>正在搜索中...</div>
              </div>
            ) : searchResults.length > 0 ? (
              <div>
                <div style={{ marginBottom: 16 }}>
                  <Alert
                    message={`找到 ${searchResults.length} 個結果`}
                    type="info"
                    showIcon
                    action={
                      <Button size="small" onClick={() => handleSearch()}>
                        重新搜索
                      </Button>
                    }
                  />
                </div>
                
                                 <Table
                   columns={columns}
                   dataSource={searchResults}
                   rowKey="id"
                   pagination={{
                     current: pagination.current,
                     pageSize: pagination.pageSize,
                     total: pagination.total,
                     onChange: (page, size) => handlePageChange(page, size),
                     showSizeChanger: true,
                     showQuickJumper: true,
                     showTotal: (total, range) => `第 ${range[0]}-${range[1]} 條，共 ${total} 條`
                   }}
                   scroll={{ x: 1200 }}
                 />
              </div>
            ) : searchQuery && !isSearching ? (
              <Empty
                description="沒有找到相關結果"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              >
                <Space>
                  <Button onClick={() => setSearchQuery('')}>清除搜索</Button>
                  <Button type="primary" onClick={() => handleSearch()}>重新搜索</Button>
                </Space>
              </Empty>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                <SearchOutlined style={{ fontSize: '48px', marginBottom: 16 }} />
                <div>輸入關鍵詞開始搜索</div>
              </div>
            )}
          </TabPane>

          <TabPane tab="搜索歷史" key="history">
            <div style={{ marginBottom: 16 }}>
              <Space>
                <Button icon={<ReloadOutlined />} onClick={() => setSearchHistory(mockSearchHistory)}>
                  刷新歷史
                </Button>
                <Button danger>清空歷史</Button>
              </Space>
            </div>
            
            <List
              dataSource={searchHistory}
              renderItem={(item) => (
                <List.Item
                  actions={[
                    <Button 
                      type="link" 
                      key="search" 
                      onClick={() => handleHistoryClick(item)}
                    >
                      重新搜索
                    </Button>
                  ]}
                >
                  <List.Item.Meta
                    avatar={<Avatar icon={<HistoryOutlined />} />}
                    title={
                      <Space>
                        <Text strong>{item.query}</Text>
                        <Tag color="blue">{item.resultCount} 個結果</Tag>
                      </Space>
                    }
                    description={
                      <Space>
                        <Text type="secondary">
                          <CalendarOutlined style={{ marginRight: 4 }} />
                          {item.timestamp}
                        </Text>
                        {item.filters.type && item.filters.type.length > 0 && (
                          <Tag color="green">類型: {item.filters.type.join(', ')}</Tag>
                        )}
                        {item.filters.category && item.filters.category.length > 0 && (
                          <Tag color="orange">分類: {item.filters.category.join(', ')}</Tag>
                        )}
                      </Space>
                    }
                  />
                </List.Item>
              )}
            />
          </TabPane>

          <TabPane tab="熱門搜索" key="popular">
            <Row gutter={[16, 16]}>
              <Col span={8}>
                <Card size="small">
                  <Statistic
                    title="勞動合同"
                    value={156}
                    suffix="次搜索"
                    prefix={<FileTextOutlined />}
                  />
                </Card>
              </Col>
              <Col span={8}>
                <Card size="small">
                  <Statistic
                    title="商業租賃"
                    value={89}
                    suffix="次搜索"
                    prefix={<BookOutlined />}
                  />
                </Card>
              </Col>
              <Col span={8}>
                <Card size="small">
                  <Statistic
                    title="知識產權"
                    value={203}
                    suffix="次搜索"
                    prefix={<FolderOutlined />}
                  />
                </Card>
              </Col>
            </Row>
            
            <Divider />
            
            <Title level={4}>推薦搜索</Title>
            <Space wrap>
              {['勞動合同法', '商業租賃糾紛', '知識產權保護', '刑事辯護', '民事訴訟'].map(tag => (
                <Tag 
                  key={tag} 
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    setSearchQuery(tag);
                    setActiveTab('search');
                  }}
                >
                  {tag}
                </Tag>
              ))}
            </Space>
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
};

export default KnowledgeSearch;
