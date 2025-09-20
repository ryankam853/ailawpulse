import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  DatePicker,
  Select,
  Switch,
  Popconfirm,
  message,
  Card,
  Statistic,
  Row,
  Col,
  Space,
  Tag,
  Divider,
  Tooltip,
  Alert
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  CopyOutlined,
  ClearOutlined,
  CalendarOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import api from '../services/api';
import type { JudicialVacation, JudicialVacationFormData, JudicialVacationStats } from '../types';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';

const { Option } = Select;
const { TextArea } = Input;
const { RangePicker } = DatePicker;

interface YearOption {
  year: number;
  count: number;
}

const JudicialVacationManagement: React.FC = () => {
  const [vacations, setVacations] = useState<JudicialVacation[]>([]);
  const [stats, setStats] = useState<JudicialVacationStats | null>(null);
  const [availableYears, setAvailableYears] = useState<YearOption[]>([]);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [copyModalVisible, setCopyModalVisible] = useState(false);
  const [editingVacation, setEditingVacation] = useState<JudicialVacation | null>(null);
  const [form] = Form.useForm();
  const [copyForm] = Form.useForm();

  // 司法假期類型選項
  const vacationTypes = [
    { value: 'CHRISTMAS_NEW_YEAR', label: '聖誕新年時段', color: 'red' },
    { value: 'LUNAR_NEW_YEAR', label: '農曆新年時段', color: 'orange' },
    { value: 'EASTER', label: '復活節時段', color: 'green' },
    { value: 'SUMMER', label: '夏季時段', color: 'blue' },
    { value: 'ANNUAL', label: '年度司法假期', color: 'purple' },
    { value: 'SPECIAL', label: '特殊司法假期', color: 'cyan' }
  ];

  // 獲取類型標籤顏色
  const getTypeColor = (type: string) => {
    return vacationTypes.find(t => t.value === type)?.color || 'default';
  };

  // 獲取類型中文名稱
  const getTypeName = (type: string) => {
    return vacationTypes.find(t => t.value === type)?.label || type;
  };

  // 載入司法假期數據
  const loadVacations = async () => {
    try {
      setLoading(true);
      const data = await api.getJudicialVacations({ year: selectedYear });
      setVacations(data);
    } catch (error) {
      console.error('載入司法假期失敗:', error);
      message.error('載入司法假期失敗');
    } finally {
      setLoading(false);
    }
  };

  // 載入統計數據
  const loadStats = async () => {
    try {
      const statsData = await api.getJudicialVacationStats();
      setStats(statsData);
    } catch (error) {
      console.error('載入統計數據失敗:', error);
    }
  };

  // 載入可用年份
  const loadAvailableYears = async () => {
    try {
      const yearsData = await api.getAvailableVacationYears();
      setAvailableYears(yearsData);
      
      // 為未來年份添加選項（2026-2030）
      const currentYear = new Date().getFullYear();
      const futureYears = [];
      for (let year = currentYear; year <= currentYear + 10; year++) {
        if (!yearsData.find((y: YearOption) => y.year === year)) {
          futureYears.push({ year, count: 0 });
        }
      }
      setAvailableYears([...yearsData, ...futureYears].sort((a, b) => b.year - a.year));
    } catch (error) {
      console.error('載入年份列表失敗:', error);
    }
  };

  // 初始化數據
  const initializeVacations = async () => {
    try {
      const result = await api.initJudicialVacations();
      message.success(result.message);
      loadVacations();
      loadStats();
      loadAvailableYears();
    } catch (error) {
      console.error('初始化失敗:', error);
      message.error('初始化司法假期數據失敗');
    }
  };

  // 新增或更新司法假期
  const handleSubmit = async (values: JudicialVacationFormData) => {
    try {
      const submitData = {
        ...values,
        startDate: values.startDate,
        endDate: values.endDate,
        year: selectedYear
      };

      if (editingVacation) {
        await api.updateJudicialVacation(editingVacation.id, submitData);
        message.success('司法假期更新成功');
      } else {
        await api.createJudicialVacation(submitData);
        message.success('司法假期創建成功');
      }

      setModalVisible(false);
      setEditingVacation(null);
      form.resetFields();
      loadVacations();
      loadStats();
      loadAvailableYears();
    } catch (error: any) {
      console.error('操作失敗:', error);
      const errorMessage = error.response?.data?.message || '操作失敗';
      message.error(errorMessage);
    }
  };

  // 刪除司法假期
  const handleDelete = async (id: string) => {
    try {
      await api.deleteJudicialVacation(id);
      message.success('司法假期刪除成功');
      loadVacations();
      loadStats();
      loadAvailableYears();
    } catch (error) {
      console.error('刪除失敗:', error);
      message.error('刪除司法假期失敗');
    }
  };

  // 複製年份司法假期
  const handleCopyFromYear = async (values: { sourceYear: number; targetYear: number }) => {
    try {
      const result = await api.copyJudicialVacationsFromYear(values);
      message.success(result.message);
      setCopyModalVisible(false);
      copyForm.resetFields();
      loadVacations();
      loadStats();
      loadAvailableYears();
    } catch (error: any) {
      console.error('複製失敗:', error);
      const errorMessage = error.response?.data?.message || '複製司法假期失敗';
      message.error(errorMessage);
    }
  };

  // 清空年份司法假期
  const handleClearYear = async () => {
    try {
      const result = await api.clearYearJudicialVacations(selectedYear);
      message.success(result.message);
      loadVacations();
      loadStats();
      loadAvailableYears();
    } catch (error) {
      console.error('清空失敗:', error);
      message.error('清空年份司法假期失敗');
    }
  };

  // 編輯司法假期
  const handleEdit = (vacation: JudicialVacation) => {
    setEditingVacation(vacation);
    form.setFieldsValue({
      name: vacation.name,
      nameEn: vacation.nameEn,
      startDate: vacation.startDate,
      endDate: vacation.endDate,
      type: vacation.type,
      description: vacation.description,
      isActive: vacation.isActive
    });
    setModalVisible(true);
  };

  // 表格列定義
  const columns = [
    {
      title: '假期名稱',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: JudicialVacation) => (
        <div>
          <div style={{ fontWeight: 'bold' }}>{text}</div>
          {record.nameEn && <div style={{ color: '#666', fontSize: '12px' }}>{record.nameEn}</div>}
        </div>
      )
    },
    {
      title: '假期類型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => (
        <Tag color={getTypeColor(type)}>{getTypeName(type)}</Tag>
      )
    },
    {
      title: '開始日期',
      dataIndex: 'startDate',
      key: 'startDate',
      render: (date: string) => dayjs(date).format('YYYY-MM-DD')
    },
    {
      title: '結束日期',
      dataIndex: 'endDate',
      key: 'endDate',
      render: (date: string) => dayjs(date).format('YYYY-MM-DD')
    },
    {
      title: '天數',
      key: 'duration',
      render: (record: JudicialVacation) => {
        const start = dayjs(record.startDate);
        const end = dayjs(record.endDate);
        return end.diff(start, 'day') + 1;
      }
    },
    {
      title: '狀態',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'green' : 'red'}>
          {isActive ? '啟用' : '停用'}
        </Tag>
      )
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true
    },
    {
      title: '操作',
      key: 'actions',
      render: (record: JudicialVacation) => (
        <Space>
          <Tooltip title="編輯">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Popconfirm
            title="確定要刪除這個司法假期嗎？"
            onConfirm={() => handleDelete(record.id)}
            okText="確定"
            cancelText="取消"
          >
            <Tooltip title="刪除">
              <Button type="primary" danger size="small" icon={<DeleteOutlined />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      )
    }
  ];

  useEffect(() => {
    loadVacations();
    loadStats();
    loadAvailableYears();
  }, [selectedYear]);

  const selectedYearStats = vacations.length;

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1>司法假期管理</h1>
        <Alert
          message="司法假期說明"
          description="澳門司法假期包含四個主要時段：聖誕新年時段(12/22-1/3)、農曆新年時段(除夕至年初六)、復活節時段(復活節前星期日至復活節後星期一)、夏季時段(8/1-8/31)。"
          type="info"
          showIcon
          style={{ marginBottom: '16px' }}
        />
      </div>

      {/* 統計卡片 */}
      <Row gutter={16} style={{ marginBottom: '24px' }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="總司法假期數"
              value={stats?.totalVacations || 0}
              prefix={<CalendarOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="當年司法假期數"
              value={stats?.currentYearVacations || 0}
              prefix={<CalendarOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="已配置年份"
              value={availableYears.filter(y => y.count > 0).length}
              prefix={<CalendarOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="選擇年份司法假期數"
              value={selectedYearStats}
              prefix={<CalendarOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* 操作工具欄 */}
      <Row justify="space-between" style={{ marginBottom: '16px' }}>
        <Col>
          <Space>
            <span>年份：</span>
            <Select
              value={selectedYear}
              style={{ width: 120 }}
              onChange={setSelectedYear}
            >
              {availableYears.map(year => (
                <Option key={year.year} value={year.year}>
                  {year.year} {year.count > 0 && `(${year.count})`}
                </Option>
              ))}
            </Select>
          </Space>
        </Col>
        <Col>
          <Space>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                setEditingVacation(null);
                form.resetFields();
                setModalVisible(true);
              }}
            >
              新增司法假期
            </Button>
            <Button
              icon={<CopyOutlined />}
              onClick={() => setCopyModalVisible(true)}
            >
              複製年份
            </Button>
            {selectedYearStats > 0 && (
              <Popconfirm
                title={`確定要清空 ${selectedYear} 年的所有司法假期嗎？`}
                onConfirm={handleClearYear}
                okText="確定"
                cancelText="取消"
              >
                <Button icon={<ClearOutlined />} danger>
                  清空年份
                </Button>
              </Popconfirm>
            )}
            <Button
              icon={<ExclamationCircleOutlined />}
              onClick={initializeVacations}
            >
              初始化數據
            </Button>
          </Space>
        </Col>
      </Row>

      {/* 司法假期表格 */}
      <Table
        columns={columns}
        dataSource={vacations}
        rowKey="id"
        loading={loading}
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total) => `共 ${total} 條記錄`
        }}
      />

      {/* 新增/編輯司法假期模態框 */}
      <Modal
        title={editingVacation ? '編輯司法假期' : '新增司法假期'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingVacation(null);
          form.resetFields();
        }}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ isActive: true }}
        >
          <Form.Item
            name="name"
            label="假期名稱"
            rules={[{ required: true, message: '請輸入假期名稱' }]}
          >
            <Input placeholder="例如：聖誕新年司法假期" />
          </Form.Item>

          <Form.Item name="nameEn" label="英文名稱">
            <Input placeholder="例如：Christmas and New Year Judicial Vacation" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="startDate"
                label="開始日期"
                rules={[{ required: true, message: '請選擇開始日期' }]}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="endDate"
                label="結束日期"
                rules={[{ required: true, message: '請選擇結束日期' }]}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="type"
            label="假期類型"
            rules={[{ required: true, message: '請選擇假期類型' }]}
          >
            <Select placeholder="請選擇假期類型">
              {vacationTypes.map(type => (
                <Option key={type.value} value={type.value}>
                  <Tag color={type.color}>{type.label}</Tag>
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item name="description" label="描述">
            <TextArea
              rows={3}
              placeholder="請輸入司法假期的詳細描述"
            />
          </Form.Item>

          <Form.Item name="isActive" label="狀態" valuePropName="checked">
            <Switch checkedChildren="啟用" unCheckedChildren="停用" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingVacation ? '更新' : '創建'}
              </Button>
              <Button
                onClick={() => {
                  setModalVisible(false);
                  setEditingVacation(null);
                  form.resetFields();
                }}
              >
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 複製年份模態框 */}
      <Modal
        title="複製司法假期"
        open={copyModalVisible}
        onCancel={() => {
          setCopyModalVisible(false);
          copyForm.resetFields();
        }}
        footer={null}
      >
        <Form
          form={copyForm}
          layout="vertical"
          onFinish={handleCopyFromYear}
        >
          <Form.Item
            name="sourceYear"
            label="來源年份"
            rules={[{ required: true, message: '請選擇來源年份' }]}
          >
            <Select placeholder="選擇要複製的年份">
              {availableYears
                .filter(y => y.count > 0)
                .map(year => (
                  <Option key={year.year} value={year.year}>
                    {year.year} ({year.count} 個司法假期)
                  </Option>
                ))
              }
            </Select>
          </Form.Item>

          <Form.Item
            name="targetYear"
            label="目標年份"
            rules={[{ required: true, message: '請選擇目標年份' }]}
          >
            <Select placeholder="選擇要複製到的年份">
              {availableYears.map(year => (
                <Option key={year.year} value={year.year}>
                  {year.year} {year.count > 0 && `(已有 ${year.count} 個)`}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Alert
            message="複製說明"
            description="複製操作會將來源年份的所有司法假期複製到目標年份，保持月日不變，僅改變年份。如果目標年份已有司法假期，請先清空。"
            type="info"
            style={{ marginBottom: '16px' }}
          />

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                開始複製
              </Button>
              <Button
                onClick={() => {
                  setCopyModalVisible(false);
                  copyForm.resetFields();
                }}
              >
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 側欄導覽組件 */}
      <SidebarNavigation
        modules={navigationModules}
        categories={navigationCategories}
        defaultExpandedCategories={['system']}
      />
    </div>
  );
};

export default JudicialVacationManagement; 