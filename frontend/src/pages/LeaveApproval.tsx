import React, { useState, useEffect } from 'react';
import {
  Card,
  Button,
  Modal,
  Form,
  Input,
  Table,
  Tag,
  Space,
  message,
  Alert,
  Timeline,
  Descriptions,
  Row,
  Col,
  Statistic,
  Divider,
  Tabs,
  Select,
  DatePicker,
  Tooltip
} from 'antd';
import {
  CheckOutlined,
  CloseOutlined,
  ExclamationCircleOutlined,
  CalendarOutlined,
  TeamOutlined,
  UserOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  HistoryOutlined,
  SearchOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import api from '../api';
import dayjs from 'dayjs';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';

const { Option } = Select;
const { TextArea } = Input;
const { RangePicker } = DatePicker;
const { TabPane } = Tabs;

interface ConflictItem {
  id: string;
  title: string;
  startTime: Date;
  endTime: Date;
  type: 'SCHEDULE' | 'ROOM_BOOKING' | 'LEAVE_REQUEST';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  description?: string;
}

interface LeaveRequest {
  id: string;
  user: { name: string; username: string };
  leaveType: string;
  startDate: Date;
  endDate: Date;
  totalDays: number;
  reason: string;
  status: string;
  approvedBy?: { name: string };
  approvalComment?: string;
  createdAt: Date;
}

const LeaveApproval: React.FC = () => {
  const { user } = useAuth();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [approvalModalVisible, setApprovalModalVisible] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [conflicts, setConflicts] = useState<ConflictItem[]>([]);
  const [stats, setStats] = useState<any>(null);
  
  // 歷史記錄相關狀態
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyRequests, setHistoryRequests] = useState<LeaveRequest[]>([]);
  const [historyPagination, setHistoryPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });
  const [historyFilters, setHistoryFilters] = useState({
    status: '',
    leaveType: '',
    dateRange: null as any,
    searchText: ''
  });

  // 檢查權限
  useEffect(() => {
    if (user && user.role !== 'ADMIN') {
      message.error('權限不足，只有管理員可以進行審批');
    }
  }, [user]);

  // 載入待審批的請假申請
  const loadPendingRequests = async () => {
    if (user?.role !== 'ADMIN') return;
    
    setLoading(true);
    try {
      const response = await api.get('/leave-requests/pending');
      setLeaveRequests(response.data.leaveRequests);
    } catch (error) {
      message.error('載入待審批申請失敗');
    } finally {
      setLoading(false);
    }
  };

  // 載入歷史記錄
  const loadHistoryRequests = async (page = 1, filters = historyFilters) => {
    if (user?.role !== 'ADMIN') return;
    
    setHistoryLoading(true);
    try {
      const params: any = {
        page,
        limit: historyPagination.pageSize
      };

      if (filters.status) {
        params.status = filters.status;
      }

      if (filters.leaveType) {
        params.leaveType = filters.leaveType;
      }

      if (filters.dateRange && filters.dateRange.length === 2) {
        params.startDate = filters.dateRange[0].format('YYYY-MM-DD');
        params.endDate = filters.dateRange[1].format('YYYY-MM-DD');
      }

      const response = await api.get('/leave-requests', { params });
      setHistoryRequests(response.data.leaveRequests);
      setHistoryPagination(prev => ({
        ...prev,
        current: page,
        total: response.data.total
      }));
    } catch (error) {
      message.error('載入歷史記錄失敗');
    } finally {
      setHistoryLoading(false);
    }
  };

  // 載入統計數據
  const loadStats = async () => {
    if (user?.role !== 'ADMIN') return;
    
    try {
      const response = await api.get('/leave-requests/stats');
      setStats(response.data);
    } catch (error) {
      console.error('載入統計失敗:', error);
    }
  };

  useEffect(() => {
    loadPendingRequests();
    loadStats();
  }, [user]);

  // 處理歷史記錄篩選
  const handleHistoryFilter = (filters: any) => {
    setHistoryFilters(filters);
    loadHistoryRequests(1, filters);
  };

  // 處理歷史記錄分頁
  const handleHistoryPageChange = (page: number) => {
    loadHistoryRequests(page);
  };

  // 處理審批
  const handleApproval = async (action: 'approve' | 'reject') => {
    const values = form.getFieldsValue();
    
    try {
      const response = await api.put(`/leave-requests/${selectedRequest?.id}/${action}`, {
        action,
        comment: values.comment
      });

      if (response.status === 409) {
        // 有衝突，顯示衝突信息
        setConflicts(response.data.conflicts);
        message.warning('檢測到時間衝突，請確認後再批准');
      } else {
        message.success(response.data.message);
        setApprovalModalVisible(false);
        setConflicts([]);
        form.resetFields();
        loadPendingRequests();
        loadStats();
      }
    } catch (error: any) {
      if (error.response?.status === 409) {
        setConflicts(error.response.data.conflicts);
        message.warning('檢測到時間衝突，請確認後再批准');
      } else {
        message.error('審批失敗');
      }
    }
  };

  // 強制批准
  const handleForceApprove = async () => {
    const values = form.getFieldsValue();
    
    try {
      const response = await api.put(`/leave-requests/${selectedRequest?.id}/force-approve`, {
        comment: values.comment,
        acknowledgeConflicts: true
      });

      message.success('請假申請已強制批准');
      setApprovalModalVisible(false);
      setConflicts([]);
      form.resetFields();
      loadPendingRequests();
      loadStats();
    } catch (error) {
      message.error('強制批准失敗');
    }
  };

  // 獲取衝突圖標
  const getConflictIcon = (type: string) => {
    switch (type) {
      case 'SCHEDULE':
        return <CalendarOutlined style={{ color: '#1890ff' }} />;
      case 'ROOM_BOOKING':
        return <TeamOutlined style={{ color: '#52c41a' }} />;
      case 'LEAVE_REQUEST':
        return <UserOutlined style={{ color: '#faad14' }} />;
      default:
        return <CalendarOutlined />;
    }
  };

  // 獲取優先級顏色
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT':
        return 'red';
      case 'HIGH':
        return 'orange';
      case 'MEDIUM':
        return 'blue';
      case 'LOW':
        return 'green';
      default:
        return 'default';
    }
  };

  // 獲取請假類型標籤
  const getLeaveTypeTag = (type: string) => {
    const typeConfig = {
      ANNUAL_LEAVE: { color: 'blue', text: '年假' },
      SICK_LEAVE: { color: 'red', text: '病假' },
      PERSONAL_LEAVE: { color: 'orange', text: '事假' },
      MATERNITY_LEAVE: { color: 'pink', text: '產假' },
      PATERNITY_LEAVE: { color: 'cyan', text: '陪產假' },
      BEREAVEMENT_LEAVE: { color: 'purple', text: '喪假' },
      OTHER: { color: 'default', text: '其他' }
    };
    const config = typeConfig[type as keyof typeof typeConfig] || typeConfig.OTHER;
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  if (user?.role !== 'ADMIN') {
    return (
      <div style={{ padding: '24px' }}>
        <Alert
          message="權限不足"
          description="只有管理員可以進行請假審批"
          type="error"
          showIcon
        />
      </div>
    );
  }

  // 待審批表格列定義
  const pendingColumns = [
    {
      title: '申請人',
      key: 'user',
      render: (record: LeaveRequest) => (
        <div>
          <div>{record.user.name}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            {record.user.username}
          </div>
        </div>
      )
    },
    {
      title: '請假類型',
      dataIndex: 'leaveType',
      key: 'leaveType',
      render: (type: string) => getLeaveTypeTag(type)
    },
    {
      title: '請假時間',
      key: 'dateRange',
      render: (record: LeaveRequest) => (
        <div>
          <div>{new Date(record.startDate).toLocaleDateString()}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            至 {new Date(record.endDate).toLocaleDateString()}
          </div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            {record.totalDays} 天
          </div>
        </div>
      )
    },
    {
      title: '請假原因',
      dataIndex: 'reason',
      key: 'reason',
      ellipsis: true
    },
    {
      title: '申請時間',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: Date) => new Date(date).toLocaleString()
    },
    {
      title: '操作',
      key: 'actions',
      render: (record: LeaveRequest) => (
        <Space>
          <Button
            type="primary"
            icon={<CheckOutlined />}
            onClick={() => {
              setSelectedRequest(record);
              setConflicts([]);
              setApprovalModalVisible(true);
            }}
          >
            審批
          </Button>
        </Space>
      )
    }
  ];

  // 歷史記錄表格列定義
  const historyColumns = [
    {
      title: '申請人',
      key: 'user',
      render: (record: LeaveRequest) => (
        <div>
          <div>{record.user.name}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            {record.user.username}
          </div>
        </div>
      )
    },
    {
      title: '請假類型',
      dataIndex: 'leaveType',
      key: 'leaveType',
      render: (type: string) => getLeaveTypeTag(type)
    },
    {
      title: '請假時間',
      key: 'dateRange',
      render: (record: LeaveRequest) => (
        <div>
          <div>{new Date(record.startDate).toLocaleDateString()}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            至 {new Date(record.endDate).toLocaleDateString()}
          </div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            {record.totalDays} 天
          </div>
        </div>
      )
    },
    {
      title: '狀態',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const statusConfig = {
          PENDING: { color: 'orange', text: '待審批' },
          APPROVED: { color: 'green', text: '已批准' },
          REJECTED: { color: 'red', text: '已拒絕' },
          CANCELLED: { color: 'gray', text: '已取消' }
        };
        const config = statusConfig[status as keyof typeof statusConfig] || { color: 'default', text: status };
        return <Tag color={config.color}>{config.text}</Tag>;
      }
    },
    {
      title: '審批人',
      key: 'approvedBy',
      render: (record: LeaveRequest) => (
        <div>
          {record.approvedBy ? (
            <div>{record.approvedBy.name}</div>
          ) : (
            <div style={{ color: '#999' }}>-</div>
          )}
        </div>
      )
    },
    {
      title: '審批意見',
      dataIndex: 'approvalComment',
      key: 'approvalComment',
      ellipsis: true,
      render: (comment: string) => comment || '-'
    },
    {
      title: '申請時間',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: Date) => new Date(date).toLocaleString()
    }
  ];

  return (
    <div style={{ padding: '24px' }}>
      {/* 統計卡片 */}
      {stats && (
        <Row gutter={16} style={{ marginBottom: '24px' }}>
          <Col span={6}>
            <Card>
              <Statistic
                title="待審批申請"
                value={stats.stats?.find((s: any) => s.status === 'PENDING')?._count?.id || 0}
                valueStyle={{ color: '#faad14' }}
                prefix={<ClockCircleOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="已批准申請"
                value={stats.stats?.find((s: any) => s.status === 'APPROVED')?._count?.id || 0}
                valueStyle={{ color: '#52c41a' }}
                prefix={<CheckCircleOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="已拒絕申請"
                value={stats.stats?.find((s: any) => s.status === 'REJECTED')?._count?.id || 0}
                valueStyle={{ color: '#cf1322' }}
                prefix={<CloseOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="總申請數"
                value={stats.total || 0}
                valueStyle={{ color: '#1890ff' }}
                prefix={<TeamOutlined />}
              />
            </Card>
          </Col>
        </Row>
      )}

      <Card title="請假審批管理">
        <Tabs defaultActiveKey="pending" onChange={(key) => {
          if (key === 'history') {
            loadHistoryRequests();
          }
        }}>
          <TabPane 
            tab={
              <span>
                <ClockCircleOutlined />
                待審批申請 ({leaveRequests.length})
              </span>
            } 
            key="pending"
          >
            <div style={{ marginBottom: '16px' }}>
              <Button onClick={loadPendingRequests} loading={loading} icon={<ReloadOutlined />}>
                刷新
              </Button>
            </div>
            <Table
              columns={pendingColumns}
              dataSource={leaveRequests}
              loading={loading}
              rowKey="id"
              pagination={{
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total) => `共 ${total} 條記錄`
              }}
            />
          </TabPane>

          <TabPane 
            tab={
              <span>
                <HistoryOutlined />
                歷史記錄
              </span>
            } 
            key="history"
          >
            {/* 篩選器 */}
            <div style={{ marginBottom: '16px', padding: '16px', background: '#f5f5f5', borderRadius: '6px' }}>
              <Row gutter={16} align="middle">
                <Col span={6}>
                  <Select
                    placeholder="請假狀態"
                    allowClear
                    style={{ width: '100%' }}
                    value={historyFilters.status}
                    onChange={(value) => handleHistoryFilter({ ...historyFilters, status: value })}
                  >
                    <Option value="PENDING">待審批</Option>
                    <Option value="APPROVED">已批准</Option>
                    <Option value="REJECTED">已拒絕</Option>
                    <Option value="CANCELLED">已取消</Option>
                  </Select>
                </Col>
                <Col span={6}>
                  <Select
                    placeholder="請假類型"
                    allowClear
                    style={{ width: '100%' }}
                    value={historyFilters.leaveType}
                    onChange={(value) => handleHistoryFilter({ ...historyFilters, leaveType: value })}
                  >
                    <Option value="ANNUAL_LEAVE">年假</Option>
                    <Option value="SICK_LEAVE">病假</Option>
                    <Option value="PERSONAL_LEAVE">事假</Option>
                    <Option value="MATERNITY_LEAVE">產假</Option>
                    <Option value="PATERNITY_LEAVE">陪產假</Option>
                    <Option value="BEREAVEMENT_LEAVE">喪假</Option>
                    <Option value="OTHER">其他</Option>
                  </Select>
                </Col>
                <Col span={8}>
                  <RangePicker
                    style={{ width: '100%' }}
                    placeholder={['開始日期', '結束日期']}
                    value={historyFilters.dateRange}
                    onChange={(dates) => handleHistoryFilter({ ...historyFilters, dateRange: dates })}
                  />
                </Col>
                <Col span={4}>
                  <Button 
                    type="primary" 
                    icon={<SearchOutlined />}
                    onClick={() => loadHistoryRequests(1)}
                    loading={historyLoading}
                  >
                    搜尋
                  </Button>
                </Col>
              </Row>
            </div>

            <Table
              columns={historyColumns}
              dataSource={historyRequests}
              loading={historyLoading}
              rowKey="id"
              pagination={{
                current: historyPagination.current,
                pageSize: historyPagination.pageSize,
                total: historyPagination.total,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) => 
                  `第 ${range[0]}-${range[1]} 條，共 ${total} 條記錄`,
                onChange: handleHistoryPageChange,
                onShowSizeChange: handleHistoryPageChange,
              }}
            />
          </TabPane>
        </Tabs>
      </Card>

      {/* 審批模態框 */}
      <Modal
        title="請假審批"
        open={approvalModalVisible}
        onCancel={() => {
          setApprovalModalVisible(false);
          setConflicts([]);
          form.resetFields();
        }}
        footer={null}
        width={800}
      >
        {selectedRequest && (
          <div>
            {/* 請假申請詳情 */}
            <Descriptions title="請假申請詳情" bordered>
              <Descriptions.Item label="申請人">
                {selectedRequest.user.name}
              </Descriptions.Item>
              <Descriptions.Item label="請假類型">
                {getLeaveTypeTag(selectedRequest.leaveType)}
              </Descriptions.Item>
              <Descriptions.Item label="請假時間">
                {new Date(selectedRequest.startDate).toLocaleDateString()} - 
                {new Date(selectedRequest.endDate).toLocaleDateString()}
              </Descriptions.Item>
              <Descriptions.Item label="請假天數">
                {selectedRequest.totalDays} 天
              </Descriptions.Item>
              <Descriptions.Item label="請假原因" span={3}>
                {selectedRequest.reason}
              </Descriptions.Item>
            </Descriptions>

            {/* 衝突警告 */}
            {conflicts.length > 0 && (
              <Alert
                message="⚠️ 檢測到時間衝突"
                description={
                  <div>
                    <p>該員工的請假時間與以下安排衝突：</p>
                    <Timeline>
                      {conflicts.map((conflict, index) => (
                        <Timeline.Item
                          key={index}
                          dot={getConflictIcon(conflict.type)}
                          color={getPriorityColor(conflict.priority)}
                        >
                          <div>
                            <strong>{conflict.title}</strong>
                            <Tag color={getPriorityColor(conflict.priority)} style={{ marginLeft: 8 }}>
                              {conflict.priority}
                            </Tag>
                          </div>
                          <div style={{ fontSize: '12px', color: '#666' }}>
                            {new Date(conflict.startTime).toLocaleString()} - 
                            {new Date(conflict.endTime).toLocaleString()}
                          </div>
                          {conflict.description && (
                            <div style={{ fontSize: '12px', color: '#666', marginTop: 4 }}>
                              {conflict.description}
                            </div>
                          )}
                        </Timeline.Item>
                      ))}
                    </Timeline>
                  </div>
                }
                type="warning"
                showIcon
                style={{ margin: '16px 0' }}
              />
            )}

            {/* 審批表單 */}
            <Form form={form} layout="vertical">
              <Form.Item
                name="comment"
                label="審批意見"
                rules={[{ required: true, message: '請填寫審批意見' }]}
              >
                <TextArea
                  rows={4}
                  placeholder="請填寫審批意見..."
                  maxLength={500}
                  showCount
                />
              </Form.Item>
            </Form>

            {/* 操作按鈕 */}
            <div style={{ textAlign: 'right', marginTop: 16 }}>
              <Space>
                <Button
                  onClick={() => {
                    setApprovalModalVisible(false);
                    setConflicts([]);
                    form.resetFields();
                  }}
                >
                  取消
                </Button>
                <Button 
                  danger 
                  icon={<CloseOutlined />}
                  onClick={() => handleApproval('reject')}
                >
                  拒絕
                </Button>
                {conflicts.length > 0 ? (
                  <Button
                    type="primary"
                    danger
                    icon={<ExclamationCircleOutlined />}
                    onClick={handleForceApprove}
                  >
                    強制批准
                  </Button>
                ) : (
                  <Button
                    type="primary"
                    icon={<CheckOutlined />}
                    onClick={() => handleApproval('approve')}
                  >
                    批准
                  </Button>
                )}
              </Space>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default LeaveApproval; 