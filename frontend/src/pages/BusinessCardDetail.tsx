import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Row,
  Col,
  Typography,
  Tag,
  Space,
  Button,
  Statistic,
  Badge,
  message,
  Skeleton,
  Descriptions
} from 'antd';
import {
  UserOutlined,
  PhoneOutlined,
  MailOutlined,
  GlobalOutlined,
  BankOutlined,
  TeamOutlined,
  EditOutlined,
  ArrowLeftOutlined,
  CalendarOutlined,
  EnvironmentOutlined,
  WechatOutlined,
  LinkedinOutlined
} from '@ant-design/icons';
import axios from 'axios';
import { BusinessCard } from '../types';
import ContactHistoryModal from '../components/BusinessCard/ContactHistoryModal';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';

const { Title, Text, Paragraph } = Typography;

const BusinessCardDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [businessCard, setBusinessCard] = useState<BusinessCard | null>(null);
  const [loading, setLoading] = useState(true);
  const [contactHistoryVisible, setContactHistoryVisible] = useState(false);

  // 創建 API 實例
  const api = axios.create({
    baseURL: 'http://localhost:3000/api',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // 請求攔截器
  api.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // 獲取卡片詳情
  const fetchBusinessCard = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/business-cards/${id}`);
      setBusinessCard(response.data);
    } catch (error) {
      message.error('獲取卡片詳情失敗');
      navigate('/business-cards');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchBusinessCard();
    }
  }, [id]);

  if (loading) {
    return (
      <div style={{ padding: '24px' }}>
        <Skeleton active />
      </div>
    );
  }

  if (!businessCard) {
    return (
      <div style={{ padding: '24px' }}>
        <Title level={3}>卡片不存在</Title>
        <Button onClick={() => navigate('/business-cards')}>
          返回列表
        </Button>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      {/* 頁面標題 */}
      <div style={{ marginBottom: '24px' }}>
        <Button 
          icon={<ArrowLeftOutlined />} 
          onClick={() => navigate('/business-cards')}
          style={{ marginBottom: '16px' }}
        >
          返回列表
        </Button>
        <Title level={2}>
          <UserOutlined style={{ marginRight: '8px' }} />
          {businessCard.name}
        </Title>
      </div>

      <Row gutter={24}>
        {/* 左側：基本信息 */}
        <Col span={16}>
          <Card title="基本信息" style={{ marginBottom: '24px' }}>
            <Row gutter={24}>
              <Col span={12}>
                <Descriptions column={1} size="small">
                  <Descriptions.Item label="姓名">
                    <Text strong>{businessCard.name}</Text>
                  </Descriptions.Item>
                  <Descriptions.Item label="公司">
                    {businessCard.company || '-'}
                  </Descriptions.Item>
                  <Descriptions.Item label="職位">
                    {businessCard.position || '-'}
                  </Descriptions.Item>
                  <Descriptions.Item label="行業">
                    {businessCard.industry ? (
                      <Tag color="blue">{businessCard.industry.name}</Tag>
                    ) : '-'}
                  </Descriptions.Item>
                </Descriptions>
              </Col>
              <Col span={12}>
                <Descriptions column={1} size="small">
                  <Descriptions.Item label="狀態">
                    <Badge 
                      status={businessCard.isActive ? 'success' : 'default'} 
                      text={businessCard.isActive ? '啟用' : '停用'} 
                    />
                  </Descriptions.Item>
                  <Descriptions.Item label="客戶身份">
                    {businessCard.isClient ? (
                      <Tag color="green">是</Tag>
                    ) : (
                      <Tag color="default">否</Tag>
                    )}
                  </Descriptions.Item>
                  <Descriptions.Item label="中介身份">
                    {businessCard.isIntermediary ? (
                      <Tag color="purple">是</Tag>
                    ) : (
                      <Tag color="default">否</Tag>
                    )}
                  </Descriptions.Item>
                  <Descriptions.Item label="最後聯絡">
                    {businessCard.lastContactDate ? 
                      new Date(businessCard.lastContactDate).toLocaleDateString() : 
                      '無記錄'
                    }
                  </Descriptions.Item>
                </Descriptions>
              </Col>
            </Row>
          </Card>

          {/* 聯絡信息 */}
          <Card title="聯絡信息" style={{ marginBottom: '24px' }}>
            <Row gutter={24}>
              <Col span={12}>
                <Space direction="vertical" style={{ width: '100%' }}>
                  {businessCard.phone && (
                    <div>
                      <PhoneOutlined style={{ marginRight: '8px' }} />
                      <Text copyable>{businessCard.phone}</Text>
                    </div>
                  )}
                  {businessCard.mobile && (
                    <div>
                      <PhoneOutlined style={{ marginRight: '8px' }} />
                      <Text copyable>{businessCard.mobile}</Text>
                    </div>
                  )}
                  {businessCard.email && (
                    <div>
                      <MailOutlined style={{ marginRight: '8px' }} />
                      <Text copyable>{businessCard.email}</Text>
                    </div>
                  )}
                  {businessCard.website && (
                    <div>
                      <GlobalOutlined style={{ marginRight: '8px' }} />
                      <Text copyable>{businessCard.website}</Text>
                    </div>
                  )}
                </Space>
              </Col>
              <Col span={12}>
                <Space direction="vertical" style={{ width: '100%' }}>
                  {businessCard.wechatId && (
                    <div>
                      <WechatOutlined style={{ marginRight: '8px' }} />
                      <Text copyable>{businessCard.wechatId}</Text>
                    </div>
                  )}
                  {businessCard.linkedinUrl && (
                    <div>
                      <LinkedinOutlined style={{ marginRight: '8px' }} />
                      <Text copyable>{businessCard.linkedinUrl}</Text>
                    </div>
                  )}
                  {businessCard.address && (
                    <div>
                      <EnvironmentOutlined style={{ marginRight: '8px' }} />
                      <Text>{businessCard.address}</Text>
                    </div>
                  )}
                </Space>
              </Col>
            </Row>
          </Card>

          {/* 標籤和備註 */}
          <Card title="標籤和備註">
            <Row gutter={24}>
              <Col span={12}>
                <div style={{ marginBottom: '16px' }}>
                  <Text strong>標籤：</Text>
                  <div style={{ marginTop: '8px' }}>
                    {businessCard.tags && businessCard.tags.length > 0 ? (
                      <Space wrap>
                        {businessCard.tags.map((tag, index) => (
                          <Tag key={index} color="green">{tag}</Tag>
                        ))}
                      </Space>
                    ) : (
                      <Text type="secondary">無標籤</Text>
                    )}
                  </div>
                </div>
              </Col>
              <Col span={12}>
                <div>
                  <Text strong>備註：</Text>
                  <Paragraph style={{ marginTop: '8px' }}>
                    {businessCard.notes || '無備註'}
                  </Paragraph>
                </div>
              </Col>
            </Row>
          </Card>
        </Col>

        {/* 右側：統計和操作 */}
        <Col span={8}>
          {/* 統計卡片 */}
          <Card title="統計信息" style={{ marginBottom: '24px' }}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <Statistic
                title="聯絡記錄"
                value={businessCard._count?.contactHistory || 0}
                prefix={<TeamOutlined />}
              />
              <Statistic
                title="創建時間"
                value={new Date(businessCard.createdAt).toLocaleDateString()}
                prefix={<CalendarOutlined />}
              />
            </Space>
          </Card>

          {/* 操作按鈕 */}
          <Card title="操作">
            <Space direction="vertical" style={{ width: '100%' }}>
              <Button 
                type="primary" 
                icon={<EditOutlined />}
                onClick={() => navigate(`/business-cards/edit/${businessCard.id}`)}
                block
              >
                編輯卡片
              </Button>
              <Button 
                icon={<TeamOutlined />}
                onClick={() => setContactHistoryVisible(true)}
                block
              >
                聯絡歷史
              </Button>
              <Button 
                icon={<PhoneOutlined />}
                onClick={() => setContactHistoryVisible(true)}
                block
              >
                新增聯絡記錄
              </Button>
            </Space>
          </Card>

          {/* 關聯信息 */}
          {(businessCard.client || businessCard.intermediary) && (
            <Card title="關聯信息" style={{ marginTop: '24px' }}>
              <Space direction="vertical" style={{ width: '100%' }}>
                {businessCard.client && (
                  <div>
                    <Text strong>關聯客戶：</Text>
                    <br />
                    <Text>{businessCard.client.name}</Text>
                    <br />
                    <Text type="secondary">會員編號：{businessCard.client.memberNumber}</Text>
                  </div>
                )}
                {businessCard.intermediary && (
                  <div>
                    <Text strong>關聯中介：</Text>
                    <br />
                    <Text>{businessCard.intermediary.name}</Text>
                  </div>
                )}
              </Space>
            </Card>
          )}
        </Col>
      </Row>

      {/* 聯絡歷史模態框 */}
      <ContactHistoryModal
        visible={contactHistoryVisible}
        businessCardId={businessCard.id}
        businessCardName={businessCard.name}
        onCancel={() => setContactHistoryVisible(false)}
      />

      {/* 側欄導覽組件 */}
      <SidebarNavigation
        modules={navigationModules}
        categories={navigationCategories}
        defaultExpandedCategories={['system']}
      />
    </div>
  );
};

export default BusinessCardDetail; 