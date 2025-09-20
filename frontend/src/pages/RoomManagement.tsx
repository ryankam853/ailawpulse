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
  Switch
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  SearchOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';

const { Option } = Select;
const { TextArea } = Input;

interface Room {
  id: string;
  name: string;
  description?: string;
  capacity: number;
  roomType: string;
  status: string;
  location?: string;
  floor?: string;
  building?: string;
  equipment: string[];
  amenities: string[];
  hourlyRate?: number;
  isBookable: boolean;
  isActive: boolean;
  createdAt: string;
  createdBy?: {
    id: string;
    name: string;
  };
  _count?: {
    bookings: number;
  };
}

const RoomManagement: React.FC = () => {
  const { user } = useAuth();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState('');
  const [selectedRoomType, setSelectedRoomType] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [selectedActive, setSelectedActive] = useState<string>('');
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });

  // 會議室類型選項
  const roomTypes = [
    { value: 'CONFERENCE', label: '會議室' },
    { value: 'INTERVIEW', label: '面談室' },
    { value: 'TRAINING', label: '培訓室' },
    { value: 'COURT_ROOM', label: '模擬法庭' },
    { value: 'MEDIATION', label: '調解室' },
    { value: 'LIBRARY', label: '圖書室' },
    { value: 'LOUNGE', label: '休息室' },
    { value: 'OTHER', label: '其他' }
  ];

  // 會議室狀態選項
  const roomStatuses = [
    { value: 'ACTIVE', label: '可用', color: 'green' },
    { value: 'INACTIVE', label: '停用', color: 'red' },
    { value: 'MAINTENANCE', label: '維護中', color: 'orange' },
    { value: 'RESERVED', label: '預留', color: 'blue' }
  ];

  // 獲取會議室列表
  const fetchRooms = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: pagination.current.toString(),
        limit: pagination.pageSize.toString()
      });

      if (searchText) {
        params.append('search', searchText);
      }
      if (selectedRoomType) {
        params.append('roomType', selectedRoomType);
      }
      if (selectedStatus) {
        params.append('status', selectedStatus);
      }
      if (selectedActive !== '') {
        params.append('isActive', selectedActive);
      }

      const response = await api.get(`/rooms?${params}`);
      setRooms(response.data.rooms);
      setPagination(prev => ({
        ...prev,
        total: response.data.total
      }));
    } catch (error) {
      console.error('獲取會議室列表失敗:', error);
      message.error('獲取會議室列表失敗');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, [pagination.current, pagination.pageSize, searchText, selectedRoomType, selectedStatus, selectedActive]);

  // 獲取類型標籤
  const getTypeTag = (type: string) => {
    const typeConfig = roomTypes.find(t => t.value === type);
    return <Tag color="blue">{typeConfig?.label || type}</Tag>;
  };

  // 獲取狀態標籤
  const getStatusTag = (status: string) => {
    const statusConfig = roomStatuses.find(s => s.value === status);
    return <Tag color={statusConfig?.color}>{statusConfig?.label || status}</Tag>;
  };

  // 表格列定義
  const columns = [
    {
      title: '會議室名稱',
      dataIndex: 'name',
      key: 'name',
      width: 150
    },
    {
      title: '類型',
      dataIndex: 'roomType',
      key: 'roomType',
      width: 120,
      render: (type: string) => getTypeTag(type)
    },
    {
      title: '容量',
      dataIndex: 'capacity',
      key: 'capacity',
      width: 80,
      render: (capacity: number) => `${capacity}人`
    },
    {
      title: '位置',
      dataIndex: 'location',
      key: 'location',
      width: 150,
      render: (location?: string) => location || '-'
    },
    {
      title: '樓層',
      dataIndex: 'floor',
      key: 'floor',
      width: 80,
      render: (floor?: string) => floor || '-'
    },
    {
      title: '狀態',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => getStatusTag(status)
    },
    {
      title: '可預約',
      dataIndex: 'isBookable',
      key: 'isBookable',
      width: 80,
      render: (isBookable: boolean) => (
        <Tag color={isBookable ? 'green' : 'red'}>
          {isBookable ? '是' : '否'}
        </Tag>
      )
    },
    {
      title: '啟用',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 80,
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'green' : 'red'}>
          {isActive ? '是' : '否'}
        </Tag>
      )
    },
    {
      title: '預約次數',
      dataIndex: '_count',
      key: 'bookings',
      width: 100,
      render: (_count: any) => _count?.bookings || 0
    },
    {
      title: '創建者',
      dataIndex: 'createdBy',
      key: 'createdBy',
      width: 120,
      render: (createdBy?: any) => createdBy?.name || '-'
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (record: Room) => (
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
              title="確定要刪除這個會議室嗎？"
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
  const handleView = (room: Room) => {
    setEditingRoom(room);
    setIsModalVisible(true);
  };

  // 處理編輯
  const handleEdit = (room: Room) => {
    setEditingRoom(room);
    form.setFieldsValue({
      name: room.name,
      description: room.description,
      capacity: room.capacity,
      roomType: room.roomType,
      status: room.status,
      location: room.location,
      floor: room.floor,
      building: room.building,
      equipment: room.equipment,
      amenities: room.amenities,
      hourlyRate: room.hourlyRate,
      isBookable: room.isBookable,
      isActive: room.isActive
    });
    setIsModalVisible(true);
  };

  // 處理刪除
  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/rooms/${id}`);
      message.success('會議室刪除成功');
      fetchRooms();
    } catch (error) {
      console.error('刪除會議室失敗:', error);
      message.error('刪除會議室失敗');
    }
  };

  // 處理表單提交
  const handleSubmit = async (values: any) => {
    try {
      const roomData = {
        ...values,
        createdById: user?.id
      };

      if (editingRoom) {
        await api.put(`/rooms/${editingRoom.id}`, roomData);
        message.success('會議室更新成功');
      } else {
        await api.post('/rooms', roomData);
        message.success('會議室創建成功');
      }

      setIsModalVisible(false);
      setEditingRoom(null);
      form.resetFields();
      fetchRooms();
    } catch (error) {
      console.error('保存會議室失敗:', error);
      message.error('保存會議室失敗');
    }
  };

  // 處理新增
  const handleAdd = () => {
    setEditingRoom(null);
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
    setSelectedRoomType('');
    setSelectedStatus('');
    setSelectedActive('');
    setPagination(prev => ({ ...prev, current: 1 }));
  };

  return (
    <div style={{ padding: '24px' }}>
      {/* 側欄導覽組件 */}
      <SidebarNavigation
        modules={navigationModules}
        categories={navigationCategories}
        defaultExpandedCategories={['system']}
      />
      <Card title="會議室管理" extra={
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleAdd}
        >
          新增會議室
        </Button>
      }>
        {/* 搜索和篩選 */}
        <div style={{ marginBottom: '16px' }}>
          <Row gutter={16}>
            <Col span={6}>
              <Input
                placeholder="搜索會議室名稱、描述或位置"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onPressEnter={handleSearch}
                prefix={<SearchOutlined />}
              />
            </Col>
            <Col span={4}>
              <Select
                placeholder="會議室類型"
                value={selectedRoomType}
                onChange={setSelectedRoomType}
                allowClear
                style={{ width: '100%' }}
              >
                {roomTypes.map(type => (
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
                {roomStatuses.map(status => (
                  <Option key={status.value} value={status.value}>
                    {status.label}
                  </Option>
                ))}
              </Select>
            </Col>
            <Col span={4}>
              <Select
                placeholder="啟用狀態"
                value={selectedActive}
                onChange={setSelectedActive}
                allowClear
                style={{ width: '100%' }}
              >
                <Option value="true">啟用</Option>
                <Option value="false">停用</Option>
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
                <Button icon={<ReloadOutlined />} onClick={fetchRooms}>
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
                title="總會議室數"
                value={pagination.total}
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="可用會議室"
                value={rooms.filter(r => r.status === 'ACTIVE' && r.isActive).length}
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="維護中"
                value={rooms.filter(r => r.status === 'MAINTENANCE').length}
                valueStyle={{ color: '#cf1322' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="可預約"
                value={rooms.filter(r => r.isBookable && r.isActive).length}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
        </Row>

        {/* 會議室列表 */}
        <Table
          columns={columns}
          dataSource={rooms}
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

      {/* 新增/編輯會議室模態框 */}
      <Modal
        title={editingRoom ? '編輯會議室' : '新增會議室'}
        open={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false);
          setEditingRoom(null);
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
            roomType: 'CONFERENCE',
            status: 'ACTIVE',
            isBookable: true,
            isActive: true,
            capacity: 10
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="name"
                label="會議室名稱"
                rules={[{ required: true, message: '請輸入會議室名稱' }]}
              >
                <Input placeholder="請輸入會議室名稱" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="roomType"
                label="會議室類型"
                rules={[{ required: true, message: '請選擇會議室類型' }]}
              >
                <Select placeholder="請選擇會議室類型">
                  {roomTypes.map(type => (
                    <Option key={type.value} value={type.value}>
                      {type.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="capacity"
                label="容量"
                rules={[{ required: true, message: '請輸入容量' }]}
              >
                <Input type="number" placeholder="請輸入容量" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="status"
                label="狀態"
                rules={[{ required: true, message: '請選擇狀態' }]}
              >
                <Select placeholder="請選擇狀態">
                  {roomStatuses.map(status => (
                    <Option key={status.value} value={status.value}>
                      {status.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="location"
                label="位置"
              >
                <Input placeholder="請輸入位置" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="floor"
                label="樓層"
              >
                <Input placeholder="請輸入樓層" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="building"
                label="建築物"
              >
                <Input placeholder="請輸入建築物" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="hourlyRate"
                label="每小時費用"
              >
                <Input type="number" placeholder="請輸入每小時費用" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
            label="描述"
          >
            <TextArea rows={3} placeholder="請輸入描述" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="equipment"
                label="設備"
              >
                <Select
                  mode="tags"
                  placeholder="請輸入設備"
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="amenities"
                label="設施"
              >
                <Select
                  mode="tags"
                  placeholder="請輸入設施"
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="isBookable"
                label="可預約"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="isActive"
                label="啟用"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingRoom ? '更新' : '創建'}
              </Button>
              <Button onClick={() => {
                setIsModalVisible(false);
                setEditingRoom(null);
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

export default RoomManagement; 