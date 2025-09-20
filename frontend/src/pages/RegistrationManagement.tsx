import React from 'react';
import { Card, Typography, Space, Button, Row, Col } from 'antd';
import { 
  FileTextOutlined, 
  PlusOutlined, 
  UserOutlined, 
  BankOutlined,
  CalendarOutlined,
  TeamOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';

const { Title, Text } = Typography;

const RegistrationManagement: React.FC = () => {
  const navigate = useNavigate();

  const registrationModules = [
    {
      title: '法律諮詢登記',
      description: '管理法律諮詢的登記和追蹤',
      icon: <UserOutlined style={{ fontSize: '32px', color: '#1890ff' }} />,
      path: '/legal-consultation-registration',
      color: '#1890ff'
    },
    {
      title: '函件登記',
      description: '管理函件的登記和處理流程',
      icon: <FileTextOutlined style={{ fontSize: '32px', color: '#52c41a' }} />,
      path: '/letter-registration',
      color: '#52c41a'
    }
  ];

  return (
    <div style={{ padding: '24px' }}>
      <Card title="註冊模塊管理" style={{ marginBottom: '24px' }}>
        <Title level={3}>註冊模塊</Title>
        <Text type="secondary">
          管理各種註冊和登記功能，確保流程規範化
        </Text>
      </Card>

      <Row gutter={[24, 24]}>
        {registrationModules.map((module, index) => (
          <Col xs={24} sm={12} lg={8} key={index}>
            <Card
              hoverable
              style={{ 
                textAlign: 'center',
                borderColor: module.color,
                borderWidth: '2px'
              }}
              onClick={() => navigate(module.path)}
            >
              <div style={{ marginBottom: '16px' }}>
                {module.icon}
              </div>
              <Title level={4} style={{ color: module.color }}>
                {module.title}
              </Title>
              <Text type="secondary">
                {module.description}
              </Text>
            </Card>
          </Col>
        ))}
      </Row>

      {/* 側欄導覽組件 */}
      <SidebarNavigation
        modules={navigationModules}
        categories={navigationCategories}
        defaultExpandedCategories={['registration']}
      />
    </div>
  );
};

export default RegistrationManagement; 