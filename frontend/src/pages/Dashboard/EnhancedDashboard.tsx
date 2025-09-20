import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, Space, Button, Typography, Avatar, Tag } from 'antd';
import {
  UserOutlined,
  FileTextOutlined,
  DollarCircleOutlined,
  CalendarOutlined,
  RiseOutlined,
  TeamOutlined,
  BellOutlined,
  BarChartOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title as ChartTitle,
  Tooltip,
  Legend,
  ArcElement,
  BarElement,
} from 'chart.js';
import { UnifiedPageLayout } from '../../components/layout/UnifiedPageLayout';
import { useEnhancedResponsive } from '../../components/common/EnhancedResponsive';
import { EnhancedLoading } from '../../components/common/EnhancedLoadingStates';
import { useErrorHandler } from '../../components/common/EnhancedErrorHandling';
import { SidebarNavigation } from '../../components/SidebarNavigation';
import { navigationModules, navigationCategories } from '../../components/SidebarNavigation/navigationConfig';
import { useAuth } from '../../contexts/AuthContext';
import { getDashboardData, DashboardData } from '../../services/dashboardService';
import { getPerformanceStats, PerformanceStats } from '../../services/performanceService';
import SoftwareRenewalReminder from '../../components/SoftwareRenewalReminder';
import NotificationReminder from '../../components/NotificationReminder';
import ClientGrowthChart from '../../components/ClientGrowthChart';
import styled from 'styled-components';
import { theme } from '../../styles/theme';

const { Title, Text } = Typography;

// 註冊 Chart.js 組件
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ChartTitle,
  Tooltip,
  Legend,
  ArcElement,
  BarElement
);

// 統計卡片樣式
const StatCard = styled(Card)<{ color?: string }>`
  border-radius: ${theme.borderRadius.large};
  border: none;
  box-shadow: ${theme.shadows.medium};
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 4px;
    height: 100%;
    background: ${props => props.color || theme.colors.primary};
  }
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: ${theme.shadows.large};
  }
  
  .ant-card-body {
    padding: ${theme.spacing.xl};
  }
  
  .stat-icon {
    width: 48px;
    height: 48px;
    border-radius: ${theme.borderRadius.medium};
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    color: white;
    background: ${props => props.color || theme.colors.primary};
    margin-bottom: ${theme.spacing.md};
  }
`;

// 圖表卡片
const ChartCard = styled(Card)`
  border-radius: ${theme.borderRadius.large};
  box-shadow: ${theme.shadows.medium};
  border: none;
  
  .ant-card-head {
    border-bottom: 2px solid ${theme.colors.background.light};
    
    .ant-card-head-title {
      color: ${theme.colors.text.primary};
      font-weight: 600;
    }
  }
  
  .ant-card-body {
    padding: ${theme.spacing.xl};
  }
`;

// 快速操作卡片
const QuickActionCard = styled(Card)`
  border-radius: ${theme.borderRadius.large};
  box-shadow: ${theme.shadows.small};
  border: 2px solid transparent;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: ${theme.colors.primary};
    transform: scale(1.02);
    box-shadow: ${theme.shadows.medium};
  }
  
  .ant-card-body {
    text-align: center;
    padding: ${theme.spacing.lg};
  }
  
  .action-icon {
    font-size: 24px;
    color: ${theme.colors.primary};
    margin-bottom: ${theme.spacing.sm};
  }
`;

// 歡迎區域
const WelcomeSection = styled.div<{ isMobile: boolean }>`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: ${theme.borderRadius.large};
  padding: ${props => props.isMobile ? theme.spacing.lg : theme.spacing.xl};
  color: white;
  margin-bottom: ${theme.spacing.xl};
  position: relative;
  overflow: hidden;
  
  &::after {
    content: '';
    position: absolute;
    top: -50%;
    right: -50%;
    width: 200%;
    height: 200%;
    background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
    pointer-events: none;
  }
  
  .welcome-content {
    position: relative;
    z-index: 1;
  }
  
  .welcome-title {
    color: white !important;
    margin-bottom: ${theme.spacing.sm} !important;
    font-size: ${props => props.isMobile ? '24px' : '32px'} !important;
  }
  
  .welcome-subtitle {
    opacity: 0.9;
    font-size: 16px;
  }
`;

export const EnhancedDashboard: React.FC = () => {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [performanceStats, setPerformanceStats] = useState<PerformanceStats | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isMobile, isTablet } = useEnhancedResponsive();
  const { error, handleError, clearError } = useErrorHandler();

  // 載入儀表板資料
  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        clearError();
        
        // 並行載入數據
        const [dashboard, performance] = await Promise.all([
          getDashboardData(),
          getPerformanceStats()
        ]);
        
        setDashboardData(dashboard);
        setPerformanceStats(performance);
      } catch (error: any) {
        handleError(error, { context: 'dashboard_load' });
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [handleError, clearError]);

  // 統計數據配置
  const statisticsConfig = [
    {
      title: '活躍案件',
      value: dashboardData?.stats.activeCases || 0,
      icon: <FileTextOutlined />,
      color: '#1890ff',
      suffix: '件'
    },
    {
      title: '客戶數量',
      value: dashboardData?.stats.totalClients || 0,
      icon: <UserOutlined />,
      color: '#52c41a',
      suffix: '人'
    },
    {
      title: '本月收入',
      value: dashboardData?.financialSummary.totalRevenue || 0,
      icon: <DollarCircleOutlined />,
      color: '#faad14',
      prefix: '￥',
      formatter: (value: any) => `￥${Number(value).toLocaleString()}`
    },
    {
      title: '待辦任務',
      value: dashboardData?.stats.pendingTasks || 0,
      icon: <CalendarOutlined />,
      color: '#f5222d',
      suffix: '項'
    }
  ];

  // 快速操作配置
  const quickActions = [
    {
      title: '新建案件',
      icon: <FileTextOutlined />,
      onClick: () => navigate('/case-management')
    },
    {
      title: '客戶管理',
      icon: <TeamOutlined />,
      onClick: () => navigate('/client-management')
    },
    {
      title: '財務管理',
      icon: <DollarCircleOutlined />,
      onClick: () => navigate('/financial-management')
    },
    {
      title: '通知中心',
      icon: <BellOutlined />,
      onClick: () => navigate('/notification-management')
    }
  ];

  // 圖表數據
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      }
    }
  };

  const caseData = {
    labels: ['一月', '二月', '三月', '四月', '五月', '六月'],
    datasets: [
      {
        label: '新增案件',
        data: [12, 19, 15, 25, 22, 30], // TODO: 從正確的 API 數據源獲取案件增長數據
        borderColor: '#1890ff',
        backgroundColor: 'rgba(24, 144, 255, 0.1)',
        fill: true
      }
    ]
  };

  const revenueData = {
    labels: ['民事案件', '刑事案件', '商事案件', '行政案件'],
    datasets: [
      {
        data: [30, 25, 35, 10], // TODO: 從正確的 API 數據源獲取收入分布數據
        backgroundColor: ['#1890ff', '#52c41a', '#faad14', '#f5222d'],
        borderWidth: 0
      }
    ]
  };

  return (
    <>
      <SidebarNavigation 
        modules={navigationModules}
        categories={navigationCategories}
      />
      <UnifiedPageLayout
        title="儀表板"
        subtitle={`歡迎回來，${user?.name || '用戶'}！今天是 ${new Date().toLocaleDateString('zh-TW')}`}
        breadcrumbItems={[]}
        loading={loading}
        error={error}
        onRetry={() => window.location.reload()}
        fullWidth
      >
        {/* 歡迎區域 */}
        <WelcomeSection isMobile={isMobile}>
          <div className="welcome-content">
            <Space align="start" size="large">
              <Avatar 
                size={isMobile ? 48 : 64} 
                icon={<UserOutlined />} 
                style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
              />
              <div>
                <Title className="welcome-title" level={2}>
                  歡迎回來，{user?.name || '用戶'}！
                </Title>
                <Text className="welcome-subtitle">
                  今天是 {new Date().toLocaleDateString('zh-TW', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric',
                    weekday: 'long'
                  })}
                </Text>
              </div>
            </Space>
          </div>
        </WelcomeSection>

        {/* 統計卡片 */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          {statisticsConfig.map((stat, index) => (
            <Col xs={12} sm={6} lg={6} key={index}>
              <StatCard color={stat.color}>
                <div className="stat-icon">{stat.icon}</div>
                <Statistic
                  title={stat.title}
                  value={stat.value}
                  suffix={stat.suffix}
                  prefix={stat.prefix}
                  formatter={stat.formatter}
                  valueStyle={{ 
                    color: theme.colors.text.primary,
                    fontSize: isMobile ? '20px' : '24px',
                    fontWeight: 600 
                  }}
                />
              </StatCard>
            </Col>
          ))}
        </Row>

        {/* 圖表區域 */}
        <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
          <Col xs={24} lg={12}>
            <ChartCard title="案件增長趨勢">
              <div style={{ height: '300px', position: 'relative' }}>
                {loading ? (
                  <EnhancedLoading 
                    type="skeleton" 
                    skeletonType="card" 
                    skeletonProps={{ rows: 3 }} 
                  />
                ) : (
                  <Line data={caseData} options={chartOptions} />
                )}
              </div>
            </ChartCard>
          </Col>
          
          <Col xs={24} lg={12}>
            <ChartCard title="收入分佈">
              <div style={{ height: '300px', position: 'relative' }}>
                {loading ? (
                  <EnhancedLoading 
                    type="skeleton" 
                    skeletonType="card" 
                    skeletonProps={{ rows: 3 }} 
                  />
                ) : (
                  <Doughnut data={revenueData} options={chartOptions} />
                )}
              </div>
            </ChartCard>
          </Col>
        </Row>

        {/* 快速操作 */}
        <Card 
          title="快速操作" 
          style={{ marginBottom: 24 }}
          bodyStyle={{ padding: theme.spacing.lg }}
        >
          <Row gutter={[16, 16]}>
            {quickActions.map((action, index) => (
              <Col xs={12} sm={6} lg={6} key={index}>
                <QuickActionCard onClick={action.onClick} hoverable>
                  <div className="action-icon">{action.icon}</div>
                  <Text strong>{action.title}</Text>
                </QuickActionCard>
              </Col>
            ))}
          </Row>
        </Card>

        {/* 系統通知與提醒 */}
        <Row gutter={[24, 24]}>
          <Col xs={24} lg={12}>
            <Card title="系統通知">
              <NotificationReminder />
            </Card>
          </Col>
          
          <Col xs={24} lg={12}>
            <Card title="軟件續費提醒">
              <SoftwareRenewalReminder />
            </Card>
          </Col>
        </Row>

        {/* 客戶增長圖表 */}
        <Card 
          title="客戶增長分析" 
          style={{ marginTop: 24 }}
          extra={<Tag color="blue">實時更新</Tag>}
        >
          <ClientGrowthChart />
        </Card>

        {/* 性能統計 */}
        {performanceStats && (
          <Card 
            title="系統性能統計" 
            style={{ marginTop: 24 }}
            extra={
              <Button 
                type="primary" 
                icon={<BarChartOutlined />} 
                onClick={() => navigate('/system-performance')}
                size="small"
              >
                詳細報告
              </Button>
            }
          >
            <Row gutter={[16, 16]}>
              <Col xs={12} sm={6}>
                <Statistic 
                  title="平均響應時間" 
                  value={250} 
                  suffix="ms" 
                />
              </Col>
              <Col xs={12} sm={6}>
                <Statistic 
                  title="請求總數" 
                  value={12547} 
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                />
              </Col>
              <Col xs={12} sm={6}>
                <Statistic 
                  title="錯誤率" 
                  value={2.3} 
                  suffix="%" 
                  valueStyle={{ color: 2.3 > 5 ? '#f5222d' : '#52c41a' }}
                />
              </Col>
              <Col xs={12} sm={6}>
                <Statistic 
                  title="系統運行時間" 
                  value={99.8} 
                  suffix="小時" 
                />
              </Col>
            </Row>
          </Card>
        )}
      </UnifiedPageLayout>
    </>
  );
};

export default EnhancedDashboard;
