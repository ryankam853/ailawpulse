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
  Typography,
  message,
  Tooltip,
  Popover,
  Divider,
  Radio,
  Checkbox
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
  RightOutlined,
  CheckSquareOutlined
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs, { Dayjs } from 'dayjs';
import { usePaginationWithURL } from '../hooks/usePaginationWithURL';
import api from '../services/api';
import { Task, TimeManagementStats } from '../types/index';
import StatisticsPanel from '../components/TimeManagement/StatisticsPanel';
import TaskList from '../components/TimeManagement/TaskList';
import TaskKanban from '../components/TimeManagement/TaskKanban';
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

const TimeManagement: React.FC = () => {
  // === 統計數據狀態 ===
  const [stats, setStats] = useState<TimeManagementStats>({
    todaySchedules: 0,
    weekMeetings: 0,
    overdueTasks: 0,
    completionRate: 0
  });
  const [statsLoading, setStatsLoading] = useState(false);

  // === 日程管理相關狀態（保持現有功能） ===
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [scheduleLoading, setScheduleLoading] = useState(false);
  const [isScheduleModalVisible, setIsScheduleModalVisible] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);
  const [currentView, setCurrentView] = useState<'list' | 'calendar'>('list');
  const [scheduleForm] = Form.useForm();
  
  // 日曆當前顯示的月份狀態
  const [currentCalendarDate, setCurrentCalendarDate] = useState<Dayjs>(dayjs());
  
  // 澳門假期相關狀態
  const [macauHolidays, setMacauHolidays] = useState<MacauHoliday[]>([]);
  const [holidayLoading, setHolidayLoading] = useState(false);
  
  // 司法假期相關狀態
  const [judicialVacations, setJudicialVacations] = useState<JudicialVacation[]>([]);
  const [vacationLoading, setVacationLoading] = useState(false);

  // === 任務管理相關狀態 ===
  const [tasks, setTasks] = useState<Task[]>([]);
  const [taskLoading, setTaskLoading] = useState(false);
  const [isTaskModalVisible, setIsTaskModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskView, setTaskView] = useState<'list' | 'kanban'>('list');
  const [taskFilter, setTaskFilter] = useState<'all' | 'pending' | 'inProgress' | 'completed'>('all');
  const [taskForm] = Form.useForm();

  // === 下拉選項數據 ===
  const [users, setUsers] = useState<any[]>([]);
  const [cases, setCases] = useState<any[]>([]);

  // === 分頁狀態管理 ===
  const {
    pagination: schedulePagination,
    handlePageChange: handleSchedulePageChange,
    resetToFirstPage: resetScheduleToFirstPage,
    setTotal: setScheduleTotal,
  } = usePaginationWithURL({
    defaultPageSize: 10
  });

  const {
    pagination: taskPagination,
    handlePageChange: handleTaskPageChange,
    resetToFirstPage: resetTaskToFirstPage,
    setTotal: setTaskTotal,
  } = usePaginationWithURL({
    defaultPageSize: 10
  });

  // === 顯示控制選項 ===
  const [displayOptions, setDisplayOptions] = useState({
    showHolidays: true,
    showJudicialVacations: true,
    showSchedules: true,
    showTasks: true,
  });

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

  // 任務優先級選項
  const taskPriorities = [
    { value: 'LOW', label: '低', color: 'default' },
    { value: 'MEDIUM', label: '中', color: 'blue' },
    { value: 'HIGH', label: '高', color: 'orange' },
    { value: 'URGENT', label: '緊急', color: 'red' }
  ];

  // 任務狀態選項
  const taskStatuses = [
    { value: 'PENDING', label: '待辦', color: 'orange' },
    { value: 'IN_PROGRESS', label: '進行中', color: 'blue' },
    { value: 'COMPLETED', label: '已完成', color: 'green' }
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

  // 日程優先級選項
  const schedulePriorities = [
    { value: 'LOW', label: '低', color: 'default' },
    { value: 'MEDIUM', label: '中', color: 'blue' },
    { value: 'HIGH', label: '高', color: 'orange' },
    { value: 'URGENT', label: '緊急', color: 'red' }
  ];

  // === 日曆輔助函數 ===
  // 檢查指定日期是否為澳門假期
  const getHolidayForDate = (date: any) => {
    const dateStr = date.format('YYYY-MM-DD');
    const holiday = macauHolidays.find(holiday => {
      // 處理數據庫中的日期格式，提取日期部分
      const holidayDate = dayjs(holiday.date).format('YYYY-MM-DD');
      return holidayDate === dateStr;
    });
    return holiday;
  };

  // 檢查指定日期是否為司法假期
  const getJudicialVacationForDate = (date: any) => {
    const dateStr = date.format('YYYY-MM-DD');
    const vacation = judicialVacations.find(vacation => {
      // 處理數據庫中的日期格式，提取日期部分
      const startDate = dayjs(vacation.startDate).format('YYYY-MM-DD');
      const endDate = dayjs(vacation.endDate).format('YYYY-MM-DD');
      const currentDate = dateStr;
      
      const isInRange = currentDate >= startDate && currentDate <= endDate;
      
      // 調試信息（特別關注8月1日）
      if (currentDate === '2024-08-01' || currentDate === '2025-08-01') {
        console.log(`🔍 檢查司法假期 ${currentDate}:`, {
          vacation: vacation.name,
          startDate,
          endDate,
          isInRange
        });
      }
      
      return isInRange;
    });
    return vacation;
  };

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

  // 獲取澳門假期類型顯示文本
  const getHolidayTypeText = (type: string) => {
    switch (type) {
      case 'GENERAL_PUBLIC': return '一般公眾假期';
      case 'MANDATORY': return '強制性假日';
      case 'CIVIL_SERVANT_EXEMPT': return '公務員准豁免上班日';
      case 'CIVIL_SERVANT_MAKEUP': return '公務員補假日';
      default: return '假期';
    }
  };

  // === 數據獲取函數 ===
  // 獲取統計數據
  const fetchStats = async () => {
    setStatsLoading(true);
    try {
      const response = await api.getTimeManagementStats();
      setStats(response);
    } catch (error) {
      console.error('獲取統計數據失敗:', error);
    } finally {
      setStatsLoading(false);
    }
  };

  // 獲取用戶列表
  const fetchUsers = async () => {
    try {
      const response = await api.getUsers();
      const payload: any = (response as any)?.data?.users || (response as any)?.users || (Array.isArray(response) ? response : []);
      setUsers(payload);
    } catch (error) {
      console.error('獲取用戶列表失敗:', error);
    }
  };

  // 獲取案件列表
  const fetchCases = async () => {
    try {
      const response = await api.getCases();
      const payload: any = (response as any)?.data?.cases || (response as any)?.cases || (Array.isArray(response) ? response : []);
      setCases(payload);
    } catch (error) {
      console.error('獲取案件列表失敗:', error);
    }
  };

  // 獲取日程數據（保持現有邏輯）
  const fetchSchedules = async () => {
    setScheduleLoading(true);
    try {
      const currentYear = currentCalendarDate.year();
      const currentMonth = currentCalendarDate.month() + 1;
      
      const startDate = currentCalendarDate.startOf('month').subtract(1, 'month');
      const endDate = currentCalendarDate.endOf('month').add(1, 'month');
      
      const response = await api.getSchedules({
        startDate: startDate.format('YYYY-MM-DD'),
        endDate: endDate.format('YYYY-MM-DD'),
        page: schedulePagination.current,
        limit: schedulePagination.pageSize
      });
      
      setSchedules(response.schedules || []);
      setScheduleTotal(response.total || 0);
    } catch (error) {
      console.error('獲取日程失敗:', error);
    } finally {
      setScheduleLoading(false);
    }
  };

  // 獲取任務數據
  const fetchTasks = async () => {
    setTaskLoading(true);
    try {
      const params: any = {
        page: taskPagination.current,
        limit: taskPagination.pageSize
      };

      // 根據篩選條件添加參數
      if (taskFilter !== 'all') {
        const statusMap = {
          pending: 'PENDING',
          inProgress: 'IN_PROGRESS',
          completed: 'COMPLETED'
        };
        params.status = statusMap[taskFilter as keyof typeof statusMap];
      }

      const response = await api.getTasks(params);
      setTasks(response.tasks || []);
      setTaskTotal(response.total || 0);
    } catch (error) {
      console.error('獲取任務失敗:', error);
    } finally {
      setTaskLoading(false);
    }
  };

  // 獲取澳門假期數據（保持現有邏輯）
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
    } finally {
      setHolidayLoading(false);
    }
  };

  // 獲取司法假期數據（保持現有邏輯）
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
    } finally {
      setVacationLoading(false);
    }
  };

  // === 輔助函數 ===
  // 獲取日程類型標籤
  const getScheduleTypeTag = (type: string) => {
    const typeConfig = scheduleTypes.find(t => t.value === type) || scheduleTypes[0];
    return <Tag color={typeConfig.color}>{typeConfig.label}</Tag>;
  };

  // 獲取日程狀態標籤
  const getScheduleStatusTag = (status: string) => {
    const statusConfig = scheduleStatuses.find(s => s.value === status) || scheduleStatuses[0];
    return <Tag color={statusConfig.color}>{statusConfig.label}</Tag>;
  };

  // 獲取日程優先級標籤
  const getSchedulePriorityTag = (priority: string) => {
    const priorityConfig = schedulePriorities.find(p => p.value === priority) || schedulePriorities[0];
    return <Tag color={priorityConfig.color}>{priorityConfig.label}</Tag>;
  };

  // 日程表格列定義
  const scheduleColumns: ColumnsType<Schedule> = [
    {
      title: '標題',
      dataIndex: 'title',
      key: 'title',
      width: 200,
      ellipsis: true
    },
    {
      title: '時間',
      key: 'time',
      width: 180,
      render: (record: Schedule) => (
        <div>
          <div>{dayjs(record.startTime).format('YYYY-MM-DD')}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            {record.isAllDay ? '全天' : 
             `${dayjs(record.startTime).format('HH:mm')} - ${dayjs(record.endTime).format('HH:mm')}`}
          </div>
        </div>
      )
    },
    {
      title: '類型',
      dataIndex: 'type',
      key: 'type',
      width: 120,
      render: (type: string) => getScheduleTypeTag(type)
    },
    {
      title: '狀態',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => getScheduleStatusTag(status)
    },
    {
      title: '優先級',
      dataIndex: 'priority',
      key: 'priority',
      width: 80,
      render: (priority: string) => getSchedulePriorityTag(priority)
    },
    {
      title: '地點',
      dataIndex: 'location',
      key: 'location',
      width: 150,
      ellipsis: true,
      render: (location?: string) => location || '-'
    },
    {
      title: '創建者',
      key: 'createdBy',
      width: 100,
      render: (record: Schedule) => record.createdBy?.name || '-'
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

  // === 初始化和月份變化效果 ===
  useEffect(() => {
    fetchStats();
    fetchTasks();
    fetchUsers();
    fetchCases();
  }, [taskPagination.current, taskPagination.pageSize, taskFilter]);

  useEffect(() => {
    fetchSchedules();
    fetchMacauHolidays();
    fetchJudicialVacations();
  }, [currentCalendarDate, schedulePagination.current, schedulePagination.pageSize]);

  // 切換到上一個月
  const handlePrevMonth = () => {
    setCurrentCalendarDate(prev => prev.subtract(1, 'month'));
  };

  // 切換到下一個月
  const handleNextMonth = () => {
    setCurrentCalendarDate(prev => prev.add(1, 'month'));
  };

  // === 任務管理操作函數 ===
  const handleCreateTask = () => {
    setEditingTask(null);
    taskForm.resetFields();
    setIsTaskModalVisible(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    taskForm.setFieldsValue({
      ...task,
      dueDate: dayjs(task.dueDate)
    });
    setIsTaskModalVisible(true);
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await api.deleteTask(taskId);
      message.success('任務刪除成功');
      fetchTasks();
      fetchStats();
    } catch (error) {
      message.error('任務刪除失敗');
    }
  };

  const handleCompleteTask = async (taskId: string) => {
    try {
      await api.updateTask(taskId, { status: 'COMPLETED' });
      message.success('任務標記完成');
      fetchTasks();
      fetchStats();
    } catch (error) {
      message.error('操作失敗');
    }
  };

  const handleTaskModalOk = async () => {
    try {
      const values = await taskForm.validateFields();
      const formData = {
        ...values,
        dueDate: values.dueDate.toISOString()
      };

      if (editingTask) {
        await api.updateTask(editingTask.id, formData);
        message.success('任務更新成功');
      } else {
        await api.createTask(formData);
        message.success('任務創建成功');
      }

      setIsTaskModalVisible(false);
      fetchTasks();
      fetchStats();
    } catch (error) {
      message.error(editingTask ? '任務更新失敗' : '任務創建失敗');
    }
  };

  // 過濾任務列表
  const getFilteredTasks = () => {
    if (taskFilter === 'all') return tasks;
    const statusMap = {
      pending: 'PENDING',
      inProgress: 'IN_PROGRESS',
      completed: 'COMPLETED'
    };
    return tasks.filter(task => task.status === statusMap[taskFilter as keyof typeof statusMap]);
  };

  return (
    <div style={{ padding: 24 }}>
      <Title level={2}>
        <ClockCircleOutlined style={{ marginRight: 8 }} />
        時間管理
      </Title>

      {/* 統計面板 */}
      <StatisticsPanel stats={stats} loading={statsLoading} />

      {/* 日程管理區域 */}
      <Card
        title={
          <Space>
            <CalendarOutlined />
            日程管理
          </Space>
        }
        extra={
          <Space>
            <Button type="primary" icon={<PlusOutlined />}>
              新增日程
            </Button>
            <Radio.Group 
              value={currentView} 
              onChange={(e) => setCurrentView(e.target.value)}
            >
              <Radio.Button value="list">📋 列表</Radio.Button>
              <Radio.Button value="calendar">📅 日曆</Radio.Button>
            </Radio.Group>
          </Space>
        }
        style={{ marginBottom: 24 }}
      >
        {/* 日程內容區域 - 這裡可以根據需要實現完整的日程管理功能 */}
        {currentView === 'calendar' && (
          <>
            {/* 日曆顯示選項控制 */}
            <Card size="small" style={{ marginBottom: 16 }}>
              <Space wrap>
                <span>顯示選項：</span>
                <Checkbox 
                  checked={displayOptions.showHolidays}
                  onChange={(e) => setDisplayOptions(prev => ({...prev, showHolidays: e.target.checked}))}
                >
                  🎊 澳門假期
                </Checkbox>
                <Checkbox 
                  checked={displayOptions.showJudicialVacations}
                  onChange={(e) => setDisplayOptions(prev => ({...prev, showJudicialVacations: e.target.checked}))}
                >
                  🔵 司法假期
                </Checkbox>
                <Checkbox 
                  checked={displayOptions.showSchedules}
                  onChange={(e) => setDisplayOptions(prev => ({...prev, showSchedules: e.target.checked}))}
                >
                  📅 日程事項
                </Checkbox>
                <Checkbox 
                  checked={displayOptions.showTasks}
                  onChange={(e) => setDisplayOptions(prev => ({...prev, showTasks: e.target.checked}))}
                >
                  ✅ 任務
                </Checkbox>
              </Space>
            </Card>

            {/* 月份導航 */}
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <Space size="large">
                <Button icon={<LeftOutlined />} onClick={handlePrevMonth}>
                  上一個月
                </Button>
                <Select
                  value={currentCalendarDate.year()}
                  style={{ width: 100 }}
                  onChange={(year) => setCurrentCalendarDate(currentCalendarDate.year(year))}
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
                  value={currentCalendarDate.month() + 1}
                  style={{ width: 80 }}
                  onChange={(month) => setCurrentCalendarDate(currentCalendarDate.month(month - 1))}
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <Option key={i + 1} value={i + 1}>
                      {i + 1}月
                    </Option>
                  ))}
                </Select>
                <Button icon={<RightOutlined />} onClick={handleNextMonth}>
                  下一個月
                </Button>
              </Space>
            </div>

            {/* 完整的日曆組件 */}
            <Calendar
              value={currentCalendarDate}
              onChange={setCurrentCalendarDate}
              headerRender={() => null}
              dateCellRender={(value) => {
                const holiday = getHolidayForDate(value);
                const judicialVacation = getJudicialVacationForDate(value);
                
                // 獲取當日日程
                const schedulesForDay = schedules.filter(schedule => 
                  dayjs(schedule.startTime).format('YYYY-MM-DD') === value.format('YYYY-MM-DD')
                );

                // 獲取當日任務
                const tasksForDay = tasks.filter(task => 
                  dayjs(task.dueDate).format('YYYY-MM-DD') === value.format('YYYY-MM-DD')
                );

                return (
                  <div 
                    style={{ 
                      fontSize: '12px',
                      // 如果是司法假期，給整個日期方格添加淺藍色背景
                      backgroundColor: judicialVacation ? '#e6f7ff' : 'transparent',
                      borderRadius: judicialVacation ? '4px' : '0',
                      padding: '2px',
                      minHeight: '80px',
                      position: 'relative'
                    }}
                  >
                    {/* 司法假期標記 */}
                    {displayOptions.showJudicialVacations && judicialVacation && (
                      <Popover
                        content={
                          <div>
                            <div><strong>{judicialVacation.name}</strong></div>
                            {judicialVacation.nameEn && <div style={{ color: '#666' }}>{judicialVacation.nameEn}</div>}
                            <div style={{ color: '#666' }}>
                              類型: {getJudicialVacationTypeText(judicialVacation.type)}
                            </div>
                            <div style={{ color: '#666' }}>
                              期間: {dayjs(judicialVacation.startDate).format('MM-DD')} 至 {dayjs(judicialVacation.endDate).format('MM-DD')}
                            </div>
                          </div>
                        }
                        title="司法假期"
                      >
                        <div style={{ 
                          backgroundColor: '#1890ff', 
                          color: 'white', 
                          padding: '1px 4px', 
                          borderRadius: '2px',
                          fontSize: '10px',
                          marginBottom: '2px',
                          cursor: 'pointer'
                        }}>
                          司法假
                        </div>
                      </Popover>
                    )}

                    {/* 澳門假期標記 */}
                    {displayOptions.showHolidays && holiday && (
                      <Popover
                        content={
                          <div>
                            <div><strong>{holiday.name}</strong></div>
                            {holiday.nameEn && <div style={{ color: '#666' }}>{holiday.nameEn}</div>}
                            <div style={{ color: '#666' }}>
                              類型: {getHolidayTypeText(holiday.type)}
                            </div>
                          </div>
                        }
                        title="澳門假期"
                      >
                        <div style={{ 
                          backgroundColor: '#ff4d4f', 
                          color: 'white', 
                          padding: '1px 4px', 
                          borderRadius: '2px',
                          fontSize: '10px',
                          marginBottom: '2px',
                          cursor: 'pointer'
                        }}>
                          {holiday.name.length > 4 ? holiday.name.substring(0, 4) + '...' : holiday.name}
                        </div>
                      </Popover>
                    )}
                    
                    {/* 日程事項 */}
                    {displayOptions.showSchedules && schedulesForDay.map((schedule, index) => (
                      <div 
                        key={schedule.id}
                        style={{ 
                          backgroundColor: '#52c41a', 
                          color: 'white', 
                          padding: '1px 4px', 
                          borderRadius: '2px',
                          fontSize: '10px',
                          marginBottom: '2px',
                          cursor: 'pointer'
                        }}
                        onClick={() => {
                          // TODO: 實現日程詳情查看
                          console.log('查看日程:', schedule);
                        }}
                      >
                        📅 {schedule.title.length > 6 ? schedule.title.substring(0, 6) + '...' : schedule.title}
                      </div>
                    ))}

                    {/* 任務事項 */}
                    {displayOptions.showTasks && tasksForDay.map((task, index) => (
                      <div 
                        key={task.id}
                        style={{ 
                          backgroundColor: task.status === 'COMPLETED' ? '#52c41a' : 
                                          task.status === 'IN_PROGRESS' ? '#1890ff' : '#faad14',
                          color: 'white', 
                          padding: '1px 4px', 
                          borderRadius: '2px',
                          fontSize: '10px',
                          marginBottom: '2px',
                          cursor: 'pointer'
                        }}
                        onClick={() => {
                          // TODO: 實現任務詳情查看或編輯
                          handleEditTask(task);
                        }}
                      >
                        ✅ {task.title.length > 6 ? task.title.substring(0, 6) + '...' : task.title}
                      </div>
                    ))}
                  </div>
                );
              }}
              monthCellRender={(value) => {
                const monthHolidays = macauHolidays.filter(holiday => {
                  const holidayDate = dayjs(holiday.date);
                  return holidayDate.month() === value.month() && 
                         holidayDate.year() === value.year();
                });

                // 計算該月份的司法假期天數
                let judicialVacationDays = 0;
                const startOfMonth = value.startOf('month');
                const endOfMonth = value.endOf('month');

                judicialVacations.forEach(vacation => {
                  // 處理數據庫中的日期格式，提取日期部分
                  const vacationStart = dayjs(vacation.startDate).format('YYYY-MM-DD');
                  const vacationEnd = dayjs(vacation.endDate).format('YYYY-MM-DD');
                  
                  // 計算與該月份重疊的天數
                  const monthStart = startOfMonth.format('YYYY-MM-DD');
                  const monthEnd = endOfMonth.format('YYYY-MM-DD');
                  
                  // 計算重疊開始和結束日期
                  const overlapStart = vacationStart > monthStart ? vacationStart : monthStart;
                  const overlapEnd = vacationEnd < monthEnd ? vacationEnd : monthEnd;
                  
                  if (overlapStart <= overlapEnd) {
                    const startDay = dayjs(overlapStart);
                    const endDay = dayjs(overlapEnd);
                    judicialVacationDays += endDay.diff(startDay, 'days') + 1;
                  }
                });

                // 計算該月份的任務和日程數量
                const monthTasks = tasks.filter(task => 
                  dayjs(task.dueDate).month() === value.month() && 
                  dayjs(task.dueDate).year() === value.year()
                );

                const monthSchedules = schedules.filter(schedule => 
                  dayjs(schedule.startTime).month() === value.month() && 
                  dayjs(schedule.startTime).year() === value.year()
                );
                
                const hasHolidays = monthHolidays.length > 0;
                const hasJudicialVacations = judicialVacationDays > 0;
                const hasTasks = monthTasks.length > 0;
                const hasSchedules = monthSchedules.length > 0;

                if (hasHolidays || hasJudicialVacations || hasTasks || hasSchedules) {
                  return (
                    <div style={{ textAlign: 'center', fontSize: '11px' }}>
                      {hasHolidays && (
                        <div style={{ color: '#ff4d4f' }}>
                          🎊 {monthHolidays.length} 個假期
                        </div>
                      )}
                      {hasJudicialVacations && (
                        <div style={{ color: '#1890ff' }}>
                          🔵 {judicialVacationDays} 天司法假
                        </div>
                      )}
                      {hasSchedules && (
                        <div style={{ color: '#52c41a' }}>
                          📅 {monthSchedules.length} 個日程
                        </div>
                      )}
                      {hasTasks && (
                        <div style={{ color: '#faad14' }}>
                          ✅ {monthTasks.length} 個任務
                        </div>
                      )}
                    </div>
                  );
                }
                
                return null;
              }}
            />
          </>
        )}

        {currentView === 'list' && (
          <>
            {/* 搜索和篩選工具欄 */}
            <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Space>
                <Input.Search
                  placeholder="搜索日程..."
                  allowClear
                  style={{ width: 250 }}
                  onSearch={(value) => {
                    // 這裡可以實現搜索功能
                    console.log('搜索日程:', value);
                  }}
                />
              </Space>
              <Space>
                <Select
                  placeholder="日程類型"
                  allowClear
                  style={{ width: 120 }}
                  onChange={(value) => {
                    // 這裡可以實現類型篩選
                    console.log('篩選類型:', value);
                  }}
                >
                  {scheduleTypes.map(type => (
                    <Option key={type.value} value={type.value}>
                      {type.label}
                    </Option>
                  ))}
                </Select>
                <Select
                  placeholder="狀態"
                  allowClear
                  style={{ width: 100 }}
                  onChange={(value) => {
                    // 這裡可以實現狀態篩選
                    console.log('篩選狀態:', value);
                  }}
                >
                  {scheduleStatuses.map(status => (
                    <Option key={status.value} value={status.value}>
                      {status.label}
                    </Option>
                  ))}
                </Select>
              </Space>
            </div>

            {/* 日程列表表格 */}
            <Table
              columns={scheduleColumns}
              dataSource={schedules}
              rowKey="id"
              loading={scheduleLoading}
              pagination={{
                current: schedulePagination.current,
                pageSize: schedulePagination.pageSize,
                total: schedulePagination.total,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) => `第 ${range[0]}-${range[1]} 條，共 ${total} 條`,
                onChange: handleSchedulePageChange,
                onShowSizeChange: handleSchedulePageChange
              }}
              scroll={{ x: 1200 }}
            />
          </>
        )}
      </Card>

      {/* 分隔線 */}
      <Divider style={{ margin: '24px 0', borderColor: '#1890ff' }} />

      {/* 任務管理區域 */}
      <Card
        title={
          <Space>
            <CheckSquareOutlined />
            任務管理
          </Space>
        }
        extra={
          <Space>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleCreateTask}>
              新增任務
            </Button>
            <Radio.Group 
              value={taskView} 
              onChange={(e) => setTaskView(e.target.value)}
            >
              <Radio.Button value="list">📋 列表</Radio.Button>
              <Radio.Button value="kanban">📊 看板</Radio.Button>
            </Radio.Group>
          </Space>
        }
      >
        {/* 任務篩選器 */}
        <div style={{ marginBottom: 16 }}>
          <Space>
            <span>篩選：</span>
            <Radio.Group 
              value={taskFilter} 
              onChange={(e) => setTaskFilter(e.target.value)}
            >
              <Radio.Button value="all">全部</Radio.Button>
              <Radio.Button value="pending">待辦</Radio.Button>
              <Radio.Button value="inProgress">進行中</Radio.Button>
              <Radio.Button value="completed">已完成</Radio.Button>
            </Radio.Group>
          </Space>
        </div>

        {/* 任務內容區域 */}
        {taskView === 'list' && (
          <TaskList
            tasks={getFilteredTasks()}
            loading={taskLoading}
            onEdit={handleEditTask}
            onDelete={handleDeleteTask}
            onComplete={handleCompleteTask}
            pagination={{
              current: taskPagination.current,
              pageSize: taskPagination.pageSize,
              total: taskPagination.total,
              onChange: handleTaskPageChange
            }}
          />
        )}

        {taskView === 'kanban' && (
          <TaskKanban
            tasks={tasks}
            loading={taskLoading}
            onEdit={handleEditTask}
            onDelete={handleDeleteTask}
            onComplete={handleCompleteTask}
          />
        )}
      </Card>

      {/* 任務新增/編輯模態框 */}
      <Modal
        title={editingTask ? '編輯任務' : '新增任務'}
        open={isTaskModalVisible}
        onOk={handleTaskModalOk}
        onCancel={() => setIsTaskModalVisible(false)}
        width={600}
      >
        <Form
          form={taskForm}
          layout="vertical"
          initialValues={{
            priority: 'MEDIUM',
            status: 'PENDING'
          }}
        >
          <Form.Item
            label="任務標題"
            name="title"
            rules={[{ required: true, message: '請輸入任務標題' }]}
          >
            <Input placeholder="請輸入任務標題" />
          </Form.Item>

          <Form.Item
            label="任務描述"
            name="description"
          >
            <TextArea rows={3} placeholder="請輸入任務描述" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="截止日期"
                name="dueDate"
                rules={[{ required: true, message: '請選擇截止日期' }]}
              >
                <DatePicker
                  showTime
                  style={{ width: '100%' }}
                  placeholder="選擇截止日期"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="優先級"
                name="priority"
                rules={[{ required: true }]}
              >
                <Select placeholder="選擇優先級">
                  {taskPriorities.map(item => (
                    <Option key={item.value} value={item.value}>
                      <Tag color={item.color}>{item.label}</Tag>
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="狀態"
                name="status"
                rules={[{ required: true }]}
              >
                <Select placeholder="選擇狀態">
                  {taskStatuses.map(item => (
                    <Option key={item.value} value={item.value}>
                      <Tag color={item.color}>{item.label}</Tag>
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="指派對象"
                name="assignedToId"
                rules={[{ required: true, message: '請選擇指派對象' }]}
              >
                <Select placeholder="選擇指派對象">
                  {users.map(user => (
                    <Option key={user.id} value={user.id}>
                      {user.name} ({user.username})
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="關聯案件"
            name="caseId"
          >
            <Select placeholder="選擇關聯案件（可選）" allowClear>
              {cases.map(caseItem => (
                <Option key={caseItem.id} value={caseItem.id}>
                  {caseItem.name} ({caseItem.caseNumber})
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* 側欄導覽組件 */}
      <SidebarNavigation
        modules={navigationModules}
        categories={navigationCategories}
        defaultExpandedCategories={['management']}
      />
    </div>
  );
};

export default TimeManagement; 