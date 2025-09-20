import React, { useState, useEffect } from 'react';
import {
  Modal,
  Table,
  Button,
  Form,
  Input,
  Select,
  DatePicker,
  message,
  Space,
  Tag,
  Typography,
  Popconfirm,
  Tooltip
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  PhoneOutlined,
  MailOutlined,
  CalendarOutlined
} from '@ant-design/icons';
import axios from 'axios';
import { ContactHistory } from '../../types';
import dayjs from 'dayjs';

const { TextArea } = Input;
const { Text } = Typography;
const { Option } = Select;

interface ContactHistoryModalProps {
  visible: boolean;
  businessCardId: string;
  businessCardName: string;
  onCancel: () => void;
}

const ContactHistoryModal: React.FC<ContactHistoryModalProps> = ({
  visible,
  businessCardId,
  businessCardName,
  onCancel
}) => {
  const [contactHistory, setContactHistory] = useState<ContactHistory[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingContact, setEditingContact] = useState<ContactHistory | null>(null);
  const [form] = Form.useForm();

  // 創建 API 實例
  const api = axios.create({
    baseURL: 'http://localhost:3000/api',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // 請求攔截器
  api.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // 獲取聯絡歷史
  const fetchContactHistory = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/business-cards/${businessCardId}/contacts`);
      setContactHistory(response.data);
    } catch (error) {
      message.error('獲取聯絡歷史失敗');
    } finally {
      setLoading(false);
    }
  };

  // 當模態框打開時獲取數據
  useEffect(() => {
    if (visible && businessCardId) {
      fetchContactHistory();
    }
  }, [visible, businessCardId]);

  // 打開新增/編輯模態框
  const showContactModal = (contact?: ContactHistory) => {
    setEditingContact(contact || null);
    if (contact) {
      form.setFieldsValue({
        ...contact,
        nextFollowUp: contact.nextFollowUp ? dayjs(contact.nextFollowUp) : undefined
      });
    } else {
      form.resetFields();
    }
    setModalVisible(true);
  };

  // 關閉聯絡模態框
  const handleContactCancel = () => {
    setModalVisible(false);
    setEditingContact(null);
    form.resetFields();
  };

  // 提交聯絡記錄
  const handleContactSubmit = async (values: any) => {
    try {
      const submitData = {
        ...values,
        nextFollowUp: values.nextFollowUp?.format('YYYY-MM-DD')
      };

      if (editingContact) {
        await api.put(`/business-cards/${businessCardId}/contacts/${editingContact.id}`, submitData);
        message.success('聯絡記錄更新成功');
      } else {
        await api.post(`/business-cards/${businessCardId}/contacts`, submitData);
        message.success('聯絡記錄創建成功');
      }
      handleContactCancel();
      fetchContactHistory();
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失敗');
    }
  };

  // 刪除聯絡記錄
  const handleDeleteContact = async (contactId: string) => {
    try {
      await api.delete(`/business-cards/${businessCardId}/contacts/${contactId}`);
      message.success('聯絡記錄刪除成功');
      fetchContactHistory();
    } catch (error: any) {
      message.error(error.response?.data?.message || '刪除失敗');
    }
  };

  // 聯絡類型選項
  const contactTypeOptions = [
    { value: 'MEETING', label: '會議', icon: <CalendarOutlined /> },
    { value: 'PHONE_CALL', label: '電話', icon: <PhoneOutlined /> },
    { value: 'EMAIL', label: '電子郵件', icon: <MailOutlined /> },
    { value: 'WEBSITE', label: '網站', icon: <CalendarOutlined /> },
    { value: 'SOCIAL_MEDIA', label: '社交媒體', icon: <CalendarOutlined /> },
    { value: 'OTHER', label: '其他', icon: <CalendarOutlined /> }
  ];

  // 聯絡方式選項
  const contactMethodOptions = [
    { value: 'IN_PERSON', label: '面對面' },
    { value: 'PHONE', label: '電話' },
    { value: 'VIDEO_CALL', label: '視訊' },
    { value: 'EMAIL', label: '電子郵件' },
    { value: 'MESSAGING', label: '即時訊息' },
    { value: 'OTHER', label: '其他' }
  ];

  // 表格列定義
  const columns = [
    {
      title: '聯絡類型',
      dataIndex: 'contactType',
      key: 'contactType',
      render: (type: string) => {
        const option = contactTypeOptions.find(opt => opt.value === type);
        return (
          <Space>
            {option?.icon}
            <Tag color="blue">{option?.label || type}</Tag>
          </Space>
        );
      }
    },
    {
      title: '聯絡方式',
      dataIndex: 'contactMethod',
      key: 'contactMethod',
      render: (method: string) => {
        const option = contactMethodOptions.find(opt => opt.value === method);
        return <Tag color="green">{option?.label || method}</Tag>;
      }
    },
    {
      title: '摘要',
      dataIndex: 'summary',
      key: 'summary',
      render: (text: string) => (
        <Text style={{ maxWidth: '200px' }} ellipsis={{ tooltip: text }}>
          {text}
        </Text>
      )
    },
    {
      title: '下次跟進',
      dataIndex: 'nextFollowUp',
      key: 'nextFollowUp',
      render: (date: string) => date ? new Date(date).toLocaleDateString() : '-'
    },
    {
      title: '記錄時間',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => new Date(date).toLocaleString()
    },
    {
      title: '記錄人',
      dataIndex: 'createdBy',
      key: 'createdBy',
      render: (user: any) => user?.name || '-'
    },
    {
      title: '操作',
      key: 'action',
      render: (record: ContactHistory) => (
        <Space>
          <Tooltip title="編輯">
            <Button 
              type="text" 
              icon={<EditOutlined />} 
              onClick={() => showContactModal(record)}
            />
          </Tooltip>
          <Popconfirm
            title="確定要刪除這條聯絡記錄嗎？"
            onConfirm={() => handleDeleteContact(record.id)}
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

  return (
    <>
      <Modal
        title={`聯絡歷史 - ${businessCardName}`}
        open={visible}
        onCancel={onCancel}
        footer={null}
        width={1200}
        style={{ top: 20 }}
      >
        <div style={{ marginBottom: '16px' }}>
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={() => showContactModal()}
          >
            新增聯絡記錄
          </Button>
        </div>

        <Table
          columns={columns}
          dataSource={contactHistory}
          rowKey="id"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => 
              `第 ${range[0]}-${range[1]} 條，共 ${total} 條`
          }}
        />
      </Modal>

      {/* 新增/編輯聯絡記錄模態框 */}
      <Modal
        title={editingContact ? '編輯聯絡記錄' : '新增聯絡記錄'}
        open={modalVisible}
        onCancel={handleContactCancel}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleContactSubmit}
        >
          <Form.Item
            name="contactType"
            label="聯絡類型"
            rules={[{ required: true, message: '請選擇聯絡類型' }]}
          >
            <Select placeholder="請選擇聯絡類型">
              {contactTypeOptions.map(option => (
                <Option key={option.value} value={option.value}>
                  <Space>
                    {option.icon}
                    {option.label}
                  </Space>
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="contactMethod"
            label="聯絡方式"
            rules={[{ required: true, message: '請選擇聯絡方式' }]}
          >
            <Select placeholder="請選擇聯絡方式">
              {contactMethodOptions.map(option => (
                <Option key={option.value} value={option.value}>
                  {option.label}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="summary"
            label="聯絡摘要"
            rules={[{ required: true, message: '請輸入聯絡摘要' }]}
          >
            <Input placeholder="請輸入聯絡摘要" />
          </Form.Item>

          <Form.Item
            name="notes"
            label="詳細記錄"
          >
            <TextArea 
              rows={4} 
              placeholder="請輸入詳細記錄" 
            />
          </Form.Item>

          <Form.Item
            name="nextFollowUp"
            label="下次跟進日期"
          >
            <DatePicker 
              style={{ width: '100%' }} 
              placeholder="請選擇下次跟進日期"
            />
          </Form.Item>

          <Form.Item style={{ textAlign: 'right', marginBottom: 0 }}>
            <Space>
              <Button onClick={handleContactCancel}>
                取消
              </Button>
              <Button type="primary" htmlType="submit">
                {editingContact ? '更新' : '創建'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default ContactHistoryModal; 