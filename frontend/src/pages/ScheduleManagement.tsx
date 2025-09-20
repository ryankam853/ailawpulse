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
  Switch,
  Tag,
  Calendar,
  Badge,
  Row,
  Col,
  Statistic,
  Typography,
  message,
  Tooltip,
  Popover
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  CalendarOutlined,
  UnorderedListOutlined,
  ClockCircleOutlined,
  FlagOutlined,
  InfoCircleOutlined,
  LeftOutlined,
  RightOutlined
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import type { Moment } from 'moment';
import moment from 'moment';
import dayjs, { Dayjs } from 'dayjs';
import { usePaginationWithURL } from '../hooks/usePaginationWithURL';
import api from '../services/api';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';

const { Option } = Select;
const { TextArea } = Input;
const { RangePicker } = DatePicker;
const { Title } = Typography;

// 日程類型定義
interface Schedule {
  id: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  location?: string;
  type: string;
  status: string;
  isAllDay: boolean;
  priority: string;
  createdAt: string;
  createdBy: {
    id: string;
    name: string;
  };
}

// 澳門假期類型定義
interface MacauHoliday {
  id: string;
  name: string;
  nameEn?: string;
  date: string;
  type: 'GENERAL_PUBLIC' | 'MANDATORY' | 'CIVIL_SERVANT_EXEMPT' | 'CIVIL_SERVANT_MAKEUP';
  year: number;
}

// 司法假期類型定義
interface JudicialVacation {
  id: string;
  name: string;
  nameEn?: string;
  startDate: string;
  endDate: string;
  type: 'CHRISTMAS_NEW_YEAR' | 'LUNAR_NEW_YEAR' | 'EASTER' | 'SUMMER' | 'ANNUAL' | 'SPECIAL';
  year: number;
}

const ScheduleManagement: React.FC = () => {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);
  const [currentView, setCurrentView] = useState<'list' | 'calendar'>('list');
  const [form] = Form.useForm();
  
  // 日曆當前顯示的月份狀態 - 使用 dayjs
  const [currentCalendarDate, setCurrentCalendarDate] = useState<Dayjs>(dayjs());
  
  // 澳門假期相關狀態
  const [macauHolidays, setMacauHolidays] = useState<MacauHoliday[]>([]);
  const [holidayLoading, setHolidayLoading] = useState(false);
  
  // 司法假期相關狀態
  const [judicialVacations, setJudicialVacations] = useState<JudicialVacation[]>([]);
  const [vacationLoading, setVacationLoading] = useState(false);

  // 分頁狀態管理
  const {
    pagination,
    handlePageChange,
    resetToFirstPage,
    setTotal,
    updateURLParams
  } = usePaginationWithURL({
    defaultPageSize: 10
  });

  // 搜索狀態管理
  const [searchText, setSearchText] = useState('');

  // 日程類型選項
  const scheduleTypes = [
    { value: 'GENERAL', label: '一般事項', color: 'default' },
    { value: 'MEETING', label: '會議', color: 'blue' },
    { value: 'COURT_HEARING', label: '法庭聽證', color: 'red' },
    { value: 'CLIENT_CONSULTATION', label: '客戶諮詢', color: 'green' },
    { value: 'DEADLINE', label: '截止日期', color: 'orange' },
    { value: 'REMINDER', label: '提醒事項', color: 'purple' },
    { value: 'PERSONAL', label: '個人事項', color: 'cyan' }
  ];

  // 日程狀態選項
  const scheduleStatuses = [
    { value: 'SCHEDULED', label: '已安排', color: 'default' },
    { value: 'CONFIRMED', label: '已確認', color: 'blue' },
    { value: 'IN_PROGRESS', label: '進行中', color: 'processing' },
    { value: 'COMPLETED', label: '已完成', color: 'success' },
    { value: 'CANCELLED', label: '已取消', color: 'error' },
    { value: 'POSTPONED', label: '已延期', color: 'warning' }
  ];

  // 優先級選項
  const priorities = [
    { value: 'LOW', label: '低', color: 'default' },
    { value: 'MEDIUM', label: '中', color: 'blue' },
    { value: 'HIGH', label: '高', color: 'orange' },
    { value: 'URGENT', label: '緊急', color: 'red' }
  ];

  // 切換到上一個月
  const handlePrevMonth = () => {
    setCurrentCalendarDate(prev => prev.subtract(1, 'month'));
  };

  // 切換到下一個月
  const handleNextMonth = () => {
    setCurrentCalendarDate(prev => prev.add(1, 'month'));
  };

  // 獲取澳門假期數據
  const fetchMacauHolidays = async () => {
    setHolidayLoading(true);
    try {
      const currentYear = currentCalendarDate.year();
      console.log('正在獲取澳門假期，年份:', currentYear);
      const response = await api.getMacauHolidays({ year: currentYear });
      console.log('澳門假期響應:', response);
      setMacauHolidays(response);
      console.log('設定澳門假期狀態:', response);
    } catch (error) {
      console.error('獲取澳門假期失敗:', error);
      // 非關鍵錯誤，不需要彈出訊息
    } finally {
      setHolidayLoading(false);
    }
  };

  // 獲取司法假期數據
  const fetchJudicialVacations = async () => {
    setVacationLoading(true);
    try {
      const currentYear = currentCalendarDate.year();
      console.log('正在獲取司法假期，年份:', currentYear);
      const response = await api.getJudicialVacations({ year: currentYear });
      console.log('司法假期響應:', response);
      setJudicialVacations(response);
      console.log('設定司法假期狀態:', response);
    } catch (error) {
      console.error('獲取司法假期失敗:', error);
      // 非關鍵錯誤，不需要彈出訊息
    } finally {
      setVacationLoading(false);
    }
  };

  // 檢查指定日期是否為澳門假期
  const getHolidayForDate = (date: any) => {
    const dateStr = date.format('YYYY-MM-DD');
    const holiday = macauHolidays.find(holiday => 
      moment(holiday.date).format('YYYY-MM-DD') === dateStr
    );
    if (holiday) {
      console.log('找到假期:', dateStr, holiday);
    }
    return holiday;
  };

  // 檢查指定日期是否為司法假期
  const getJudicialVacationForDate = (date: any) => {
    const dateStr = date.format('YYYY-MM-DD');
    const vacation = judicialVacations.find(vacation => {
      const startDate = moment(vacation.startDate).format('YYYY-MM-DD');
      const endDate = moment(vacation.endDate).format('YYYY-MM-DD');
      return dateStr >= startDate && dateStr <= endDate;
    });
    if (vacation) {
      console.log('找到司法假期:', dateStr, vacation);
    }
    return vacation;
  };

  // 模擬API調用
  const fetchSchedules = async () => {
    setLoading(true);
    try {
      // 模擬數據
      setTimeout(() => {
        const mockSchedules: Schedule[] = [
          {
            id: '1',
            title: '客戶會議',
            description: '與張三討論合同事宜',
            startTime: '2024-06-26T10:00:00Z',
            endTime: '2024-06-26T11:00:00Z',
            location: '會議室A',
            type: 'CLIENT_CONSULTATION',
            status: 'SCHEDULED',
            isAllDay: false,
            priority: 'HIGH',
            createdAt: '2024-06-25T08:00:00Z',
            createdBy: { id: '1', name: '王律師' }
          }
        ];
        setSchedules(mockSchedules);
        setTotal(mockSchedules.length);
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error('獲取日程列表失敗:', error);
      message.error('獲取日程列表失敗');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedules();
    fetchMacauHolidays();
    fetchJudicialVacations();
  }, [pagination.current, pagination.pageSize, searchText, currentCalendarDate]);

  // 獲取類型標籤
  const getTypeTag = (type: string) => {
    const typeConfig = scheduleTypes.find(t => t.value === type);
    return <Tag color={typeConfig?.color}>{typeConfig?.label || type}</Tag>;
  };

  // 獲取狀態標籤
  const getStatusTag = (status: string) => {
    const statusConfig = scheduleStatuses.find(s => s.value === status);
    return <Tag color={statusConfig?.color}>{statusConfig?.label || status}</Tag>;
  };

  // 獲取優先級標籤
  const getPriorityTag = (priority: string) => {
    const priorityConfig = priorities.find(p => p.value === priority);
    return <Tag color={priorityConfig?.color}>{priorityConfig?.label || priority}</Tag>;
  };

  // 表格列定義
  const columns: ColumnsType<Schedule> = [
    {
      title: '標題',
      dataIndex: 'title',
      key: 'title',
      width: 200
    },
    {
      title: '時間',
      key: 'time',
      width: 180,
      render: (record: Schedule) => (
        <div>
          <div>{moment(record.startTime).format('YYYY-MM-DD')}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            {record.isAllDay ? '全天' : 
             `${moment(record.startTime).format('HH:mm')} - ${moment(record.endTime).format('HH:mm')}`}
          </div>
        </div>
      )
    },
    {
      title: '類型',
      dataIndex: 'type',
      key: 'type',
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
      title: '地點',
      dataIndex: 'location',
      key: 'location',
      width: 150,
      render: (location?: string) => location || '-'
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (record: Schedule) => (
        <Space size="small">
          <Tooltip title="查看詳情">
            <Button 
              type="text" 
              icon={<EyeOutlined />} 
              size="small"
            />
          </Tooltip>
          <Tooltip title="編輯">
            <Button 
              type="text" 
              icon={<EditOutlined />} 
              size="small"
            />
          </Tooltip>
          <Tooltip title="刪除">
            <Button 
              type="text" 
              icon={<DeleteOutlined />} 
              size="small"
              danger
            />
          </Tooltip>
        </Space>
      )
    }
  ];

  return (
    <div style={{ padding: 24 }}>
      {/* 側欄導覽組件 */}
      <SidebarNavigation
        modules={navigationModules}
        categories={navigationCategories}
        defaultExpandedCategories={['management']}
      />

      <div style={{ marginBottom: 24 }}>
        <Title level={2}>
          <CalendarOutlined style={{ marginRight: 8 }} />
          日程管理
        </Title>
      </div>

      {/* 統計卡片 */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="總日程數"
              value={15}
              prefix={<CalendarOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="今日日程"
              value={3}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="本週日程"
              value={8}
              prefix={<CalendarOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="活躍日程"
              value={5}
              prefix={<FlagOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
      </Row>

      <Card>
        {/* 工具欄 */}
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Space>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setIsModalVisible(true)}
            >
              新增日程
            </Button>
            <Button.Group>
              <Button
                type={currentView === 'list' ? 'primary' : 'default'}
                icon={<UnorderedListOutlined />}
                onClick={() => setCurrentView('list')}
              >
                列表視圖
              </Button>
              <Button
                type={currentView === 'calendar' ? 'primary' : 'default'}
                icon={<CalendarOutlined />}
                onClick={() => setCurrentView('calendar')}
              >
                日曆視圖
              </Button>
            </Button.Group>
          </Space>

          <Input.Search
            placeholder="搜索日程..."
            allowClear
            style={{ width: 250 }}
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
          />
        </div>

        {/* 內容區域 */}
        {currentView === 'list' ? (
          <Table
            columns={columns}
            dataSource={schedules}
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
                  ) : (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <Button
                  icon={<LeftOutlined />}
                  onClick={handlePrevMonth}
                >
                  上一個月
                </Button>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Select
                    value={currentCalendarDate.year()}
                    onChange={(year) => setCurrentCalendarDate(dayjs().year(year).month(currentCalendarDate.month()))}
                    style={{ width: 100 }}
                    size="small"
                  >
                    {Array.from({ length: 10 }, (_, i) => {
                      const year = dayjs().year() - 5 + i;
                      return (
                        <Option key={year} value={year}>
                          {year}年
                        </Option>
                      );
                    })}
                  </Select>
                  
                  <Select
                    value={currentCalendarDate.month()}
                    onChange={(month) => setCurrentCalendarDate(currentCalendarDate.month(month))}
                    style={{ width: 80 }}
                    size="small"
                  >
                    {Array.from({ length: 12 }, (_, i) => (
                      <Option key={i} value={i}>
                        {i + 1}月
                      </Option>
                    ))}
                  </Select>
                </div>
                
                <Button
                  icon={<RightOutlined />}
                  onClick={handleNextMonth}
                >
                  下一個月
                </Button>
              </div>
              
              <Calendar
                value={currentCalendarDate}
                onChange={setCurrentCalendarDate}
                headerRender={() => null}
                dateCellRender={(value) => {
              const holiday = getHolidayForDate(value);
              const judicialVacation = getJudicialVacationForDate(value);
              const schedulesForDay = schedules.filter(schedule => 
                moment(schedule.startTime).format('YYYY-MM-DD') === value.format('YYYY-MM-DD')
              );

              // 獲取司法假期類型顯示文本
              const getJudicialVacationTypeText = (type: string) => {
                switch (type) {
                  case 'CHRISTMAS_NEW_YEAR': return '聖誕新年假期';
                  case 'LUNAR_NEW_YEAR': return '農曆新年假期';
                  case 'EASTER': return '復活節假期';
                  case 'SUMMER': return '夏季假期';
                  case 'ANNUAL': return '年假';
                  case 'SPECIAL': return '特殊假期';
                  default: return '司法假期';
                }
              };

              return (
                <div 
                  style={{ 
                    fontSize: '12px',
                    // 如果是司法假期，給整個日期方格添加淺藍色背景
                    backgroundColor: judicialVacation ? '#e6f7ff' : 'transparent',
                    borderRadius: judicialVacation ? '4px' : '0',
                    padding: judicialVacation ? '2px' : '0',
                    minHeight: '60px',
                    position: 'relative'
                  }}
                >
                  {/* 司法假期標記 */}
                  {judicialVacation && (
                    <Popover
                      content={
                        <div>
                          <div><strong>{judicialVacation.name}</strong></div>
                          {judicialVacation.nameEn && <div style={{ color: '#666' }}>{judicialVacation.nameEn}</div>}
                          <div style={{ color: '#666' }}>
                            類型: {getJudicialVacationTypeText(judicialVacation.type)}
                          </div>
                          <div style={{ color: '#666' }}>
                            期間: {moment(judicialVacation.startDate).format('MM-DD')} 至 {moment(judicialVacation.endDate).format('MM-DD')}
                          </div>
                        </div>
                      }
                      title="司法假期"
                    >
                      <Badge 
                        count={<InfoCircleOutlined style={{ color: '#1890ff' }} />}
                        size="small"
                      >
                        <div style={{ 
                          backgroundColor: '#1890ff', 
                          color: 'white', 
                          padding: '1px 4px', 
                          borderRadius: '2px',
                          fontSize: '10px',
                          marginBottom: '2px'
                        }}>
                          司法假
                        </div>
                      </Badge>
                    </Popover>
                  )}

                  {/* 澳門假期標記 */}
                  {holiday && (
                    <Popover
                      content={
                        <div>
                          <div><strong>{holiday.name}</strong></div>
                          {holiday.nameEn && <div style={{ color: '#666' }}>{holiday.nameEn}</div>}
                          <div style={{ color: '#666' }}>
                            類型: {holiday.type === 'GENERAL_PUBLIC' ? '一般公眾假期' : 
                                   holiday.type === 'MANDATORY' ? '強制性假日' :
                                   holiday.type === 'CIVIL_SERVANT_EXEMPT' ? '公務員准豁免上班日' : '公務員補假日'}
                          </div>
                        </div>
                      }
                      title="澳門假期"
                    >
                      <Badge 
                        count={<InfoCircleOutlined style={{ color: '#ff4d4f' }} />}
                        size="small"
                      >
                        <div style={{ 
                          backgroundColor: '#ff4d4f', 
                          color: 'white', 
                          padding: '1px 4px', 
                          borderRadius: '2px',
                          fontSize: '10px',
                          marginBottom: '2px'
                        }}>
                          {holiday.name.length > 4 ? holiday.name.substring(0, 4) + '...' : holiday.name}
                        </div>
                      </Badge>
                    </Popover>
                  )}
                  
                  {/* 日程事項 */}
                  {schedulesForDay.map((schedule, index) => (
                    <div 
                      key={schedule.id}
                      style={{ 
                        backgroundColor: '#1890ff', 
                        color: 'white', 
                        padding: '1px 4px', 
                        borderRadius: '2px',
                        fontSize: '10px',
                        marginBottom: '2px',
                        cursor: 'pointer'
                      }}
                      onClick={() => {
                        setEditingSchedule(schedule);
                        setIsModalVisible(true);
                      }}
                    >
                      {schedule.title.length > 6 ? schedule.title.substring(0, 6) + '...' : schedule.title}
                    </div>
                  ))}
                </div>
              );
            }}
            monthCellRender={(value) => {
              const monthHolidays = macauHolidays.filter(holiday => 
                moment(holiday.date).month() === value.month() && 
                moment(holiday.date).year() === value.year()
              );

              // 計算該月份的司法假期天數
              let judicialVacationDays = 0;
              const startOfMonth = value.startOf('month');
              const endOfMonth = value.endOf('month');

              judicialVacations.forEach(vacation => {
                const vacationStart = moment(vacation.startDate);
                const vacationEnd = moment(vacation.endDate);
                
                // 計算與該月份重疊的天數
                const monthStart = moment(startOfMonth.format('YYYY-MM-DD'));
                const monthEnd = moment(endOfMonth.format('YYYY-MM-DD'));
                const overlapStart = moment.max(monthStart, vacationStart);
                const overlapEnd = moment.min(monthEnd, vacationEnd);
                
                if (overlapStart.isSameOrBefore(overlapEnd)) {
                  judicialVacationDays += overlapEnd.diff(overlapStart, 'days') + 1;
                }
              });
              
              const hasHolidays = monthHolidays.length > 0;
              const hasJudicialVacations = judicialVacationDays > 0;

              if (hasHolidays || hasJudicialVacations) {
                return (
                  <div style={{ textAlign: 'center', fontSize: '11px' }}>
                    {hasHolidays && (
                      <div style={{ color: '#ff4d4f' }}>
                        {monthHolidays.length} 個假期
                      </div>
                    )}
                    {hasJudicialVacations && (
                      <div style={{ color: '#1890ff' }}>
                        {judicialVacationDays} 天司法假
                      </div>
                    )}
                  </div>
                );
              }
              
              return null;
            }}
          />
            </div>
          )}
        </Card>

      {/* 創建/編輯日程模態框 */}
      <Modal
        title="新增日程"
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        width={800}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            type: 'GENERAL',
            status: 'SCHEDULED',
            priority: 'MEDIUM',
            isAllDay: false
          }}
        >
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item
                name="title"
                label="日程標題"
                rules={[{ required: true, message: '請輸入日程標題' }]}
              >
                <Input placeholder="請輸入日程標題" />
              </Form.Item>
            </Col>
            
            <Col span={24}>
              <Form.Item
                name="description"
                label="描述"
              >
                <TextArea rows={3} placeholder="請輸入日程描述" />
              </Form.Item>
            </Col>
            
            <Col span={24}>
              <Form.Item
                name="timeRange"
                label="時間範圍"
                rules={[{ required: true, message: '請選擇時間範圍' }]}
              >
                <RangePicker
                  showTime
                  format="YYYY-MM-DD HH:mm"
                  placeholder={['開始時間', '結束時間']}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            
            <Col span={12}>
              <Form.Item
                name="location"
                label="地點"
              >
                <Input placeholder="請輸入地點" />
              </Form.Item>
            </Col>
            
            <Col span={12}>
              <Form.Item
                name="type"
                label="日程類型"
                rules={[{ required: true, message: '請選擇日程類型' }]}
              >
                <Select placeholder="請選擇日程類型">
                  {scheduleTypes.map(type => (
                    <Option key={type.value} value={type.value}>
                      {type.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            
            <Col span={12}>
              <Form.Item
                name="status"
                label="狀態"
                rules={[{ required: true, message: '請選擇狀態' }]}
              >
                <Select placeholder="請選擇狀態">
                  {scheduleStatuses.map(status => (
                    <Option key={status.value} value={status.value}>
                      {status.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            
            <Col span={12}>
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
            
            <Col span={12}>
              <Form.Item
                name="isAllDay"
                label="全天事件"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setIsModalVisible(false)}>
                取消
              </Button>
              <Button type="primary" htmlType="submit">
                創建
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ScheduleManagement; 