import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Select,
  DatePicker,
  Input,
  Modal,
  Descriptions,
  Tag,
  Row,
  Col,
  Statistic,
  Tabs,
  message,
  Popconfirm,
  Tooltip,
  Badge
} from 'antd';
import {
  SearchOutlined,
  DownloadOutlined,
  DeleteOutlined,
  EyeOutlined,
  ReloadOutlined,
  FileTextOutlined,
  UserOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  StopOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import api from '../services/api';
import {
  UserActivityLog,
  LogAction,
  LogModule,
  LogStatus,
  ActivityLogListResponse,
  ActivityLogStats,
  ActivityLogFilters
} from '../types';
import { useAuth } from '../contexts/AuthContext';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';

const { RangePicker } = DatePicker;
const { TabPane } = Tabs;

// 操作類型標籤配置
const actionTagConfig = {
  [LogAction.LOGIN]: { color: 'green', icon: <UserOutlined /> },
  [LogAction.LOGOUT]: { color: 'orange', icon: <UserOutlined /> },
  [LogAction.CREATE]: { color: 'blue', icon: <FileTextOutlined /> },
  [LogAction.UPDATE]: { color: 'purple', icon: <FileTextOutlined /> },
  [LogAction.DELETE]: { color: 'red', icon: <FileTextOutlined /> },
  [LogAction.UPLOAD]: { color: 'cyan', icon: <FileTextOutlined /> },
  [LogAction.DOWNLOAD]: { color: 'geekblue', icon: <FileTextOutlined /> },
  [LogAction.APPROVE]: { color: 'green', icon: <CheckCircleOutlined /> },
  [LogAction.REJECT]: { color: 'red', icon: <CloseCircleOutlined /> },
  [LogAction.PAYMENT]: { color: 'gold', icon: <FileTextOutlined /> },
  [LogAction.EXPORT]: { color: 'lime', icon: <DownloadOutlined /> },
  [LogAction.IMPORT]: { color: 'volcano', icon: <FileTextOutlined /> },
  [LogAction.RESET_PASSWORD]: { color: 'magenta', icon: <UserOutlined /> },
  [LogAction.CHANGE_ROLE]: { color: 'purple', icon: <UserOutlined /> },
  [LogAction.SYSTEM_CONFIG]: { color: 'blue', icon: <FileTextOutlined /> }
};

// 模塊標籤配置
const moduleTagConfig = {
  [LogModule.AUTH]: { color: 'green' },
  [LogModule.USER]: { color: 'blue' },
  [LogModule.CLIENT]: { color: 'cyan' },
  [LogModule.CASE]: { color: 'purple' },
  [LogModule.TASK]: { color: 'orange' },
  [LogModule.DOCUMENT]: { color: 'geekblue' },
  [LogModule.MEETING]: { color: 'lime' },
  [LogModule.FINANCIAL]: { color: 'gold' },
  [LogModule.RESERVE]: { color: 'volcano' },
  [LogModule.SCHEDULE]: { color: 'magenta' },
  [LogModule.SYSTEM_CONFIG]: { color: 'red' },
  [LogModule.MONTHLY_FUND]: { color: 'green' },
  [LogModule.HOLIDAY]: { color: 'blue' },
  [LogModule.ANNOUNCEMENT]: { color: 'cyan' },
  [LogModule.NOTIFICATION]: { color: 'purple' },
  [LogModule.INTERMEDIARY]: { color: 'orange' },
  [LogModule.BUSINESS_CARD]: { color: 'geekblue' }
};

// 狀態標籤配置
const statusTagConfig = {
  [LogStatus.SUCCESS]: { color: 'success', icon: <CheckCircleOutlined /> },
  [LogStatus.FAILED]: { color: 'error', icon: <CloseCircleOutlined /> },
  [LogStatus.PENDING]: { color: 'processing', icon: <ClockCircleOutlined /> },
  [LogStatus.CANCELLED]: { color: 'default', icon: <StopOutlined /> }
};

const ActivityLogManagement: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<UserActivityLog[]>([]);
  const [stats, setStats] = useState<ActivityLogStats | null>(null);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [activeTab, setActiveTab] = useState('all');
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedLog, setSelectedLog] = useState<UserActivityLog | null>(null);
  const [filters, setFilters] = useState<ActivityLogFilters>({});

  // 檢查權限
  useEffect(() => {
    if (user && user.role !== 'ADMIN') {
      message.error('權限不足，只有管理員可以查看日誌');
      // 可以重定向到其他頁面
    }
  }, [user]);

  // 載入日誌數據
  const loadLogs = async () => {
    if (user?.role !== 'ADMIN') return;
    
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        limit: pageSize,
        ...filters
      };

      const response: ActivityLogListResponse = await api.getActivityLogs(params);
      setLogs(response.logs);
      setTotal(response.total);
    } catch (error) {
      console.error('載入日誌失敗:', error);
      message.error('載入日誌失敗');
    } finally {
      setLoading(false);
    }
  };

  // 載入統計數據
  const loadStats = async () => {
    if (user?.role !== 'ADMIN') return;
    
    try {
      const statsData = await api.getActivityLogStats({
        startDate: filters.startDate,
        endDate: filters.endDate,
        userId: filters.userId
      });
      setStats(statsData);
    } catch (error) {
      console.error('載入統計數據失敗:', error);
    }
  };

  // 載入數據
  useEffect(() => {
    loadLogs();
    loadStats();
  }, [currentPage, pageSize, filters, user]);

  // 處理篩選變更
  const handleFilterChange = (key: keyof ActivityLogFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  // 處理搜索
  const handleSearch = (value: string) => {
    handleFilterChange('search', value);
  };

  // 處理日期範圍變更
  const handleDateRangeChange = (dates: any) => {
    if (dates) {
      handleFilterChange('startDate', dates[0]?.format('YYYY-MM-DD'));
      handleFilterChange('endDate', dates[1]?.format('YYYY-MM-DD'));
    } else {
      handleFilterChange('startDate', undefined);
      handleFilterChange('endDate', undefined);
    }
  };

  // 重置篩選器
  const resetFilters = () => {
    setFilters({});
    setCurrentPage(1);
  };

  // 查看日誌詳情
  const showLogDetail = async (log: UserActivityLog) => {
    try {
      const detail = await api.getActivityLogDetail(log.id);
      setSelectedLog(detail);
      setDetailModalVisible(true);
    } catch (error) {
      console.error('獲取日誌詳情失敗:', error);
      message.error('獲取日誌詳情失敗');
    }
  };

  // 清理舊日誌
  const handleCleanup = async () => {
    try {
      const result = await api.cleanupActivityLogs();
      message.success(`清理完成，刪除了 ${result.deletedCount} 條舊日誌`);
      loadLogs();
      loadStats();
    } catch (error) {
      console.error('清理日誌失敗:', error);
      message.error('清理日誌失敗');
    }
  };

  // 導出日誌
  const handleExport = async () => {
    try {
      await api.exportActivityLogs(filters);
      message.success('日誌導出成功');
    } catch (error) {
      console.error('導出日誌失敗:', error);
      message.error('導出日誌失敗');
    }
  };

  // 表格列定義
  const columns = [
    {
      title: '用戶',
      dataIndex: ['user', 'name'],
      key: 'user',
      width: 120,
      render: (name: string, record: UserActivityLog) => {
        if (!record.user) {
          return <span style={{ color: '#999', fontStyle: 'italic' }}>已刪除用戶</span>;
        }
        return (
          <div>
            <div>
              {name}
              {record.user.isDeleted && (
                <Tag color="red" style={{ marginLeft: 4, fontSize: '10px' }}>已刪除</Tag>
              )}
            </div>
            <div style={{ fontSize: '12px', color: '#999' }}>
              {record.user.username}
            </div>
          </div>
        );
      }
    },
    {
      title: '操作類型',
      dataIndex: 'action',
      key: 'action',
      width: 120,
      render: (action: LogAction) => {
        const config = actionTagConfig[action];
        return (
          <Tag color={config.color} icon={config.icon}>
            {action}
          </Tag>
        );
      }
    },
    {
      title: '模塊',
      dataIndex: 'module',
      key: 'module',
      width: 120,
      render: (module: LogModule) => {
        const config = moduleTagConfig[module];
        return (
          <Tag color={config.color}>
            {module}
          </Tag>
        );
      }
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
      render: (description: string) => (
        <Tooltip title={description}>
          <span>{description}</span>
        </Tooltip>
      )
    },
    {
      title: '狀態',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: LogStatus) => {
        const config = statusTagConfig[status];
        return (
          <Tag color={config.color} icon={config.icon}>
            {status}
          </Tag>
        );
      }
    },
    {
      title: 'IP地址',
      dataIndex: 'ipAddress',
      key: 'ipAddress',
      width: 120,
      ellipsis: true
    },
    {
      title: '時間',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm:ss')
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (record: UserActivityLog) => (
        <Button
          type="link"
          size="small"
          icon={<EyeOutlined />}
          onClick={() => showLogDetail(record)}
        >
          詳情
        </Button>
      )
    }
  ];

  // 根據分頁篩選數據
  const getFilteredLogs = () => {
    if (activeTab === 'all') return logs;
    
    switch (activeTab) {
      case 'login':
        return logs.filter(log => log.action === LogAction.LOGIN || log.action === LogAction.LOGOUT);
      case 'crud':
        return logs.filter(log => 
          [LogAction.CREATE, LogAction.UPDATE, LogAction.DELETE].includes(log.action)
        );
      case 'file':
        return logs.filter(log => 
          [LogAction.UPLOAD, LogAction.DOWNLOAD].includes(log.action)
        );
      case 'financial':
        return logs.filter(log => 
          [LogAction.PAYMENT, LogAction.APPROVE, LogAction.REJECT].includes(log.action) &&
          [LogModule.FINANCIAL, LogModule.RESERVE, LogModule.MONTHLY_FUND].includes(log.module)
        );
      case 'success':
        return logs.filter(log => log.status === LogStatus.SUCCESS);
      case 'failed':
        return logs.filter(log => log.status === LogStatus.FAILED);
      default:
        return logs;
    }
  };

  // 統計卡片
  const renderStatsCards = () => {
    if (!stats) return null;

    return (
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="總日誌數"
              value={stats.total}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="成功操作"
              value={stats.statusStats.find(s => s.status === LogStatus.SUCCESS)?._count.status || 0}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="失敗操作"
              value={stats.statusStats.find(s => s.status === LogStatus.FAILED)?._count.status || 0}
              prefix={<CloseCircleOutlined />}
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="活躍用戶"
              value={stats.userStats.length}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
      </Row>
    );
  };

  // 篩選器
  const renderFilters = () => (
    <Card style={{ marginBottom: 16 }}>
      <Row gutter={16} align="middle">
        <Col span={4}>
          <Input
            placeholder="搜索描述或資源"
            prefix={<SearchOutlined />}
            onPressEnter={(e) => handleSearch((e.target as HTMLInputElement).value)}
            allowClear
          />
        </Col>
        <Col span={3}>
          <Select
            placeholder="操作類型"
            allowClear
            style={{ width: '100%' }}
            onChange={(value) => handleFilterChange('action', value)}
          >
            {Object.values(LogAction).map(action => (
              <Select.Option key={action} value={action}>
                {action}
              </Select.Option>
            ))}
          </Select>
        </Col>
        <Col span={3}>
          <Select
            placeholder="模塊"
            allowClear
            style={{ width: '100%' }}
            onChange={(value) => handleFilterChange('module', value)}
          >
            {Object.values(LogModule).map(module => (
              <Select.Option key={module} value={module}>
                {module}
              </Select.Option>
            ))}
          </Select>
        </Col>
        <Col span={3}>
          <Select
            placeholder="狀態"
            allowClear
            style={{ width: '100%' }}
            onChange={(value) => handleFilterChange('status', value)}
          >
            {Object.values(LogStatus).map(status => (
              <Select.Option key={status} value={status}>
                {status}
              </Select.Option>
            ))}
          </Select>
        </Col>
        <Col span={6}>
          <RangePicker
            style={{ width: '100%' }}
            onChange={handleDateRangeChange}
            placeholder={['開始日期', '結束日期']}
          />
        </Col>
        <Col span={5}>
          <Space>
            <Button onClick={resetFilters}>重置</Button>
            <Button type="primary" onClick={loadLogs} icon={<ReloadOutlined />}>
              刷新
            </Button>
            <Button onClick={handleExport} icon={<DownloadOutlined />}>
              導出
            </Button>
            <Popconfirm
              title="確定要清理兩個月前的舊日誌嗎？"
              onConfirm={handleCleanup}
              okText="確定"
              cancelText="取消"
            >
              <Button danger icon={<DeleteOutlined />}>
                清理舊日誌
              </Button>
            </Popconfirm>
          </Space>
        </Col>
      </Row>
    </Card>
  );

  // 日誌詳情 Modal
  const renderDetailModal = () => (
    <Modal
      title="日誌詳情"
      open={detailModalVisible}
      onCancel={() => setDetailModalVisible(false)}
      footer={null}
      width={800}
    >
      {selectedLog && (
        <Descriptions column={2} bordered>
          <Descriptions.Item label="ID">{selectedLog.id}</Descriptions.Item>
          <Descriptions.Item label="用戶">
            {selectedLog.user ? (
              <div>
                {selectedLog.user.name} ({selectedLog.user.username})
                {selectedLog.user.isDeleted && (
                  <Tag color="red" style={{ marginLeft: 8 }}>已刪除</Tag>
                )}
              </div>
            ) : (
              <span style={{ color: '#999', fontStyle: 'italic' }}>已刪除用戶</span>
            )}
          </Descriptions.Item>
          <Descriptions.Item label="操作類型">
            <Tag color={actionTagConfig[selectedLog.action].color}>
              {selectedLog.action}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="模塊">
            <Tag color={moduleTagConfig[selectedLog.module].color}>
              {selectedLog.module}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="狀態">
            <Tag color={statusTagConfig[selectedLog.status].color}>
              {selectedLog.status}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="創建時間">
            {dayjs(selectedLog.createdAt).format('YYYY-MM-DD HH:mm:ss')}
          </Descriptions.Item>
          <Descriptions.Item label="描述" span={2}>
            {selectedLog.description}
          </Descriptions.Item>
          {selectedLog.resourceId && (
            <Descriptions.Item label="資源ID">{selectedLog.resourceId}</Descriptions.Item>
          )}
          {selectedLog.resourceType && (
            <Descriptions.Item label="資源類型">{selectedLog.resourceType}</Descriptions.Item>
          )}
          {selectedLog.ipAddress && (
            <Descriptions.Item label="IP地址">{selectedLog.ipAddress}</Descriptions.Item>
          )}
          {selectedLog.userAgent && (
            <Descriptions.Item label="瀏覽器信息" span={2}>
              <div style={{ wordBreak: 'break-all' }}>{selectedLog.userAgent}</div>
            </Descriptions.Item>
          )}
          {selectedLog.metadata && (
            <Descriptions.Item label="詳細信息" span={2}>
              <pre style={{ maxHeight: '200px', overflow: 'auto' }}>
                {JSON.stringify(selectedLog.metadata, null, 2)}
              </pre>
            </Descriptions.Item>
          )}
        </Descriptions>
      )}
    </Modal>
  );

  if (user?.role !== 'ADMIN') {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <h2>權限不足</h2>
          <p>只有管理員可以查看系統日誌</p>
        </div>
      </Card>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      <Card title="系統日誌管理" extra={<Badge count={total} showZero />}>
        {renderStatsCards()}
        {renderFilters()}
        
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="全部日誌" key="all" />
          <TabPane tab="登入記錄" key="login" />
          <TabPane tab="CRUD操作" key="crud" />
          <TabPane tab="文件操作" key="file" />
          <TabPane tab="財務操作" key="financial" />
          <TabPane tab="成功操作" key="success" />
          <TabPane tab="失敗操作" key="failed" />
        </Tabs>

        <Table
          columns={columns}
          dataSource={getFilteredLogs()}
          rowKey="id"
          loading={loading}
          pagination={{
            current: currentPage,
            pageSize: pageSize,
            total: total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `第 ${range[0]}-${range[1]} 條，共 ${total} 條記錄`,
            onChange: (page, size) => {
              setCurrentPage(page);
              setPageSize(size || 20);
            }
          }}
          scroll={{ x: 1200 }}
        />
      </Card>

      {renderDetailModal()}

      {/* 側欄導覽組件 */}
      <SidebarNavigation
        modules={navigationModules}
        categories={navigationCategories}
        defaultExpandedCategories={['system']}
      />
    </div>
  );
};

export default ActivityLogManagement; 