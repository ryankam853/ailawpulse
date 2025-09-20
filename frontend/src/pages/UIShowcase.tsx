import React, { useState } from 'react';
import { Card, Button, Input, Space, Typography, Divider, Row, Col, Switch, Slider } from 'antd';
import { 
  SearchOutlined, 
  DownloadOutlined, 
  EditOutlined, 
  DeleteOutlined,
  UserOutlined,
  ExperimentOutlined
} from '@ant-design/icons';
import {
  UI,
  EnhancedLoading,
  ErrorDisplay,
  useErrorHandler,
  useSmartLoading,
  ErrorType,
  StatusBadge,
  Container,
  Grid,
  ActionBar
} from '../components/ui';

const { Title, Text, Paragraph } = Typography;
const { useHook } = UI.Responsive;

// 模擬數據
const mockTableData = [
  {
    key: '1',
    name: '張小明',
    email: 'zhang@example.com',
    role: '律師',
    status: 'active',
    joinDate: '2024-01-15'
  },
  {
    key: '2', 
    name: '李美麗',
    email: 'li@example.com',
    role: '助理',
    status: 'inactive',
    joinDate: '2024-02-20'
  },
  {
    key: '3',
    name: '王大偉',
    email: 'wang@example.com', 
    role: '秘書',
    status: 'active',
    joinDate: '2024-03-10'
  }
];

const mockTableColumns = [
  {
    title: '姓名',
    dataIndex: 'name',
    key: 'name'
  },
  {
    title: '電子郵件',
    dataIndex: 'email', 
    key: 'email'
  },
  {
    title: '角色',
    dataIndex: 'role',
    key: 'role'
  },
  {
    title: '狀態',
    dataIndex: 'status',
    key: 'status',
    render: (status: string) => (
      <StatusBadge status={status === 'active' ? 'success' : 'warning'}>
        {status === 'active' ? '啟用' : '停用'}
      </StatusBadge>
    )
  },
  {
    title: '加入日期',
    dataIndex: 'joinDate',
    key: 'joinDate'
  }
];

const UIShowcase: React.FC = () => {
  const responsive = useHook();
  const [loadingType, setLoadingType] = useState<'spinner' | 'dots' | 'wave' | 'skeleton'>('spinner');
  const [loadingActive, setLoadingActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorType, setErrorType] = useState<ErrorType>(ErrorType.NETWORK);
  const [showError, setShowError] = useState(false);
  
  const errorHandler = useErrorHandler();
  const smartLoading = useSmartLoading();

  // 模擬加載
  const handleStartLoading = () => {
    setLoadingActive(true);
    smartLoading.setLoading(true);
    smartLoading.setProgress(0);
    
    const interval = setInterval(() => {
      const newProgress = smartLoading.progress + 10;
      if (newProgress >= 100) {
        clearInterval(interval);
        setLoadingActive(false);
        smartLoading.setLoading(false);
        smartLoading.setProgress(100);
      } else {
        smartLoading.setProgress(newProgress);
      }
    }, 200);
  };

  // 模擬錯誤
  const handleTriggerError = () => {
    const error = {
      type: errorType,
      message: '這是一個模擬錯誤',
      timestamp: new Date(),
      context: {
        component: 'UIShowcase',
        action: 'triggerError'
      }
    };
    errorHandler.handleError(error);
    setShowError(true);
  };

  // 暫時註釋，因為響應式表格組件尚未完成
  // const tableActions = [...];

  return (
    <Container maxWidth="2xl" padding={6}>
      <ActionBar
        title="UI組件展示"
        subtitle="前端用戶體驗優化後的組件系統演示"
        divided
        actions={
          <Space>
            <Button icon={<ExperimentOutlined />}>
              測試模式
            </Button>
          </Space>
        }
      />

      {/* 響應式信息展示 */}
      <Card title="響應式系統狀態" style={{ marginBottom: 24 }}>
        <Grid columns={responsive.isMobile ? 1 : 3}>
          <div>
            <Text strong>屏幕類型: </Text>
            <Text>
              {responsive.isMobile ? '手機' : 
               responsive.isTablet ? '平板' : 
               responsive.isDesktop ? '桌面' : '大屏幕'}
            </Text>
          </div>
          <div>
            <Text strong>屏幕大小: </Text>
            <Text>{responsive.screenSize}</Text>
          </div>
          <div>
            <Text strong>方向: </Text>
            <Text>{responsive.orientation === 'portrait' ? '豎屏' : '橫屏'}</Text>
          </div>
        </Grid>
      </Card>

      {/* 狀態徽章展示 */}
      <Card title="狀態徽章組件" style={{ marginBottom: 24 }}>
        <Space wrap>
          <StatusBadge status="success">成功狀態</StatusBadge>
          <StatusBadge status="warning">警告狀態</StatusBadge>
          <StatusBadge status="error">錯誤狀態</StatusBadge>
          <StatusBadge status="info">信息狀態</StatusBadge>
          <StatusBadge status="default">默認狀態</StatusBadge>
        </Space>
        
        <Divider />
        
        <Space wrap>
          <StatusBadge status="success" variant="solid">實心成功</StatusBadge>
          <StatusBadge status="warning" variant="outline">邊框警告</StatusBadge>
          <StatusBadge status="error" variant="subtle">淡色錯誤</StatusBadge>
        </Space>
      </Card>

      {/* 加載狀態展示 */}
      <Card title="加載狀態組件" style={{ marginBottom: 24 }}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <Row gutter={16} align="middle">
            <Col span={responsive.isMobile ? 24 : 8}>
              <Space>
                <Text>加載類型:</Text>
                <Button.Group>
                  <Button 
                    type={loadingType === 'spinner' ? 'primary' : 'default'}
                    onClick={() => setLoadingType('spinner')}
                  >
                    旋轉
                  </Button>
                  <Button 
                    type={loadingType === 'dots' ? 'primary' : 'default'}
                    onClick={() => setLoadingType('dots')}
                  >
                    點狀
                  </Button>
                  <Button 
                    type={loadingType === 'wave' ? 'primary' : 'default'}
                    onClick={() => setLoadingType('wave')}
                  >
                    波浪
                  </Button>
                  <Button 
                    type={loadingType === 'skeleton' ? 'primary' : 'default'}
                    onClick={() => setLoadingType('skeleton')}
                  >
                    骨架屏
                  </Button>
                </Button.Group>
              </Space>
            </Col>
            <Col span={responsive.isMobile ? 24 : 8}>
              <Space>
                <Text>進度:</Text>
                <Slider 
                  style={{ width: 120 }}
                  value={progress}
                  onChange={setProgress}
                  disabled={loadingActive}
                />
                <Text>{progress}%</Text>
              </Space>
            </Col>
            <Col span={responsive.isMobile ? 24 : 8}>
              <Button 
                type="primary"
                onClick={handleStartLoading}
                loading={loadingActive}
              >
                {loadingActive ? '加載中...' : '開始加載'}
              </Button>
            </Col>
          </Row>
          
          <div style={{ height: 200, border: '1px dashed #d9d9d9', position: 'relative' }}>
            {(loadingActive || loadingType === 'skeleton') && (
              <EnhancedLoading
                type={loadingType}
                text={loadingType !== 'skeleton' ? '正在加載數據...' : undefined}
                progress={progress}
                skeletonType="card"
                overlay
              />
            )}
            {!loadingActive && loadingType !== 'skeleton' && (
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                height: '100%',
                color: '#999'
              }}>
                內容區域 - 點擊"開始加載"查看效果
              </div>
            )}
          </div>
        </Space>
      </Card>

      {/* 錯誤處理展示 */}
      <Card title="錯誤處理組件" style={{ marginBottom: 24 }}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <Row gutter={16} align="middle">
            <Col span={responsive.isMobile ? 24 : 12}>
              <Space>
                <Text>錯誤類型:</Text>
                <Button.Group>
                  <Button 
                    type={errorType === ErrorType.NETWORK ? 'primary' : 'default'}
                    onClick={() => setErrorType(ErrorType.NETWORK)}
                    size="small"
                  >
                    網絡
                  </Button>
                  <Button 
                    type={errorType === ErrorType.SERVER ? 'primary' : 'default'}
                    onClick={() => setErrorType(ErrorType.SERVER)}
                    size="small"
                  >
                    服務器
                  </Button>
                  <Button 
                    type={errorType === ErrorType.AUTHENTICATION ? 'primary' : 'default'}
                    onClick={() => setErrorType(ErrorType.AUTHENTICATION)}
                    size="small"
                  >
                    認證
                  </Button>
                </Button.Group>
              </Space>
            </Col>
            <Col span={responsive.isMobile ? 24 : 12}>
              <Space>
                <Button onClick={handleTriggerError}>
                  觸發錯誤
                </Button>
                <Button onClick={() => {
                  errorHandler.clearError();
                  setShowError(false);
                }}>
                  清除錯誤
                </Button>
              </Space>
            </Col>
          </Row>
          
          {errorHandler.error && showError && (
            <ErrorDisplay
              error={errorHandler.error}
              onRetry={() => errorHandler.retry()}
              onDismiss={() => {
                errorHandler.clearError();
                setShowError(false);
              }}
              retrying={errorHandler.retrying}
              retryCount={errorHandler.retryCount}
              showDetails
              inline
            />
          )}
        </Space>
      </Card>

      {/* 響應式表格展示 - 暫時註釋 */}
      {/*
      <Card title="響應式表格組件" style={{ marginBottom: 24 }}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <div>表格操作區域</div>
          <Text type="secondary">響應式表格組件開發中...</Text>
        </Space>
      </Card>
      */}

      {/* 布局組件展示 */}
      <Card title="布局組件演示" style={{ marginBottom: 24 }}>
        <Title level={5}>響應式網格布局</Title>
        <Grid columns={responsive.isMobile ? 1 : 3} gap={4}>
          <Card size="small" style={{ background: '#f0f2ff' }}>
            <Text>網格項目 1</Text>
          </Card>
          <Card size="small" style={{ background: '#f6ffed' }}>
            <Text>網格項目 2</Text>
          </Card>
          <Card size="small" style={{ background: '#fff2e8' }}>
            <Text>網格項目 3</Text>
          </Card>
        </Grid>
        
        <Divider />
        
        <Title level={5}>操作欄組件</Title>
        <ActionBar
          title="示例標題"
          subtitle="這是一個響應式的操作欄組件"
          actions={
            <Space>
              <Button type="primary">主要操作</Button>
              <Button>次要操作</Button>
            </Space>
          }
        />
      </Card>

      {/* 設計令牌展示 */}
      <Card title="設計系統令牌">
        <Title level={5}>間距系統</Title>
        <div style={{ display: 'flex', gap: '8px', marginBottom: 16, flexWrap: 'wrap' }}>
          {Object.entries(UI.Design.tokens.spacing).slice(0, 8).map(([key, value]) => (
            <div key={key} style={{ textAlign: 'center' }}>
              <div 
                style={{ 
                  width: String(value), 
                  height: '20px', 
                  background: '#1890ff', 
                  marginBottom: '4px' 
                }} 
              />
              <Text style={{ fontSize: '12px' }}>{key}</Text>
            </div>
          ))}
        </div>
        
        <Title level={5}>顏色系統</Title>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {Object.entries(UI.Design.tokens.colors.primary).slice(0, 6).map(([key, value]) => (
            <div key={key} style={{ textAlign: 'center' }}>
              <div 
                style={{ 
                  width: '40px', 
                  height: '40px', 
                  background: String(value), 
                  borderRadius: '4px',
                  marginBottom: '4px' 
                }} 
              />
              <Text style={{ fontSize: '10px' }}>{key}</Text>
            </div>
          ))}
        </div>
      </Card>
    </Container>
  );
};

export default UIShowcase;
