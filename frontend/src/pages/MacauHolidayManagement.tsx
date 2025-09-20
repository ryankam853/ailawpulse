import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  DatePicker,
  Select,
  message,
  Popconfirm,
  Tag,
  Row,
  Col,
  Statistic,
  Tooltip,
  Switch,
  Divider,
  Typography
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  CopyOutlined,
  ClearOutlined,
  CalendarOutlined,
  InfoCircleOutlined,
  SearchOutlined,
  EyeOutlined,
  ReloadOutlined,
  FlagOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';
import moment from 'moment';
import api from '../services/api';
import { usePaginationWithURL } from '../hooks/usePaginationWithURL';
import { useAuth } from '../contexts/AuthContext';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';

const { Option } = Select;
const { Title } = Typography;

interface MacauHoliday {
  id: string;
  name: string;
  nameEn?: string;
  date: string;
  type: 'GENERAL_PUBLIC' | 'MANDATORY' | 'CIVIL_SERVANT_EXEMPT' | 'CIVIL_SERVANT_MAKEUP';
  description?: string;
  year: number;
  isRecurring: boolean;
  createdAt: string;
  updatedAt: string;
}

interface YearInfo {
  year: number;
  count: number;
}

const MacauHolidayManagement: React.FC = () => {
  const [holidays, setHolidays] = useState<MacauHoliday[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isCopyModalVisible, setIsCopyModalVisible] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState<MacauHoliday | null>(null);
  const [availableYears, setAvailableYears] = useState<YearInfo[]>([]);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [stats, setStats] = useState<any>({});
  const [form] = Form.useForm();
  const [copyForm] = Form.useForm();

  // 分頁狀態管理
  const {
    pagination,
    handlePageChange,
    resetToFirstPage,
    setTotal,
    updateURLParams
  } = usePaginationWithURL({
    defaultPageSize: 15
  });

  // 假期類型配置
  const holidayTypes = [
    { value: 'GENERAL_PUBLIC', label: '一般公眾假期', color: 'blue' },
    { value: 'MANDATORY', label: '強制性假日', color: 'red' },
    { value: 'CIVIL_SERVANT_EXEMPT', label: '公務員准豁免上班日', color: 'orange' },
    { value: 'CIVIL_SERVANT_MAKEUP', label: '公務員補假日', color: 'purple' }
  ];

  // 獲取假期列表
  const fetchHolidays = async () => {
    setLoading(true);
    try {
      const response = await api.getMacauHolidays({ 
        year: selectedYear,
      });
      setHolidays(response);
      setTotal(response.length);
    } catch (error) {
      console.error('獲取假期列表失敗:', error);
      message.error('獲取假期列表失敗');
    } finally {
      setLoading(false);
    }
  };

  // 獲取年份列表
  const fetchAvailableYears = async () => {
    try {
      const response = await api.getAvailableYears();
      setAvailableYears(response);
    } catch (error) {
      console.error('獲取年份列表失敗:', error);
    }
  };

  // 獲取統計資料
  const fetchStats = async () => {
    try {
      const response = await api.getMacauHolidayStats();
      setStats(response);
    } catch (error) {
      console.error('獲取統計資料失敗:', error);
    }
  };

  useEffect(() => {
    fetchHolidays();
    fetchAvailableYears();
    fetchStats();
  }, [selectedYear]);

  // 處理新增/編輯假期
  const handleSubmit = async (values: any) => {
    try {
      const data = {
        ...values,
        date: values.date.format('YYYY-MM-DD')
      };

      if (editingHoliday) {
        await api.updateMacauHoliday(editingHoliday.id, data);
        message.success('假期更新成功');
      } else {
        await api.createMacauHoliday(data);
        message.success('假期創建成功');
      }

      setIsModalVisible(false);
      form.resetFields();
      setEditingHoliday(null);
      await fetchHolidays();
      await fetchAvailableYears();
      await fetchStats();
    } catch (error: any) {
      console.error('操作失敗:', error);
      message.error(error.response?.data?.message || '操作失敗');
    }
  };

  // 處理刪除假期
  const handleDelete = async (id: string) => {
    try {
      await api.deleteMacauHoliday(id);
      message.success('假期刪除成功');
      await fetchHolidays();
      await fetchAvailableYears();
      await fetchStats();
    } catch (error: any) {
      console.error('刪除失敗:', error);
      message.error(error.response?.data?.message || '刪除失敗');
    }
  };

  // 處理複製年份假期
  const handleCopyYear = async (values: any) => {
    try {
      const response = await api.copyHolidaysFromYear(values);
      message.success(response.message);
      setIsCopyModalVisible(false);
      copyForm.resetFields();
      await fetchHolidays();
      await fetchAvailableYears();
      await fetchStats();
    } catch (error: any) {
      console.error('複製失敗:', error);
      message.error(error.response?.data?.message || '複製失敗');
    }
  };

  // 處理清空年份假期
  const handleClearYear = async (year: number) => {
    try {
      const response = await api.clearYearHolidays(year);
      message.success(response.message);
      await fetchHolidays();
      await fetchAvailableYears();
      await fetchStats();
    } catch (error: any) {
      console.error('清空失敗:', error);
      message.error(error.response?.data?.message || '清空失敗');
    }
  };

  // 開啟新增/編輯模態框
  const openModal = (holiday?: MacauHoliday) => {
    if (holiday) {
      setEditingHoliday(holiday);
      form.setFieldsValue({
        ...holiday,
        date: moment(holiday.date)
      });
    } else {
      setEditingHoliday(null);
      form.resetFields();
      form.setFieldsValue({
        type: 'PUBLIC',
        isRecurring: false
      });
    }
    setIsModalVisible(true);
  };

  // 表格列配置
  const columns = [
    {
      title: '假期名稱',
      dataIndex: 'name',
      key: 'name',
      width: 150,
    },
    {
      title: '英文名稱',
      dataIndex: 'nameEn',
      key: 'nameEn',
      width: 200,
      render: (text: string) => text || '-'
    },
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      width: 120,
      render: (date: string) => moment(date).format('MM-DD'),
      sorter: (a: MacauHoliday, b: MacauHoliday) => 
        moment(a.date).valueOf() - moment(b.date).valueOf()
    },
    {
      title: '類型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (type: string) => {
        const typeConfig = holidayTypes.find(t => t.value === type);
        return (
          <Tag color={typeConfig?.color}>
            {typeConfig?.label || type}
          </Tag>
        );
      }
    },
    {
      title: '重複',
      dataIndex: 'isRecurring',
      key: 'isRecurring',
      width: 80,
      render: (isRecurring: boolean) => (
        <Tag color={isRecurring ? 'green' : 'default'}>
          {isRecurring ? '是' : '否'}
        </Tag>
      )
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
      render: (text: string) => text || '-'
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_: any, record: MacauHoliday) => (
        <Space>
          <Tooltip title="編輯假期">
            <Button 
              type="text" 
              icon={<EditOutlined />} 
              onClick={() => openModal(record)}
            />
          </Tooltip>
          <Popconfirm
            title="確定要刪除這個假期嗎？"
            onConfirm={() => handleDelete(record.id)}
            okText="確定"
            cancelText="取消"
          >
            <Tooltip title="刪除假期">
              <Button 
                type="text" 
                danger 
                icon={<DeleteOutlined />}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      {/* 側欄導覽組件 */}
      <SidebarNavigation
        modules={navigationModules}
        categories={navigationCategories}
        defaultExpandedCategories={['system']}
      />

      {/* 統計卡片 */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="總假期數"
              value={stats.totalHolidays || 0}
              prefix={<CalendarOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="當年假期數"
              value={stats.currentYearHolidays || 0}
              prefix={<CalendarOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="已配置年份"
              value={availableYears.length}
              prefix={<InfoCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="選擇年份假期"
              value={holidays.length}
              prefix={<CalendarOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* 主要內容卡片 */}
      <Card
        title={
          <Space>
            <CalendarOutlined />
            澳門假期管理
            <Tag color="blue">
              {selectedYear} 年
            </Tag>
          </Space>
        }
        extra={
          <Space>
            <Select
              style={{ width: 120 }}
              value={selectedYear}
              onChange={setSelectedYear}
              placeholder="選擇年份"
            >
              {availableYears.map(yearInfo => (
                <Option key={yearInfo.year} value={yearInfo.year}>
                  {yearInfo.year} ({yearInfo.count})
                </Option>
              ))}
              {/* 添加未來年份選項 */}
              {Array.from({ length: 5 }, (_, i) => {
                const futureYear = new Date().getFullYear() + i + 1;
                const exists = availableYears.some(y => y.year === futureYear);
                if (!exists) {
                  return (
                    <Option key={futureYear} value={futureYear}>
                      {futureYear} (0)
                    </Option>
                  );
                }
                return null;
              })}
            </Select>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => openModal()}
            >
              新增假期
            </Button>
            <Button
              icon={<CopyOutlined />}
              onClick={() => setIsCopyModalVisible(true)}
            >
              複製年份假期
            </Button>
            {holidays.length > 0 && (
              <Popconfirm
                title={`確定要清空 ${selectedYear} 年的所有假期嗎？`}
                onConfirm={() => handleClearYear(selectedYear)}
                okText="確定"
                cancelText="取消"
              >
                <Button
                  danger
                  icon={<ClearOutlined />}
                >
                  清空年份假期
                </Button>
              </Popconfirm>
            )}
          </Space>
        }
      >
        <Table
          columns={columns}
          dataSource={holidays}
          rowKey="id"
          loading={loading}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `第 ${range[0]}-${range[1]} 條，共 ${total} 條`,
            onChange: handlePageChange,
            onShowSizeChange: handlePageChange
          }}
        />
      </Card>

      {/* 新增/編輯假期模態框 */}
      <Modal
        title={editingHoliday ? '編輯假期' : '新增假期'}
        open={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false);
          form.resetFields();
          setEditingHoliday(null);
        }}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="假期名稱"
                name="name"
                rules={[{ required: true, message: '請輸入假期名稱' }]}
              >
                <Input placeholder="例如：春節" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="英文名稱"
                name="nameEn"
              >
                <Input placeholder="例如：Chinese New Year" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="假期日期"
                name="date"
                rules={[{ required: true, message: '請選擇假期日期' }]}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="假期類型"
                name="type"
                rules={[{ required: true, message: '請選擇假期類型' }]}
              >
                <Select placeholder="選擇假期類型">
                  {holidayTypes.map(type => (
                    <Option key={type.value} value={type.value}>
                      {type.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            label="描述"
            name="description"
          >
            <Input.TextArea 
              rows={3} 
              placeholder="假期相關描述或說明"
            />
          </Form.Item>
          <Form.Item
            name="isRecurring"
            valuePropName="checked"
          >
            <Space>
              <Switch />
              <span>每年重複（農曆節日通常不重複）</span>
            </Space>
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => {
                setIsModalVisible(false);
                form.resetFields();
                setEditingHoliday(null);
              }}>
                取消
              </Button>
              <Button type="primary" htmlType="submit">
                {editingHoliday ? '更新' : '創建'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 複製年份假期模態框 */}
      <Modal
        title="複製年份假期"
        open={isCopyModalVisible}
        onCancel={() => {
          setIsCopyModalVisible(false);
          copyForm.resetFields();
        }}
        footer={null}
        width={400}
      >
        <Form
          form={copyForm}
          layout="vertical"
          onFinish={handleCopyYear}
        >
          <Form.Item
            label="來源年份"
            name="sourceYear"
            rules={[{ required: true, message: '請選擇來源年份' }]}
          >
            <Select placeholder="選擇要複製的年份">
              {availableYears.map(yearInfo => (
                <Option key={yearInfo.year} value={yearInfo.year}>
                  {yearInfo.year} ({yearInfo.count} 個假期)
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            label="目標年份"
            name="targetYear"
            rules={[{ required: true, message: '請選擇目標年份' }]}
          >
            <Select placeholder="選擇目標年份">
              {Array.from({ length: 10 }, (_, i) => {
                const year = new Date().getFullYear() + i;
                return (
                  <Option key={year} value={year}>
                    {year}
                  </Option>
                );
              })}
            </Select>
          </Form.Item>
          <div style={{ 
            background: '#f6ffed', 
            border: '1px solid #b7eb8f', 
            borderRadius: 4, 
            padding: 12, 
            marginBottom: 16 
          }}>
            <InfoCircleOutlined style={{ color: '#52c41a', marginRight: 8 }} />
            複製會保持月日不變，僅改變年份。農曆節日建議手動調整日期。
          </div>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => {
                setIsCopyModalVisible(false);
                copyForm.resetFields();
              }}>
                取消
              </Button>
              <Button type="primary" htmlType="submit">
                開始複製
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default MacauHolidayManagement; 