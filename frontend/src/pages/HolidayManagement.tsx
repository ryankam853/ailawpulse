import React from 'react';
import { Card, Typography, Space, Button } from 'antd';
import { CalendarOutlined, PlusOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';

const { Title, Text } = Typography;

const HolidayManagement: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div style={{ padding: '24px' }}>
      <Card title="假期管理" extra={
        <Space>
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={() => navigate('/macau-holidays')}
          >
            澳門假期管理
          </Button>
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={() => navigate('/judicial-vacations')}
          >
            司法假期管理
          </Button>
        </Space>
      }>
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <CalendarOutlined style={{ fontSize: '64px', color: '#1890ff', marginBottom: '16px' }} />
          <Title level={3}>假期管理系統</Title>
          <Text type="secondary">
            管理澳門假期和司法假期，確保工作安排準確
          </Text>
        </div>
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

export default HolidayManagement; 