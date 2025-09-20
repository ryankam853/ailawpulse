import React, { useState, useEffect } from 'react';
import { Card, List, Tag, Button, Space, Typography, Badge, Tooltip, message } from 'antd';
import {
  ExclamationCircleOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  BellOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import api from '../api';
import { UpcomingRenewal } from '../types';

const { Text, Title } = Typography;

interface SoftwareRenewalReminderProps {
  maxItems?: number;
  showTitle?: boolean;
  compact?: boolean;
}

const SoftwareRenewalReminder: React.FC<SoftwareRenewalReminderProps> = ({
  maxItems = 5,
  showTitle = true,
  compact = false
}) => {
  const [upcomingRenewals, setUpcomingRenewals] = useState<UpcomingRenewal[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUpcomingRenewals();
  }, []);

  const fetchUpcomingRenewals = async () => {
    try {
      setLoading(true);
      const response = await api.get('/software-renewals/upcoming');
      setUpcomingRenewals(response.data.slice(0, maxItems));
    } catch (error) {
      console.error('獲取即將到期的續費失敗:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <ClockCircleOutlined style={{ color: '#faad14' }} />;
      case 'COMPLETED':
        return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
      case 'CANCELLED':
        return <CloseCircleOutlined style={{ color: '#ff4d4f' }} />;
      default:
        return <ClockCircleOutlined />;
    }
  };

  const getPriorityColor = (item: UpcomingRenewal) => {
    if (item.isOverdue) return '#ff4d4f';
    if (item.isDueSoon) return '#faad14';
    return '#52c41a';
  };

  const getPriorityText = (item: UpcomingRenewal) => {
    if (item.isOverdue) return '已逾期';
    if (item.isDueSoon) return '即將到期';
    return `${item.daysUntilRenewal}天後到期`;
  };

  const handleRenewalClick = (item: UpcomingRenewal) => {
    // 可以導航到續費管理頁面或顯示詳情
    message.info(`點擊了 ${item.equipmentPurchase.name} 的續費提醒`);
  };

  if (upcomingRenewals.length === 0) {
    return null;
  }

  return (
    <Card
      title={
        showTitle ? (
          <Space>
            <BellOutlined style={{ color: '#faad14' }} />
            續費提醒
            <Badge count={upcomingRenewals.length} style={{ backgroundColor: '#faad14' }} />
          </Space>
        ) : undefined
      }
      size={compact ? 'small' : 'default'}
      loading={loading}
    >
      <List
        size={compact ? 'small' : 'default'}
        dataSource={upcomingRenewals}
        renderItem={(item) => (
          <List.Item
            actions={[
              <Button
                key="handle"
                type="link"
                size="small"
                onClick={() => handleRenewalClick(item)}
              >
                處理
              </Button>
            ]}
          >
            <List.Item.Meta
              avatar={
                <Badge
                  count={getPriorityText(item)}
                  style={{ backgroundColor: getPriorityColor(item) }}
                  size="small"
                />
              }
              title={
                <Space>
                  {getStatusIcon(item.status)}
                  <Text strong>{item.equipmentPurchase.name}</Text>
                  <Tag color={getPriorityColor(item)} style={{ fontSize: '12px' }}>
                    MOP {item.amount.toLocaleString()}
                  </Tag>
                </Space>
              }
              description={
                <div>
                  <div>
                    <Text type="secondary">
                      供應商: {item.equipmentPurchase.vendor?.name || '未知'}
                    </Text>
                  </div>
                  <div>
                    <Text type="secondary">
                      續費期間: {item.duration} 個月
                    </Text>
                  </div>
                  {compact ? null : (
                    <div>
                      <Text type="secondary">
                        到期日期: {dayjs(item.renewalDate).format('YYYY-MM-DD')}
                      </Text>
                    </div>
                  )}
                </div>
              }
            />
          </List.Item>
        )}
      />
      
      {upcomingRenewals.length >= maxItems && (
        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <Button type="link" size="small">
            查看更多續費提醒
          </Button>
        </div>
      )}
    </Card>
  );
};

export default SoftwareRenewalReminder;
