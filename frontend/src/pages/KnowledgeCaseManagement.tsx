import React, { useState, useEffect } from 'react';
import {
  Card,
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
  Typography,
  Row,
  Col,
  Statistic,
  Tooltip,
  Badge,
  Timeline,
  Divider,
  Alert,
  Progress,
  Switch,
  InputNumber,
  DatePicker,
  Upload
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  SearchOutlined,
  FileTextOutlined,
  FolderOutlined,
  UserOutlined,
  CalendarOutlined,
  TagOutlined,
  DownloadOutlined,
  UploadOutlined,
  HistoryOutlined,
  StarOutlined,
  ShareAltOutlined,
  BookOutlined,
  TrophyOutlined,
  BulbOutlined
} from '@ant-design/icons';
import { usePaginationWithURL } from '../hooks/usePaginationWithURL';
import dayjs from 'dayjs';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { RangePicker } = DatePicker;

interface Case {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  status: 'active' | 'completed' | 'archived' | 'draft';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  successRate: number;
  winCount: number;
  totalCount: number;
  estimatedHours: number;
  actualHours: number;
  clientName: string;
  lawyerName: string;
  court: string;
  caseNumber: string;
  filingDate: string;
  closingDate?: string;
  outcome: string;
  notes: string;
  attachments: string[];
  createdAt: string;
  updatedAt: string;
  viewCount: number;
  rating: number;
  isPublic: boolean;
  isTemplate: boolean;
}

const KnowledgeCaseManagement: React.FC = () => {
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [editingCase, setEditingCase] = useState<Case | null>(null);
  const [viewingCase, setViewingCase] = useState<Case | null>(null);
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string[]>([]);
  const [selectedPriority, setSelectedPriority] = useState<string[]>([]);
  
  const { pagination, handlePageChange, setTotal } = usePaginationWithURL();

  // 模擬案例數據
  const mockCases: Case[] = [
    {
      id: '1',
      title: '商業合同糾紛案',
      description: '涉及大型企業間商業合同違約的複雜糾紛案件',
      category: '商業法',
      tags: ['合同糾紛', '違約賠償', '商業法'],
      status: 'active',
      priority: 'high',
      difficulty: 'hard',
      successRate: 85,
      winCount: 17,
      totalCount: 20,
      estimatedHours: 120,
      actualHours: 135,
      clientName: 'ABC科技有限公司',
      lawyerName: '張律師',
      court: '台北地方法院',
      caseNumber: '2024-商-001',
      filingDate: '2024-01-15',
      outcome: '勝訴',
      notes: '關鍵證據充分，客戶配合度高',
      attachments: ['合同文件.pdf', '證據清單.xlsx', '判決書.pdf'],
      createdAt: '2024-01-10',
      updatedAt: '2024-01-25',
      viewCount: 156,
      rating: 4.8,
      isPublic: true,
      isTemplate: false
    },
    {
      id: '2',
      title: '勞動爭議仲裁案',
      description: '員工與公司間的勞動合同爭議，涉及加班費計算',
      category: '勞動法',
      tags: ['勞動爭議', '加班費', '勞動合同'],
      status: 'active',
      priority: 'medium',
      difficulty: 'medium',
      successRate: 92,
      winCount: 23,
      totalCount: 25,
      estimatedHours: 60,
      actualHours: 58,
      clientName: '李小明',
      lawyerName: '王律師',
      court: '台北市勞動局',
      caseNumber: '2024-勞-002',
      filingDate: '2024-02-01',
      outcome: '勝訴',
      notes: '證據確鑿，法規適用明確',
      attachments: ['勞動合同.pdf', '工資單.xlsx', '仲裁決定書.pdf'],
      createdAt: '2024-01-28',
      updatedAt: '2024-02-10',
      viewCount: 89,
      rating: 4.6,
      isPublic: true,
      isTemplate: true
    },
    {
      id: '3',
      title: '不動產繼承糾紛',
      description: '多子女間的不動產繼承分配糾紛',
      category: '繼承法',
      tags: ['繼承糾紛', '不動產', '遺產分配'],
      status: 'archived',
      priority: 'low',
      difficulty: 'easy',
      successRate: 78,
      winCount: 7,
      totalCount: 9,
      estimatedHours: 40,
      actualHours: 42,
      clientName: '陳家三兄妹',
      lawyerName: '林律師',
      court: '新北地方法院',
      caseNumber: '2023-繼-003',
      filingDate: '2023-11-10',
      closingDate: '2024-01-20',
      outcome: '調解成功',
      notes: '通過調解達成協議，各方滿意',
      attachments: ['遺囑.pdf', '不動產證明.pdf', '調解書.pdf'],
      createdAt: '2023-11-05',
      updatedAt: '2024-01-20',
      viewCount: 67,
      rating: 4.4,
      isPublic: false,
      isTemplate: false
    }
  ];

  useEffect(() => {
    setCases(mockCases);
    setTotal(mockCases.length);
  }, []);

  const handleAdd = () => {
    setEditingCase(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: Case) => {
    setEditingCase(record);
    form.setFieldsValue({
      ...record,
      filingDate: record.filingDate ? dayjs(record.filingDate) : undefined,
      closingDate: record.closingDate ? dayjs(record.closingDate) : undefined
    });
    setModalVisible(true);
  };

  const handleView = (record: Case) => {
    setViewingCase(record);
    setViewModalVisible(true);
  };

  const handleDelete = (id: string) => {
    setCases(cases.filter(c => c.id !== id));
    message.success('案例刪除成功');
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      const formattedValues = {
        ...values,
        filingDate: values.filingDate?.format('YYYY-MM-DD'),
        closingDate: values.closingDate?.format('YYYY-MM-DD'),
        id: editingCase?.id || Date.now().toString(),
        createdAt: editingCase?.createdAt || new Date().toISOString().split('T')[0],
        updatedAt: new Date().toISOString().split('T')[0],
        viewCount: editingCase?.viewCount || 0,
        rating: editingCase?.rating || 0
      };

      if (editingCase) {
        setCases(cases.map(c => c.id === editingCase.id ? formattedValues : c));
        message.success('案例更新成功');
      } else {
        setCases([...cases, formattedValues]);
        message.success('案例創建成功');
      }
      
      setModalVisible(false);
      form.resetFields();
    } catch (error) {
      console.error('表單驗證失敗:', error);
    }
  };

  const columns = [
    {
      title: '案例標題',
      dataIndex: 'title',
      key: 'title',
      width: '20%',
      render: (text: string, record: Case) => (
        <div>
          <div style={{ fontWeight: 'bold', marginBottom: 4 }}>
            {text}
            {record.isTemplate && <Tag color="blue" style={{ marginLeft: 8 }}>模板</Tag>}
          </div>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {record.caseNumber}
          </Text>
        </div>
      )
    },
    {
      title: '分類',
      dataIndex: 'category',
      key: 'category',
      width: '10%',
      render: (category: string) => (
        <Tag color="green" icon={<FolderOutlined />}>
          {category}
        </Tag>
      )
    },
    {
      title: '狀態',
      dataIndex: 'status',
      key: 'status',
      width: '8%',
      render: (status: string) => {
        const statusConfig = {
          active: { color: 'green', text: '進行中' },
          archived: { color: 'gray', text: '已歸檔' },
          draft: { color: 'orange', text: '草稿' },
          completed: { color: 'blue', text: '已完成' }
        };
        const config = statusConfig[status as keyof typeof statusConfig];
        return <Tag color={config.color}>{config.text}</Tag>;
      }
    },
    {
      title: '優先級',
      dataIndex: 'priority',
      key: 'priority',
      width: '8%',
      render: (priority: string) => {
        const priorityConfig = {
          urgent: { color: 'red', text: '緊急' },
          high: { color: 'orange', text: '高' },
          medium: { color: 'blue', text: '中' },
          low: { color: 'green', text: '低' }
        };
        const config = priorityConfig[priority as keyof typeof priorityConfig];
        return <Tag color={config.color}>{config.text}</Tag>;
      }
    },
    {
      title: '成功率',
      dataIndex: 'successRate',
      key: 'successRate',
      width: '10%',
      render: (rate: number) => (
        <div>
          <Progress 
            percent={rate} 
            size="small" 
            status={rate >= 80 ? 'success' : rate >= 60 ? 'normal' : 'exception'}
            showInfo={false}
          />
          <Text style={{ fontSize: '12px' }}>{rate}%</Text>
        </div>
      )
    },
    {
      title: '客戶',
      dataIndex: 'clientName',
      key: 'clientName',
      width: '12%',
      render: (name: string) => (
        <div>
          <UserOutlined style={{ marginRight: 4 }} />
          {name}
        </div>
      )
    },
    {
      title: '標籤',
      dataIndex: 'tags',
      key: 'tags',
      width: '15%',
      render: (tags: string[]) => (
        <Space wrap>
          {tags.map(tag => (
            <Tag key={tag} icon={<TagOutlined />}>{tag}</Tag>
          ))}
        </Space>
      )
    },
    {
      title: '操作',
      key: 'action',
      width: '12%',
      render: (_: any, record: Case) => (
        <Space size="small">
          <Tooltip title="查看詳情">
            <Button 
              type="text" 
              icon={<EyeOutlined />} 
              onClick={() => handleView(record)}
            />
          </Tooltip>
          <Tooltip title="編輯">
            <Button 
              type="text" 
              icon={<EditOutlined />} 
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Popconfirm
            title="確定要刪除這個案例嗎？"
            onConfirm={() => handleDelete(record.id)}
            okText="確定"
            cancelText="取消"
          >
            <Tooltip title="刪除">
              <Button 
                type="text" 
                danger 
                icon={<DeleteOutlined />}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      )
    }
  ];

  const filteredCases = cases.filter(c => {
    const matchesSearch = c.title.toLowerCase().includes(searchText.toLowerCase()) ||
                         c.description.toLowerCase().includes(searchText.toLowerCase()) ||
                         c.clientName.toLowerCase().includes(searchText.toLowerCase());
    const matchesStatus = selectedStatus.length === 0 || selectedStatus.includes(c.status);
    const matchesCategory = selectedCategory.length === 0 || selectedCategory.includes(c.category);
    const matchesPriority = selectedPriority.length === 0 || selectedPriority.includes(c.priority);
    
    return matchesSearch && matchesStatus && matchesCategory && matchesPriority;
  });

  const stats = {
    total: cases.length,
    active: cases.filter(c => c.status === 'active').length,
    archived: cases.filter(c => c.status === 'archived').length,
    draft: cases.filter(c => c.status === 'draft').length,
    templates: cases.filter(c => c.isTemplate).length,
    avgSuccessRate: cases.length > 0 ? Math.round(cases.reduce((sum, c) => sum + c.successRate, 0) / cases.length) : 0
  };

  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <div style={{ marginBottom: '24px' }}>
          <Title level={2} style={{ margin: 0 }}>
            <BookOutlined style={{ marginRight: 8 }} />
            知識案例管理
          </Title>
          <Text type="secondary">
            管理法律案例庫，包括案例分類、標籤、成功率和相關文檔
          </Text>
        </div>

        {/* 統計信息 */}
        <Row gutter={16} style={{ marginBottom: '24px' }}>
          <Col span={4}>
            <Statistic
              title="總案例數"
              value={stats.total}
              prefix={<BookOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Col>
          <Col span={4}>
            <Statistic
              title="進行中"
              value={stats.active}
              prefix={<BulbOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Col>
          <Col span={4}>
            <Statistic
              title="已歸檔"
              value={stats.archived}
              prefix={<FolderOutlined />}
              valueStyle={{ color: '#8c8c8c' }}
            />
          </Col>
          <Col span={4}>
            <Statistic
              title="模板案例"
              value={stats.templates}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Col>
          <Col span={4}>
            <Statistic
              title="平均成功率"
              value={stats.avgSuccessRate}
              suffix="%"
              prefix={<TrophyOutlined />}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Col>
          <Col span={4}>
            <Statistic
              title="總瀏覽量"
              value={cases.reduce((sum, c) => sum + c.viewCount, 0)}
              prefix={<EyeOutlined />}
              valueStyle={{ color: '#eb2f96' }}
            />
          </Col>
        </Row>

        {/* 搜索和篩選 */}
        <div style={{ marginBottom: '16px' }}>
          <Space wrap>
            <Input
              placeholder="搜索案例標題、描述或客戶名稱"
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 300 }}
            />
            <Select
              mode="multiple"
              placeholder="選擇狀態"
              value={selectedStatus}
              onChange={setSelectedStatus}
              style={{ width: 150 }}
              allowClear
            >
              <Select.Option value="active">進行中</Select.Option>
              <Select.Option value="archived">已歸檔</Select.Option>
              <Select.Option value="draft">草稿</Select.Option>
              <Select.Option value="completed">已完成</Select.Option>
            </Select>
            <Select
              mode="multiple"
              placeholder="選擇分類"
              value={selectedCategory}
              onChange={setSelectedCategory}
              style={{ width: 150 }}
              allowClear
            >
              <Select.Option value="商業法">商業法</Select.Option>
              <Select.Option value="勞動法">勞動法</Select.Option>
              <Select.Option value="繼承法">繼承法</Select.Option>
            </Select>
            <Select
              mode="multiple"
              placeholder="選擇優先級"
              value={selectedPriority}
              onChange={setSelectedPriority}
              style={{ width: 150 }}
              allowClear
            >
              <Select.Option value="urgent">緊急</Select.Option>
              <Select.Option value="high">高</Select.Option>
              <Select.Option value="medium">中</Select.Option>
              <Select.Option value="low">低</Select.Option>
            </Select>
            <Button 
              type="primary" 
              icon={<PlusOutlined />}
              onClick={handleAdd}
            >
              新增案例
            </Button>
          </Space>
        </div>

        {/* 案例表格 */}
        <Table
          columns={columns}
          dataSource={filteredCases}
          rowKey="id"
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            onChange: (page, size) => handlePageChange(page, size),
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `第 ${range[0]}-${range[1]} 條，共 ${total} 條`
          }}
          scroll={{ x: 1200 }}
        />

        {/* 新增/編輯案例模態框 */}
        <Modal
          title={editingCase ? '編輯案例' : '新增案例'}
          open={modalVisible}
          onCancel={() => setModalVisible(false)}
          onOk={handleModalOk}
          width={800}
          destroyOnHidden
        >
          <Form
            form={form}
            layout="vertical"
            initialValues={{
              status: 'active',
              priority: 'medium',
              difficulty: 'medium',
              isPublic: true,
              isTemplate: false
            }}
          >
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="title"
                  label="案例標題"
                  rules={[{ required: true, message: '請輸入案例標題' }]}
                >
                  <Input placeholder="請輸入案例標題" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="category"
                  label="案例類別"
                  rules={[{ required: true, message: '請選擇案例類別' }]}
                >
                  <Select placeholder="請選擇案例類別">
                    <Select.Option value="商業法">商業法</Select.Option>
                    <Select.Option value="勞動法">勞動法</Select.Option>
                    <Select.Option value="繼承法">繼承法</Select.Option>
                    <Select.Option value="民事訴訟">民事訴訟</Select.Option>
                    <Select.Option value="智慧財產權">智慧財產權</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="clientName"
                  label="客戶姓名"
                  rules={[{ required: true, message: '請輸入客戶姓名' }]}
                >
                  <Input placeholder="請輸入客戶姓名" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="lawyerName"
                  label="律師姓名"
                  rules={[{ required: true, message: '請輸入律師姓名' }]}
                >
                  <Input placeholder="請輸入律師姓名" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="court"
                  label="法院/機構"
                  rules={[{ required: true, message: '請輸入法院或機構名稱' }]}
                >
                  <Input placeholder="請輸入法院或機構名稱" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="caseNumber"
                  label="案號"
                  rules={[{ required: true, message: '請輸入案號' }]}
                >
                  <Input placeholder="請輸入案號" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="filingDate"
                  label="立案日期"
                  rules={[{ required: true, message: '請選擇立案日期' }]}
                >
                  <DatePicker style={{ width: '100%' }} placeholder="請選擇立案日期" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="closingDate"
                  label="結案日期"
                >
                  <DatePicker style={{ width: '100%' }} placeholder="請選擇結案日期" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  name="priority"
                  label="優先級"
                  rules={[{ required: true, message: '請選擇優先級' }]}
                >
                  <Select placeholder="請選擇優先級">
                    <Select.Option value="urgent">緊急</Select.Option>
                    <Select.Option value="high">高</Select.Option>
                    <Select.Option value="medium">中</Select.Option>
                    <Select.Option value="low">低</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="difficulty"
                  label="難度"
                  rules={[{ required: true, message: '請選擇難度' }]}
                >
                  <Select placeholder="請選擇難度">
                    <Select.Option value="easy">簡單</Select.Option>
                    <Select.Option value="medium">中等</Select.Option>
                    <Select.Option value="hard">困難</Select.Option>
                    <Select.Option value="expert">專家級</Select.Option>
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
                    <Select.Option value="active">進行中</Select.Option>
                    <Select.Option value="completed">已完成</Select.Option>
                    <Select.Option value="archived">已歸檔</Select.Option>
                    <Select.Option value="draft">草稿</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="estimatedHours"
                  label="預估工時"
                  rules={[{ required: true, message: '請輸入預估工時' }]}
                >
                  <InputNumber 
                    style={{ width: '100%' }} 
                    placeholder="請輸入預估工時" 
                    min={1}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="actualHours"
                  label="實際工時"
                >
                  <InputNumber 
                    style={{ width: '100%' }} 
                    placeholder="請輸入實際工時" 
                    min={1}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item
              name="description"
              label="案例描述"
              rules={[{ required: true, message: '請輸入案例描述' }]}
            >
              <TextArea 
                rows={4} 
                placeholder="請詳細描述案例情況、爭議焦點等" 
              />
            </Form.Item>

            <Form.Item
              name="outcome"
              label="案件結果"
            >
              <TextArea 
                rows={3} 
                placeholder="請輸入案件結果" 
              />
            </Form.Item>

            <Form.Item
              name="notes"
              label="備註"
            >
              <TextArea 
                rows={3} 
                placeholder="請輸入備註信息" 
              />
            </Form.Item>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="isPublic"
                  label="是否公開"
                  valuePropName="checked"
                >
                  <Switch />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="isTemplate"
                  label="是否為模板"
                  valuePropName="checked"
                >
                  <Switch />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </Modal>

        {/* 查看案例詳情模態框 */}
        <Modal
          title="案例詳情"
          open={viewModalVisible}
          onCancel={() => setViewModalVisible(false)}
          footer={[
            <Button key="close" onClick={() => setViewModalVisible(false)}>
              關閉
            </Button>,
            <Button 
              key="edit" 
              type="primary"
              onClick={() => {
                if (viewingCase) {
                  handleEdit(viewingCase);
                  setViewModalVisible(false);
                }
              }}
            >
              編輯
            </Button>
          ]}
          width={900}
          destroyOnHidden
        >
          {viewingCase && (
            <div className="space-y-6">
              {/* 基本信息 */}
              <div style={{ backgroundColor: '#fafafa', padding: '16px', borderRadius: '8px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '12px', color: '#262626' }}>基本信息</h3>
                <Row gutter={16}>
                  <Col span={12}>
                    <div style={{ marginBottom: '8px' }}>
                      <span style={{ color: '#8c8c8c', fontSize: '14px' }}>案例標題：</span>
                      <span style={{ fontWeight: '500' }}>{viewingCase.title}</span>
                    </div>
                  </Col>
                  <Col span={12}>
                    <div style={{ marginBottom: '8px' }}>
                      <span style={{ color: '#8c8c8c', fontSize: '14px' }}>案例類別：</span>
                      <span style={{ fontWeight: '500' }}>{viewingCase.category}</span>
                    </div>
                  </Col>
                  <Col span={12}>
                    <div style={{ marginBottom: '8px' }}>
                      <span style={{ color: '#8c8c8c', fontSize: '14px' }}>客戶姓名：</span>
                      <span style={{ fontWeight: '500' }}>{viewingCase.clientName}</span>
                    </div>
                  </Col>
                  <Col span={12}>
                    <div style={{ marginBottom: '8px' }}>
                      <span style={{ color: '#8c8c8c', fontSize: '14px' }}>律師姓名：</span>
                      <span style={{ fontWeight: '500' }}>{viewingCase.lawyerName}</span>
                    </div>
                  </Col>
                  <Col span={12}>
                    <div style={{ marginBottom: '8px' }}>
                      <span style={{ color: '#8c8c8c', fontSize: '14px' }}>法院/機構：</span>
                      <span style={{ fontWeight: '500' }}>{viewingCase.court}</span>
                    </div>
                  </Col>
                  <Col span={12}>
                    <div style={{ marginBottom: '8px' }}>
                      <span style={{ color: '#8c8c8c', fontSize: '14px' }}>案號：</span>
                      <span style={{ fontWeight: '500', fontFamily: 'monospace' }}>{viewingCase.caseNumber}</span>
                    </div>
                  </Col>
                </Row>
              </div>

              {/* 案例描述 */}
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '12px', color: '#262626' }}>案例描述</h3>
                <p style={{ color: '#595959', backgroundColor: 'white', padding: '12px', borderRadius: '4px', border: '1px solid #d9d9d9' }}>
                  {viewingCase.description}
                </p>
              </div>

              {/* 狀態和統計 */}
              <Row gutter={16}>
                <Col span={12}>
                  <div style={{ backgroundColor: '#fafafa', padding: '16px', borderRadius: '8px' }}>
                    <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '12px', color: '#262626' }}>狀態信息</h3>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ color: '#8c8c8c' }}>狀態：</span>
                      <Tag color={
                        viewingCase.status === 'active' ? 'green' : 
                        viewingCase.status === 'completed' ? 'blue' : 
                        viewingCase.status === 'archived' ? 'gray' : 'orange'
                      }>
                        {viewingCase.status === 'active' ? '進行中' : 
                         viewingCase.status === 'completed' ? '已完成' : 
                         viewingCase.status === 'archived' ? '已歸檔' : '草稿'}
                      </Tag>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ color: '#8c8c8c' }}>優先級：</span>
                      <Tag color={
                        viewingCase.priority === 'urgent' ? 'red' : 
                        viewingCase.priority === 'high' ? 'red' : 
                        viewingCase.priority === 'medium' ? 'orange' : 'green'
                      }>
                        {viewingCase.priority === 'urgent' ? '緊急' : 
                         viewingCase.priority === 'high' ? '高' : 
                         viewingCase.priority === 'medium' ? '中' : '低'}
                      </Tag>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ color: '#8c8c8c' }}>難度：</span>
                      <Tag color={
                        viewingCase.difficulty === 'easy' ? 'green' : 
                        viewingCase.difficulty === 'medium' ? 'orange' : 
                        viewingCase.difficulty === 'hard' ? 'red' : 'purple'
                      }>
                        {viewingCase.difficulty === 'easy' ? '簡單' : 
                         viewingCase.difficulty === 'medium' ? '中等' : 
                         viewingCase.difficulty === 'hard' ? '困難' : '專家級'}
                      </Tag>
                    </div>
                  </div>
                </Col>

                <Col span={12}>
                  <div style={{ backgroundColor: '#fafafa', padding: '16px', borderRadius: '8px' }}>
                    <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '12px', color: '#262626' }}>統計信息</h3>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ color: '#8c8c8c' }}>成功率：</span>
                      <span style={{ fontWeight: '600', color: '#52c41a' }}>{viewingCase.successRate}%</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ color: '#8c8c8c' }}>勝訴次數：</span>
                      <span style={{ fontWeight: '600' }}>{viewingCase.winCount}/{viewingCase.totalCount}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ color: '#8c8c8c' }}>預估工時：</span>
                      <span style={{ fontWeight: '600' }}>{viewingCase.estimatedHours}小時</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ color: '#8c8c8c' }}>實際工時：</span>
                      <span style={{ fontWeight: '600' }}>{viewingCase.actualHours || '未記錄'}小時</span>
                    </div>
                  </div>
                </Col>
              </Row>

              {/* 時間信息 */}
              <div style={{ backgroundColor: '#fafafa', padding: '16px', borderRadius: '8px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '12px', color: '#262626' }}>時間信息</h3>
                <Row gutter={16}>
                  <Col span={12}>
                    <div style={{ marginBottom: '8px' }}>
                      <span style={{ color: '#8c8c8c', fontSize: '14px' }}>立案日期：</span>
                      <span style={{ fontWeight: '500' }}>{viewingCase.filingDate}</span>
                    </div>
                  </Col>
                  <Col span={12}>
                    <div style={{ marginBottom: '8px' }}>
                      <span style={{ color: '#8c8c8c', fontSize: '14px' }}>結案日期：</span>
                      <span style={{ fontWeight: '500' }}>{viewingCase.closingDate || '未結案'}</span>
                    </div>
                  </Col>
                  <Col span={12}>
                    <div style={{ marginBottom: '8px' }}>
                      <span style={{ color: '#8c8c8c', fontSize: '14px' }}>創建時間：</span>
                      <span style={{ fontWeight: '500' }}>{viewingCase.createdAt}</span>
                    </div>
                  </Col>
                  <Col span={12}>
                    <div style={{ marginBottom: '8px' }}>
                      <span style={{ color: '#8c8c8c', fontSize: '14px' }}>更新時間：</span>
                      <span style={{ fontWeight: '500' }}>{viewingCase.updatedAt}</span>
                    </div>
                  </Col>
                </Row>
              </div>

              {/* 結果和備註 */}
              {viewingCase.outcome && (
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '12px', color: '#262626' }}>案件結果</h3>
                  <p style={{ color: '#595959', backgroundColor: 'white', padding: '12px', borderRadius: '4px', border: '1px solid #d9d9d9' }}>
                    {viewingCase.outcome}
                  </p>
                </div>
              )}

              {viewingCase.notes && (
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '12px', color: '#262626' }}>備註</h3>
                  <p style={{ color: '#595959', backgroundColor: 'white', padding: '12px', borderRadius: '4px', border: '1px solid #d9d9d9' }}>
                    {viewingCase.notes}
                  </p>
                </div>
              )}

              {/* 其他信息 */}
              <div style={{ backgroundColor: '#fafafa', padding: '16px', borderRadius: '8px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '12px', color: '#262626' }}>其他信息</h3>
                <Row gutter={16}>
                  <Col span={12}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ color: '#8c8c8c' }}>瀏覽次數：</span>
                      <span style={{ fontWeight: '600' }}>{viewingCase.viewCount}</span>
                    </div>
                  </Col>
                  <Col span={12}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ color: '#8c8c8c' }}>評分：</span>
                      <span style={{ fontWeight: '600' }}>{viewingCase.rating}/5.0</span>
                    </div>
                  </Col>
                  <Col span={12}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ color: '#8c8c8c' }}>是否公開：</span>
                      <Tag color={viewingCase.isPublic ? 'green' : 'red'}>
                        {viewingCase.isPublic ? '是' : '否'}
                      </Tag>
                    </div>
                  </Col>
                  <Col span={12}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ color: '#8c8c8c' }}>是否為模板：</span>
                      <Tag color={viewingCase.isTemplate ? 'green' : 'red'}>
                        {viewingCase.isTemplate ? '是' : '否'}
                      </Tag>
                    </div>
                  </Col>
                </Row>
              </div>
            </div>
          )}
        </Modal>
      </Card>
    </div>
  );
};

export default KnowledgeCaseManagement;
