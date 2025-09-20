import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Space,
  Tag,
  message,
  Popconfirm,
  Card,
  Row,
  Col,
  Statistic,
  Tooltip,
  DatePicker,
  TimePicker,
  Calendar
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  SearchOutlined,
  ReloadOutlined,
  CalendarOutlined
} from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import moment from 'moment';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';

const { Option } = Select;
const { TextArea } = Input;
const { RangePicker } = DatePicker;

interface RoomBooking {
  id: string;
  roomId: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  bookingType: string;
  status: string;
  priority: string;
  attendees?: number;
  externalAttendees: string[];
  notes?: string;
  caseId?: string;
  clientId?: string;
  createdAt: string;
  room: {
    id: string;
    name: string;
    capacity: number;
    location?: string;
  };
  case?: {
    id: string;
    name: string;
    caseNumber: string;
  };
  client?: {
    id: string;
    name: string;
  };
  createdBy: {
    id: string;
    name: string;
  };
  participants: Array<{
    id: string;
    name: string;
  }>;
}

interface Room {
  id: string;
  name: string;
  capacity: number;
  location?: string;
}

const RoomBooking: React.FC = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<RoomBooking[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingBooking, setEditingBooking] = useState<RoomBooking | null>(null);
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState<string>('');
  const [selectedBookingType, setSelectedBookingType] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [selectedDateRange, setSelectedDateRange] = useState<[string, string] | null>(null);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });

  // 預約類型選項
  const bookingTypes = [
    { value: 'MEETING', label: '會議' },
    { value: 'INTERVIEW', label: '面談' },
    { value: 'TRAINING', label: '培訓' },
    { value: 'COURT_HEARING', label: '法庭聽證' },
    { value: 'CLIENT_CONSULTATION', label: '客戶諮詢' },
    { value: 'MEDIATION', label: '調解' },
    { value: 'OTHER', label: '其他' }
  ];

  // 預約狀態選項
  const bookingStatuses = [
    { value: 'PENDING', label: '待確認', color: 'orange' },
    { value: 'CONFIRMED', label: '已確認', color: 'green' },
    { value: 'CANCELLED', label: '已取消', color: 'red' },
    { value: 'COMPLETED', label: '已完成', color: 'blue' },
    { value: 'NO_SHOW', label: '未出席', color: 'red' }
  ];

  // 優先級選項
  const priorities = [
    { value: 'LOW', label: '低', color: 'default' },
    { value: 'MEDIUM', label: '中', color: 'blue' },
    { value: 'HIGH', label: '高', color: 'orange' },
    { value: 'URGENT', label: '緊急', color: 'red' }
  ];

  // 獲取會議室列表
  const fetchRooms = async () => {
    try {
      const response = await api.get('/rooms?limit=1000');
      setRooms(response.data.rooms);
    } catch (error) {
      console.error('獲取會議室列表失敗:', error);
    }
  };

  // 獲取預約列表
  const fetchBookings = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: pagination.current.toString(),
        limit: pagination.pageSize.toString()
      });

      if (searchText) {
        params.append('search', searchText);
      }
      if (selectedRoomId) {
        params.append('roomId', selectedRoomId);
      }
      if (selectedBookingType) {
        params.append('bookingType', selectedBookingType);
      }
      if (selectedStatus) {
        params.append('status', selectedStatus);
      }
      if (selectedDateRange) {
        params.append('startDate', selectedDateRange[0]);
        params.append('endDate', selectedDateRange[1]);
      }

      const response = await api.get(`/room-bookings?${params}`);
      setBookings(response.data.bookings);
      setPagination(prev => ({
        ...prev,
        total: response.data.total
      }));
    } catch (error) {
      console.error('獲取預約列表失敗:', error);
      message.error('獲取預約列表失敗');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
    fetchBookings();
  }, [pagination.current, pagination.pageSize, searchText, selectedRoomId, selectedBookingType, selectedStatus, selectedDateRange]);

  // 獲取類型標籤
  const getTypeTag = (type: string) => {
    const typeConfig = bookingTypes.find(t => t.value === type);
    return <Tag color="blue">{typeConfig?.label || type}</Tag>;
  };

  // 獲取狀態標籤
  const getStatusTag = (status: string) => {
    const statusConfig = bookingStatuses.find(s => s.value === status);
    return <Tag color={statusConfig?.color}>{statusConfig?.label || status}</Tag>;
  };

  // 獲取優先級標籤
  const getPriorityTag = (priority: string) => {
    const priorityConfig = priorities.find(p => p.value === priority);
    return <Tag color={priorityConfig?.color}>{priorityConfig?.label || priority}</Tag>;
  };

  // 表格列定義
  const columns = [
    {
      title: '預約標題',
      dataIndex: 'title',
      key: 'title',
      width: 200
    },
    {
      title: '會議室',
      dataIndex: 'room',
      key: 'room',
      width: 120,
      render: (room: any) => room?.name || '-'
    },
    {
      title: '時間',
      key: 'time',
      width: 200,
      render: (record: RoomBooking) => (
        <div>
          <div>{moment(record.startTime).format('YYYY-MM-DD')}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            {moment(record.startTime).format('HH:mm')} - {moment(record.endTime).format('HH:mm')}
          </div>
        </div>
      )
    },
    {
      title: '類型',
      dataIndex: 'bookingType',
      key: 'bookingType',
      width: 120,
      render: (type: string) => getTypeTag(type)
    },
    {
      title: '狀態',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => getStatusTag(status)
    },
    {
      title: '優先級',
      dataIndex: 'priority',
      key: 'priority',
      width: 80,
      render: (priority: string) => getPriorityTag(priority)
    },
    {
      title: '參與人數',
      dataIndex: 'attendees',
      key: 'attendees',
      width: 100,
      render: (attendees?: number) => attendees ? `${attendees}人` : '-'
    },
    {
      title: '創建者',
      dataIndex: 'createdBy',
      key: 'createdBy',
      width: 120,
      render: (createdBy: any) => createdBy?.name || '-'
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (record: RoomBooking) => (
        <Space size="small">
          <Tooltip title="查看詳情">
            <Button
              type="link"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
            />
          </Tooltip>
          <Tooltip title="編輯">
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Tooltip title="刪除">
            <Popconfirm
              title="確定要刪除這個預約嗎？"
              onConfirm={() => handleDelete(record.id)}
              okText="確定"
              cancelText="取消"
            >
              <Button
                type="link"
                danger
                icon={<DeleteOutlined />}
              />
            </Popconfirm>
          </Tooltip>
        </Space>
      )
    }
  ];

  // 處理查看詳情
  const handleView = (booking: RoomBooking) => {
    setEditingBooking(booking);
    setIsModalVisible(true);
  };

  // 處理編輯
  const handleEdit = (booking: RoomBooking) => {
    setEditingBooking(booking);
    form.setFieldsValue({
      roomId: booking.roomId,
      title: booking.title,
      description: booking.description,
      startTime: moment(booking.startTime),
      endTime: moment(booking.endTime),
      bookingType: booking.bookingType,
      status: booking.status,
      priority: booking.priority,
      attendees: booking.attendees,
      externalAttendees: booking.externalAttendees,
      notes: booking.notes,
      caseId: booking.caseId,
      clientId: booking.clientId
    });
    setIsModalVisible(true);
  };

  // 處理刪除
  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/room-bookings/${id}`);
      message.success('預約刪除成功');
      fetchBookings();
    } catch (error) {
      console.error('刪除預約失敗:', error);
      message.error('刪除預約失敗');
    }
  };

  // 處理表單提交
  const handleSubmit = async (values: any) => {
    try {
      const bookingData = {
        ...values,
        startTime: values.startTime.toISOString(),
        endTime: values.endTime.toISOString(),
        createdById: user?.id
      };

      if (editingBooking) {
        await api.put(`/room-bookings/${editingBooking.id}`, bookingData);
        message.success('預約更新成功');
      } else {
        await api.post('/room-bookings', bookingData);
        message.success('預約創建成功');
      }

      setIsModalVisible(false);
      setEditingBooking(null);
      form.resetFields();
      fetchBookings();
    } catch (error) {
      console.error('保存預約失敗:', error);
      message.error('保存預約失敗');
    }
  };

  // 處理新增
  const handleAdd = () => {
    setEditingBooking(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  // 處理分頁變化
  const handleTableChange = (pagination: any) => {
    setPagination(prev => ({
      ...prev,
      current: pagination.current,
      pageSize: pagination.pageSize
    }));
  };

  // 處理搜索
  const handleSearch = () => {
    setPagination(prev => ({ ...prev, current: 1 }));
  };

  // 重置搜索
  const handleReset = () => {
    setSearchText('');
    setSelectedRoomId('');
    setSelectedBookingType('');
    setSelectedStatus('');
    setSelectedDateRange(null);
    setPagination(prev => ({ ...prev, current: 1 }));
  };

  return (
    <div style={{ padding: '24px' }}>
      {/* 側欄導覽組件 */}
      <SidebarNavigation
        modules={navigationModules}
        categories={navigationCategories}
        defaultExpandedCategories={['management']}
      />
      <Card title="會議室預約管理" extra={
        <Space>
          <Button
            icon={<CalendarOutlined />}
            onClick={() => {/* TODO: 打開日曆視圖 */}}
          >
            日曆視圖
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
          >
            新增預約
          </Button>
        </Space>
      }>
        {/* 搜索和篩選 */}
        <div style={{ marginBottom: '16px' }}>
          <Row gutter={16}>
            <Col span={6}>
              <Input
                placeholder="搜索預約標題或描述"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onPressEnter={handleSearch}
                prefix={<SearchOutlined />}
              />
            </Col>
            <Col span={4}>
              <Select
                placeholder="會議室"
                value={selectedRoomId}
                onChange={setSelectedRoomId}
                allowClear
                style={{ width: '100%' }}
              >
                {rooms.map(room => (
                  <Option key={room.id} value={room.id}>
                    {room.name}
                  </Option>
                ))}
              </Select>
            </Col>
            <Col span={4}>
              <Select
                placeholder="預約類型"
                value={selectedBookingType}
                onChange={setSelectedBookingType}
                allowClear
                style={{ width: '100%' }}
              >
                {bookingTypes.map(type => (
                  <Option key={type.value} value={type.value}>
                    {type.label}
                  </Option>
                ))}
              </Select>
            </Col>
            <Col span={4}>
              <Select
                placeholder="狀態"
                value={selectedStatus}
                onChange={setSelectedStatus}
                allowClear
                style={{ width: '100%' }}
              >
                {bookingStatuses.map(status => (
                  <Option key={status.value} value={status.value}>
                    {status.label}
                  </Option>
                ))}
              </Select>
            </Col>
            <Col span={6}>
              <Space>
                <Button type="primary" onClick={handleSearch}>
                  搜索
                </Button>
                <Button onClick={handleReset}>
                  重置
                </Button>
                <Button icon={<ReloadOutlined />} onClick={fetchBookings}>
                  刷新
                </Button>
              </Space>
            </Col>
          </Row>
        </div>

        {/* 統計信息 */}
        <Row gutter={16} style={{ marginBottom: '16px' }}>
          <Col span={6}>
            <Card>
              <Statistic
                title="總預約數"
                value={pagination.total}
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="已確認"
                value={bookings.filter(b => b.status === 'CONFIRMED').length}
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="待確認"
                value={bookings.filter(b => b.status === 'PENDING').length}
                valueStyle={{ color: '#cf1322' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="已完成"
                value={bookings.filter(b => b.status === 'COMPLETED').length}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
        </Row>

        {/* 預約列表 */}
        <Table
          columns={columns}
          dataSource={bookings}
          rowKey="id"
          loading={loading}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `第 ${range[0]}-${range[1]} 條，共 ${total} 條`
          }}
          onChange={handleTableChange}
          scroll={{ x: 1200 }}
        />
      </Card>

      {/* 新增/編輯預約模態框 */}
      <Modal
        title={editingBooking ? '編輯預約' : '新增預約'}
        open={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false);
          setEditingBooking(null);
          form.resetFields();
        }}
        footer={null}
        width={800}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            bookingType: 'MEETING',
            status: 'CONFIRMED',
            priority: 'MEDIUM'
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="roomId"
                label="會議室"
                rules={[{ required: true, message: '請選擇會議室' }]}
              >
                <Select placeholder="請選擇會議室">
                  {rooms.map(room => (
                    <Option key={room.id} value={room.id}>
                      {room.name} ({room.capacity}人)
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="title"
                label="預約標題"
                rules={[{ required: true, message: '請輸入預約標題' }]}
              >
                <Input placeholder="請輸入預約標題" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="startTime"
                label="開始時間"
                rules={[{ required: true, message: '請選擇開始時間' }]}
              >
                <DatePicker
                  showTime
                  format="YYYY-MM-DD HH:mm"
                  placeholder="請選擇開始時間"
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="endTime"
                label="結束時間"
                rules={[{ required: true, message: '請選擇結束時間' }]}
              >
                <DatePicker
                  showTime
                  format="YYYY-MM-DD HH:mm"
                  placeholder="請選擇結束時間"
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="bookingType"
                label="預約類型"
                rules={[{ required: true, message: '請選擇預約類型' }]}
              >
                <Select placeholder="請選擇預約類型">
                  {bookingTypes.map(type => (
                    <Option key={type.value} value={type.value}>
                      {type.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="status"
                label="狀態"
                rules={[{ required: true, message: '請選擇狀態' }]}
              >
                <Select placeholder="請選擇狀態">
                  {bookingStatuses.map(status => (
                    <Option key={status.value} value={status.value}>
                      {status.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="priority"
                label="優先級"
                rules={[{ required: true, message: '請選擇優先級' }]}
              >
                <Select placeholder="請選擇優先級">
                  {priorities.map(priority => (
                    <Option key={priority.value} value={priority.value}>
                      {priority.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="attendees"
                label="參與人數"
              >
                <Input type="number" placeholder="請輸入參與人數" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="externalAttendees"
                label="外部參與者"
              >
                <Select
                  mode="tags"
                  placeholder="請輸入外部參與者"
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
            label="描述"
          >
            <TextArea rows={3} placeholder="請輸入描述" />
          </Form.Item>

          <Form.Item
            name="notes"
            label="備註"
          >
            <TextArea rows={2} placeholder="請輸入備註" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingBooking ? '更新' : '創建'}
              </Button>
              <Button onClick={() => {
                setIsModalVisible(false);
                setEditingBooking(null);
                form.resetFields();
              }}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default RoomBooking; 