import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Row,
  Col,
  Descriptions,
  Tag,
  Button,
  Space,
  message,
  Spin,
  Typography,
  Divider,
  Timeline,
  Statistic
} from 'antd';
import {
  ArrowLeftOutlined,
  EditOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  DollarOutlined,
  CalendarOutlined,
  UserOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import api from '../api';
import { useAuth } from '../contexts/AuthContext';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';
import { SoftwareRenewal } from '../types';

const { Title, Text, Paragraph } = Typography;

const SoftwareRenewalDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [renewal, setRenewal] = useState<SoftwareRenewal | null>(null);
  const [loading, setLoading] = useState(true);
  const [relatedRenewals, setRelatedRenewals] = useState<SoftwareRenewal[]>([]);

  useEffect(() => {
    if (id) {
      fetchRenewalDetail();
      fetchRelatedRenewals();
    }
  }, [id]);

  const fetchRenewalDetail = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/software-renewals/${id}`);
      setRenewal(response.data);
    } catch (error) {
      message.error('獲取續費記錄詳情失敗');
      console.error('獲取續費記錄詳情失敗:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRelatedRenewals = async () => {
    try {
      const response = await api.get(`/software-renewals?equipmentId=${id}&limit=10`);
      setRelatedRenewals(response.data.renewals || []);
    } catch (error) {
      console.error('獲取相關續費記錄失敗:', error);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/software-renewals/${id}`);
      message.success('刪除成功');
      navigate('/software-renewals');
    } catch (error) {
      message.error('刪除失敗');
      console.error('刪除失敗:', error);
    }
  };

  const getStatusConfig = (status: string) => {
    const statusConfig = {
      PENDING: { color: 'orange', text: '待續費', icon: <ClockCircleOutlined /> },
      COMPLETED: { color: 'green', text: '已完成', icon: <CheckCircleOutlined /> },
      CANCELLED: { color: 'red', text: '已取消', icon: <CloseCircleOutlined /> }
    };
    return statusConfig[status as keyof typeof statusConfig];
  };

  const calculateNextRenewalDate = () => {
    if (!renewal) return null;
    const renewalDate = dayjs(renewal.renewalDate);
    return renewalDate.add(renewal.duration, 'month');
  };

  if (loading) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!renewal) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <Title level={3}>續費記錄不存在</Title>
        <Button type="primary" onClick={() => navigate('/software-renewals')}>
          返回列表
        </Button>
      </div>
    );
  }

  const statusConfig = getStatusConfig(renewal.status);
  const nextRenewalDate = calculateNextRenewalDate();

  return (
    <div style={{ padding: '24px' }}>
      <SidebarNavigation
        modules={navigationModules}
        categories={navigationCategories}
        onModuleClick={(module) => {
          console.log('模塊點擊:', module.name);
        }}
        onCategoryToggle={(categoryId) => {
          console.log('分類切換:', categoryId);
        }}
      />
      
      {/* 頁面標題和操作按鈕 */}
      <div style={{ marginBottom: 24 }}>
        <Space style={{ marginBottom: 16 }}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/software-renewals')}
          >
            返回列表
          </Button>
          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={() => navigate(`/software-renewals/edit/${id}`)}
          >
            編輯
          </Button>
          <Button
            danger
            icon={<DeleteOutlined />}
            onClick={handleDelete}
          >
            刪除
          </Button>
        </Space>
        
        <Title level={2}>續費記錄詳情</Title>
        <Text type="secondary">
          軟件: {renewal.equipmentPurchase.name} | 
          續費日期: {dayjs(renewal.renewalDate).format('YYYY-MM-DD')} | 
          狀態: <Tag color={statusConfig.color} icon={statusConfig.icon}>{statusConfig.text}</Tag>
        </Text>
      </div>

      <Row gutter={[24, 24]}>
        {/* 基本信息 */}
        <Col span={16}>
          <Card title="基本信息" style={{ marginBottom: 24 }}>
            <Descriptions column={2} bordered>
              <Descriptions.Item label="軟件名稱" span={2}>
                <Text strong>{renewal.equipmentPurchase.name}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="續費日期">
                {dayjs(renewal.renewalDate).format('YYYY-MM-DD')}
              </Descriptions.Item>
              <Descriptions.Item label="續費期間">
                {renewal.duration} 個月
              </Descriptions.Item>
              <Descriptions.Item label="續費金額">
                <Text strong style={{ color: '#1890ff' }}>
                  MOP {renewal.amount.toLocaleString()}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label="下次到期日期">
                {nextRenewalDate ? (
                  <Text style={{ color: nextRenewalDate.isBefore(dayjs()) ? '#ff4d4f' : '#52c41a' }}>
                    {nextRenewalDate.format('YYYY-MM-DD')}
                    {nextRenewalDate.isBefore(dayjs()) && ' (已逾期)'}
                  </Text>
                ) : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="狀態">
                <Tag color={statusConfig.color} icon={statusConfig.icon}>
                  {statusConfig.text}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="付款日期">
                {renewal.paymentDate ? dayjs(renewal.paymentDate).format('YYYY-MM-DD') : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="付款方式">
                {renewal.paymentMethod || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="收據編號">
                {renewal.receiptNumber || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="備註" span={2}>
                {renewal.notes || '-'}
              </Descriptions.Item>
            </Descriptions>
          </Card>

          {/* 供應商信息 */}
          {renewal.equipmentPurchase.vendor && (
            <Card title="供應商信息" style={{ marginBottom: 24 }}>
              <Descriptions column={2} bordered>
                <Descriptions.Item label="供應商名稱">
                  <Text strong>{renewal.equipmentPurchase.vendor.name}</Text>
                </Descriptions.Item>
                <Descriptions.Item label="聯絡人">
                  {renewal.equipmentPurchase.vendor.contactPerson || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="電話">
                  {renewal.equipmentPurchase.vendor.phone || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="電郵">
                  {renewal.equipmentPurchase.vendor.email || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="地址" span={2}>
                  {renewal.equipmentPurchase.vendor.address || '-'}
                </Descriptions.Item>
              </Descriptions>
            </Card>
          )}

          {/* 相關續費記錄 */}
          {relatedRenewals.length > 0 && (
            <Card title="相關續費記錄" style={{ marginBottom: 24 }}>
              <Timeline>
                {relatedRenewals.map((item) => (
                  <Timeline.Item
                    key={item.id}
                    color={item.status === 'COMPLETED' ? 'green' : item.status === 'PENDING' ? 'orange' : 'red'}
                    dot={item.status === 'COMPLETED' ? <CheckCircleOutlined /> : 
                         item.status === 'PENDING' ? <ClockCircleOutlined /> : <CloseCircleOutlined />}
                  >
                    <div style={{ marginBottom: 8 }}>
                      <Text strong>{dayjs(item.renewalDate).format('YYYY-MM-DD')}</Text>
                      <Tag color={getStatusConfig(item.status).color} style={{ marginLeft: 8 }}>
                        {getStatusConfig(item.status).text}
                      </Tag>
                    </div>
                    <div>
                      <Text>金額: MOP {item.amount.toLocaleString()}</Text>
                      <Text style={{ marginLeft: 16 }}>期間: {item.duration} 個月</Text>
                    </div>
                    {item.notes && (
                      <div style={{ marginTop: 4 }}>
                        <Text type="secondary">備註: {item.notes}</Text>
                      </div>
                    )}
                  </Timeline.Item>
                ))}
              </Timeline>
            </Card>
          )}
        </Col>

        {/* 側邊欄統計和操作 */}
        <Col span={8}>
          {/* 統計信息 */}
          <Card title="統計信息" style={{ marginBottom: 24 }}>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Statistic
                  title="續費金額"
                  value={renewal.amount}
                  precision={2}
                  suffix="MOP"
                  valueStyle={{ color: '#1890ff' }}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="續費期間"
                  value={renewal.duration}
                  suffix="個月"
                  valueStyle={{ color: '#52c41a' }}
                />
              </Col>
            </Row>
            
            <Divider />
            
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Statistic
                  title="創建時間"
                  value={dayjs(renewal.createdAt).format('MM-DD')}
                  suffix={dayjs(renewal.createdAt).format('YYYY')}
                  valueStyle={{ color: '#666' }}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="更新時間"
                  value={dayjs(renewal.updatedAt).format('MM-DD')}
                  suffix={dayjs(renewal.updatedAt).format('YYYY')}
                  valueStyle={{ color: '#666' }}
                />
              </Col>
            </Row>
          </Card>

          {/* 操作記錄 */}
          <Card title="操作記錄">
            <Timeline>
              <Timeline.Item dot={<UserOutlined />}>
                <div>
                  <Text strong>創建續費記錄</Text>
                  <div style={{ fontSize: '12px', color: '#666' }}>
                    {renewal.createdBy?.name || '未知用戶'} - {dayjs(renewal.createdAt).format('YYYY-MM-DD HH:mm')}
                  </div>
                </div>
              </Timeline.Item>
              
              {renewal.updatedBy && renewal.updatedAt !== renewal.createdAt && (
                <Timeline.Item dot={<EditOutlined />}>
                  <div>
                    <Text strong>更新續費記錄</Text>
                    <div style={{ fontSize: '12px', color: '#666' }}>
                      {renewal.updatedBy.name} - {dayjs(renewal.updatedAt).format('YYYY-MM-DD HH:mm')}
                    </div>
                  </div>
                </Timeline.Item>
              )}
            </Timeline>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default SoftwareRenewalDetail;
