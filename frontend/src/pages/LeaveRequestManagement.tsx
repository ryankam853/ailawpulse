import React, { useState, useEffect } from 'react';
import {
  Card,
  Button,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Table,
  Tag,
  Space,
  message,
  Alert,
  Timeline,
  Row,
  Col,
  Statistic,
  Divider
} from 'antd';
import {
  PlusOutlined,
  CalendarOutlined,
  TeamOutlined,
  UserOutlined,
  ExclamationCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import api from '../api';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';

const { RangePicker } = DatePicker;
const { TextArea } = Input;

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

const LeaveRequestManagement: React.FC = () => {
  const { user } = useAuth();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [conflicts, setConflicts] = useState<ConflictItem[]>([]);
  const [stats, setStats] = useState<any>(null);

  // 載入請假申請列表
  const loadLeaveRequests = async () => {
    setLoading(true);
    try {
      const response = await api.get('/leave-requests', {
        params: { userId: user?.id }
      });
      setLeaveRequests(response.data.leaveRequests);
    } catch (error) {
      message.error('載入請假申請失敗');
    } finally {
      setLoading(false);
    }
  };

  // 載入統計數據
  const loadStats = async () => {
    try {
      const response = await api.get('/leave-requests/stats', {
        params: { userId: user?.id }
      });
      setStats(response.data);
    } catch (error) {
      console.error('載入統計失敗:', error);
    }
  };

  useEffect(() => {
    loadLeaveRequests();
    loadStats();
  }, [user]);

  // 提交請假申請
  const handleSubmit = async (values: any) => {
    setLoading(true);
    try {
      const [startDate, endDate] = values.dateRange;
      const totalDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;

      const response = await api.post('/leave-requests', {
        leaveType: values.leaveType,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        totalDays,
        reason: values.reason
      });

      if (response.status === 409) {
        // 有衝突
        setConflicts(response.data.conflicts);
        message.warning('檢測到時間衝突，請檢查後再提交');
      } else {
        message.success(response.data.message);
        setModalVisible(false);
        setConflicts([]);
        form.resetFields();
        loadLeaveRequests();
        loadStats();
      }
    } catch (error: any) {
      if (error.response?.status === 409) {
        setConflicts(error.response.data.conflicts);
        message.warning('檢測到時間衝突，請檢查後再提交');
      } else {
        message.error('提交請假申請失敗');
      }
    } finally {
      setLoading(false);
    }
  };

  // 強制提交（包含衝突）
  const handleForceSubmit = async () => {
    const values = form.getFieldsValue();
    setLoading(true);
    
    try {
      const [startDate, endDate] = values.dateRange;
      const totalDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;

      const response = await api.post('/leave-requests', {
        leaveType: values.leaveType,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        totalDays,
        reason: values.reason,
        forceCreate: true
      });

      message.success('請假申請已提交（包含衝突）');
      setModalVisible(false);
      setConflicts([]);
      form.resetFields();
      loadLeaveRequests();
      loadStats();
    } catch (error) {
      message.error('提交請假申請失敗');
    } finally {
      setLoading(false);
    }
  };

  // 取消請假申請
  const handleCancel = async (id: string) => {
    try {
      await api.put(`/leave-requests/${id}/cancel`);
      message.success('請假申請已取消');
      loadLeaveRequests();
      loadStats();
    } catch (error) {
      message.error('取消請假申請失敗');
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

  // 獲取狀態標籤
  const getStatusTag = (status: string) => {
    const statusConfig = {
      PENDING: { color: 'processing', icon: <ClockCircleOutlined />, text: '待審批' },
      APPROVED: { color: 'success', icon: <CheckCircleOutlined />, text: '已批准' },
      REJECTED: { color: 'error', icon: <CloseCircleOutlined />, text: '已拒絕' },
      CANCELLED: { color: 'default', icon: <CloseCircleOutlined />, text: '已取消' }
    };
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.PENDING;
    return <Tag color={config.color} icon={config.icon}>{config.text}</Tag>;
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

  const columns = [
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
      title: '狀態',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => getStatusTag(status)
    },
    {
      title: '審批人',
      key: 'approvedBy',
      render: (record: LeaveRequest) => record.approvedBy?.name || '-'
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
          {record.status === 'PENDING' && (
            <Button
              size="small"
              danger
              onClick={() => handleCancel(record.id)}
            >
              取消
            </Button>
          )}
        </Space>
      )
    }
  ];

  return (
    <>
      <SidebarNavigation
        modules={navigationModules}
        categories={navigationCategories}
        userPermissions={user?.role === 'ADMIN' ? ['ADMIN'] : []}
        onModuleClick={(module) => {
          console.log('模塊點擊:', module.name);
        }}
        onCategoryToggle={(categoryId) => {
          console.log('分類切換:', categoryId);
        }}
      />
      <div style={{ padding: '24px' }}>
        {/* 統計卡片 */}
      {stats && (
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={6}>
            <Card>
              <Statistic
                title="總請假天數"
                value={stats.totalDays}
                suffix="天"
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="待審批"
                value={stats.stats?.find((s: any) => s.status === 'PENDING')?._count?.id || 0}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="已批准"
                value={stats.stats?.find((s: any) => s.status === 'APPROVED')?._count?.id || 0}
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="已拒絕"
                value={stats.stats?.find((s: any) => s.status === 'REJECTED')?._count?.id || 0}
                valueStyle={{ color: '#cf1322' }}
              />
            </Card>
          </Col>
        </Row>
      )}

      <Card
        title="請假申請管理"
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setModalVisible(true)}
          >
            申請請假
          </Button>
        }
      >
        <Table
          columns={columns}
          dataSource={leaveRequests}
          loading={loading}
          rowKey="id"
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 條記錄`
          }}
        />
      </Card>

      {/* 請假申請模態框 */}
      <Modal
        title="申請請假"
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setConflicts([]);
          form.resetFields();
        }}
        footer={null}
        width={800}
      >
        {/* 衝突警告 */}
        {conflicts.length > 0 && (
          <Alert
            message="⚠️ 檢測到時間衝突"
            description={
              <div>
                <p>您選擇的請假時間與以下安排衝突：</p>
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
                <Divider />
                <Space>
                  <Button onClick={() => setConflicts([])}>
                    重新選擇時間
                  </Button>
                  <Button
                    type="primary"
                    danger
                    icon={<ExclamationCircleOutlined />}
                    onClick={handleForceSubmit}
                    loading={loading}
                  >
                    強制提交
                  </Button>
                </Space>
              </div>
            }
            type="warning"
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}

        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="leaveType"
            label="請假類型"
            rules={[{ required: true, message: '請選擇請假類型' }]}
          >
            <Select placeholder="請選擇請假類型">
              <Select.Option value="ANNUAL_LEAVE">年假</Select.Option>
              <Select.Option value="SICK_LEAVE">病假</Select.Option>
              <Select.Option value="PERSONAL_LEAVE">事假</Select.Option>
              <Select.Option value="MATERNITY_LEAVE">產假</Select.Option>
              <Select.Option value="PATERNITY_LEAVE">陪產假</Select.Option>
              <Select.Option value="BEREAVEMENT_LEAVE">喪假</Select.Option>
              <Select.Option value="OTHER">其他</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="dateRange"
            label="請假時間"
            rules={[{ required: true, message: '請選擇請假時間' }]}
          >
            <RangePicker
              showTime
              format="YYYY-MM-DD HH:mm"
              style={{ width: '100%' }}
              placeholder={['開始時間', '結束時間']}
            />
          </Form.Item>

          <Form.Item
            name="reason"
            label="請假原因"
            rules={[{ required: true, message: '請填寫請假原因' }]}
          >
            <TextArea
              rows={4}
              placeholder="請詳細說明請假原因..."
              maxLength={500}
              showCount
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                disabled={conflicts.length > 0}
              >
                提交申請
              </Button>
              <Button
                onClick={() => {
                  setModalVisible(false);
                  setConflicts([]);
                  form.resetFields();
                }}
              >
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
      </div>
    </>
  );
};

export default LeaveRequestManagement; 