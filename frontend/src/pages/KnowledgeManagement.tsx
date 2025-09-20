import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  Button,
  Space,
  Tabs,
  Typography,
  Tag,
  Divider,
  Alert,
  Tooltip,
  Badge
} from 'antd';
import {
  BookOutlined,
  FileTextOutlined,
  FolderOutlined,
  TagsOutlined,
  SearchOutlined,
  PlusOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  DownloadOutlined,
  UploadOutlined,
  HistoryOutlined,
  StarOutlined,
  ShareAltOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;

// 知識管理統計數據
interface KnowledgeStats {
  totalDocuments: number;
  totalCategories: number;
  totalTemplates: number;
  totalCases: number;
  totalTags: number;
  recentUploads: number;
  popularDocuments: number;
  searchCount: number;
}

const KnowledgeManagement: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<KnowledgeStats>({
    totalDocuments: 0,
    totalCategories: 0,
    totalTemplates: 0,
    totalCases: 0,
    totalTags: 0,
    recentUploads: 0,
    popularDocuments: 0,
    searchCount: 0
  });

  // 模擬獲取統計數據
  useEffect(() => {
    // TODO: 調用API獲取實際數據
    setStats({
      totalDocuments: 156,
      totalCategories: 12,
      totalTemplates: 45,
      totalCases: 89,
      totalTags: 67,
      recentUploads: 23,
      popularDocuments: 34,
      searchCount: 1234
    });
  }, []);

  const handleTabChange = (key: string) => {
    switch (key) {
      case 'categories':
        navigate('/knowledge/categories');
        break;
      case 'documents':
        navigate('/knowledge/documents');
        break;
      case 'templates':
        navigate('/knowledge/templates');
        break;
      case 'cases':
        navigate('/knowledge/cases');
        break;
      case 'tags':
        navigate('/knowledge/tags');
        break;
      case 'search':
        navigate('/knowledge/search');
        break;
      default:
        break;
    }
  };

  return (
    <div style={{ padding: '24px' }}>
      {/* 頁面標題 */}
      <div style={{ marginBottom: '24px' }}>
        <Title level={2}>
          <BookOutlined style={{ marginRight: '12px', color: '#1890ff' }} />
          知識管理系統
        </Title>
        <Text type="secondary">
          管理法律文檔、模板、案例和知識庫，提升工作效率和知識共享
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
              title="分類數量"
              value={stats.totalCategories}
              prefix={<FolderOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="模板數量"
              value={stats.totalTemplates}
              prefix={<FileTextOutlined style={{ color: '#fa8c16' }} />}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="案例數量"
              value={stats.totalCases}
              prefix={<BookOutlined style={{ color: '#722ed1' }} />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 功能模塊卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} md={8}>
          <Card
            hoverable
            title={
              <Space>
                <FolderOutlined style={{ color: '#52c41a' }} />
                分類管理
              </Space>
            }
            extra={
              <Button type="link" onClick={() => navigate('/knowledge/categories')}>
                管理
              </Button>
            }
          >
            <Paragraph>
              管理知識庫的分類結構，建立清晰的知識體系
            </Paragraph>
            <Space>
              <Tag color="green">{stats.totalCategories} 個分類</Tag>
              <Tag color="blue">支持多級分類</Tag>
            </Space>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8}>
          <Card
            hoverable
            title={
              <Space>
                <FileTextOutlined style={{ color: '#1890ff' }} />
                文檔管理
              </Space>
            }
            extra={
              <Button type="link" onClick={() => navigate('/knowledge/documents')}>
                管理
              </Button>
            }
          >
            <Paragraph>
              上傳、分類、搜索和管理法律文檔
            </Paragraph>
            <Space>
              <Tag color="green">{stats.totalDocuments} 個文檔</Tag>
              <Tag color="blue">支持多種格式</Tag>
            </Space>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8}>
          <Card
            hoverable
            title={
              <Space>
                <FileTextOutlined style={{ color: '#fa8c16' }} />
                模板管理
              </Space>
            }
            extra={
              <Button type="link" onClick={() => navigate('/knowledge/templates')}>
                管理
              </Button>
            }
          >
            <Paragraph>
              管理常用的法律文檔模板
            </Paragraph>
            <Space>
              <Tag color="green">{stats.totalTemplates} 個模板</Tag>
              <Tag color="blue">快速生成文檔</Tag>
            </Space>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8}>
          <Card
            hoverable
            title={
              <Space>
                <BookOutlined style={{ color: '#722ed1' }} />
                案例管理
              </Space>
            }
            extra={
              <Button type="link" onClick={() => navigate('/knowledge/cases')}>
                管理
              </Button>
            }
          >
            <Paragraph>
              管理法律案例和相關文檔
            </Paragraph>
            <Space>
              <Tag color="green">{stats.totalCases} 個案例</Tag>
              <Tag color="blue">案例學習</Tag>
            </Space>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8}>
          <Card
            hoverable
            title={
              <Space>
                <TagsOutlined style={{ color: '#eb2f96' }} />
                標籤管理
              </Space>
            }
            extra={
              <Button type="link" onClick={() => navigate('/knowledge/tags')}>
                管理
              </Button>
            }
          >
            <Paragraph>
              管理文檔標籤，提升搜索效率
            </Paragraph>
            <Space>
              <Tag color="green">{stats.totalTags} 個標籤</Tag>
              <Tag color="blue">智能分類</Tag>
            </Space>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8}>
          <Card
            hoverable
            title={
              <Space>
                <SearchOutlined style={{ color: '#13c2c2' }} />
                智能搜索
              </Space>
            }
            extra={
              <Button type="link" onClick={() => navigate('/knowledge/search')}>
                搜索
              </Button>
            }
          >
            <Paragraph>
              全文搜索和智能推薦
            </Paragraph>
            <Space>
              <Tag color="green">{stats.searchCount} 次搜索</Tag>
              <Tag color="blue">AI 推薦</Tag>
            </Space>
          </Card>
        </Col>
      </Row>

      {/* 快速操作 */}
      <Card title="快速操作" style={{ marginBottom: '24px' }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={6}>
            <Button
              type="primary"
              icon={<UploadOutlined />}
              block
              onClick={() => navigate('/knowledge/documents/upload')}
            >
              上傳文檔
            </Button>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Button
              icon={<PlusOutlined />}
              block
              onClick={() => navigate('/knowledge/categories/create')}
            >
              新建分類
            </Button>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Button
              icon={<FileTextOutlined />}
              block
              onClick={() => navigate('/knowledge/templates/create')}
            >
              新建模板
            </Button>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Button
              icon={<SearchOutlined />}
              block
              onClick={() => navigate('/knowledge/search')}
            >
              搜索知識庫
            </Button>
          </Col>
        </Row>
      </Card>

      {/* 最近活動 */}
      <Card title="最近活動" style={{ marginBottom: '24px' }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12}>
            <div style={{ padding: '16px', background: '#f5f5f5', borderRadius: '8px' }}>
              <Title level={5}>
                <HistoryOutlined style={{ marginRight: '8px' }} />
                最近上傳
              </Title>
              <Text type="secondary">
                最近 {stats.recentUploads} 個文檔被上傳到知識庫
              </Text>
            </div>
          </Col>
          <Col xs={24} sm={12}>
            <div style={{ padding: '16px', background: '#f5f5f5', borderRadius: '8px' }}>
              <Title level={5}>
                <StarOutlined style={{ marginRight: '8px' }} />
                熱門文檔
              </Title>
              <Text type="secondary">
                有 {stats.popularDocuments} 個文檔被頻繁訪問
              </Text>
            </div>
          </Col>
        </Row>
      </Card>

      {/* 側欄導覽組件 */}
      <SidebarNavigation
        modules={navigationModules}
        categories={navigationCategories}
        defaultExpandedCategories={['system']}
      />
    </div>
  );
};

export default KnowledgeManagement;




