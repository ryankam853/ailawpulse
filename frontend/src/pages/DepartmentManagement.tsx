/**
 * 部門管理頁面
 * 支持樹狀展示、創建、編輯、刪除部門等功能
 */

import React, { useState, useEffect } from 'react';
import {
  Card,
  Tree,
  Button,
  Modal,
  Form,
  Input,
  Switch,
  message,
  Space,
  Popconfirm,
  Tag,
  Spin,
  Row,
  Col,
  Statistic,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  TeamOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import type { DataNode } from 'antd/es/tree';
import { DepartmentTree, CreateDepartmentInput, UpdateDepartmentInput, DepartmentStats } from '../types/department';
import { departmentService } from '../services/departmentService';
import DepartmentSelect from '../components/DepartmentSelect';

const DepartmentManagement: React.FC = () => {
  const [treeData, setTreeData] = useState<DataNode[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<DepartmentTree | null>(null);
  const [stats, setStats] = useState<DepartmentStats | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchDepartmentTree();
    fetchStats();
  }, []);

  const fetchDepartmentTree = async () => {
    try {
      setLoading(true);
      const response = await departmentService.getDepartmentTree();
      
      if (response.success && response.data) {
        const formattedTree = formatTreeData(response.data);
        setTreeData(formattedTree);
      } else {
        message.error(response.error?.message || '獲取部門列表失敗');
      }
    } catch (error) {
      console.error('獲取部門樹失敗:', error);
      message.error('獲取部門列表失敗');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await departmentService.getDepartmentStats();
      if (response.success && response.data) {
        setStats(response.data);
      }
    } catch (error) {
      console.error('獲取統計失敗:', error);
    }
  };

  const formatTreeData = (departments: DepartmentTree[]): DataNode[] => {
    return departments.map(dept => ({
      title: (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Space>
            <span>{dept.name}</span>
            {dept.code && <Tag color="blue">{dept.code}</Tag>}
            {!dept.isActive && <Tag color="red">已停用</Tag>}
            <Tag color="green">
              <TeamOutlined /> {dept.userCount || 0}
            </Tag>
          </Space>
          <Space>
            <Button
              type="link"
              size="small"
              icon={<PlusOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                handleAdd(dept.id);
              }}
            >
              添加子部門
            </Button>
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                handleEdit(dept);
              }}
            />
            <Popconfirm
              title="確定要刪除此部門嗎？"
              description="刪除前請確保部門下沒有用戶和子部門"
              onConfirm={(e) => {
                e?.stopPropagation();
                handleDelete(dept.id);
              }}
              okText="確定"
              cancelText="取消"
            >
              <Button
                type="link"
                size="small"
                danger
                icon={<DeleteOutlined />}
                onClick={(e) => e.stopPropagation()}
              />
            </Popconfirm>
          </Space>
        </div>
      ),
      key: dept.id,
      children: dept.children && dept.children.length > 0 
        ? formatTreeData(dept.children) 
        : undefined,
    }));
  };

  const handleAdd = (parentId?: string) => {
    setEditingDepartment(null);
    form.resetFields();
    if (parentId) {
      form.setFieldsValue({ parentId });
    }
    setIsModalVisible(true);
  };

  const handleEdit = (department: DepartmentTree) => {
    setEditingDepartment(department);
    form.setFieldsValue({
      name: department.name,
      code: department.code,
      description: department.description,
      parentId: department.parentId,
      order: department.order,
      isActive: department.isActive,
    });
    setIsModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await departmentService.deleteDepartment(id);
      if (response.success) {
        message.success('部門刪除成功');
        fetchDepartmentTree();
        fetchStats();
      } else {
        message.error(response.error?.message || '刪除部門失敗');
      }
    } catch (error: any) {
      console.error('刪除部門失敗:', error);
      message.error(error.response?.data?.error?.message || '刪除部門失敗');
    }
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      
      if (editingDepartment) {
        // 更新部門
        const updateData: UpdateDepartmentInput = values;
        const response = await departmentService.updateDepartment(editingDepartment.id, updateData);
        
        if (response.success) {
          message.success('部門更新成功');
          setIsModalVisible(false);
          fetchDepartmentTree();
          fetchStats();
        } else {
          message.error(response.error?.message || '更新部門失敗');
        }
      } else {
        // 創建部門
        const createData: CreateDepartmentInput = values;
        const response = await departmentService.createDepartment(createData);
        
        if (response.success) {
          message.success('部門創建成功');
          setIsModalVisible(false);
          form.resetFields();
          fetchDepartmentTree();
          fetchStats();
        } else {
          message.error(response.error?.message || '創建部門失敗');
        }
      }
    } catch (error: any) {
      console.error('提交失敗:', error);
      if (error.response?.data?.error?.message) {
        message.error(error.response.data.error.message);
      } else if (error.errorFields) {
        message.error('請檢查表單輸入');
      } else {
        message.error('操作失敗');
      }
    }
  };

  const handleModalCancel = () => {
    setIsModalVisible(false);
    setEditingDepartment(null);
    form.resetFields();
  };

  return (
    <div style={{ padding: '24px' }}>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card>
            <Statistic 
              title="總部門數" 
              value={stats?.totalDepartments || 0}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic 
              title="活動部門" 
              value={stats?.activeDepartments || 0}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic 
              title="已停用" 
              value={stats?.inactiveDepartments || 0}
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic 
              title="總用戶數" 
              value={stats?.totalUsers || 0}
            />
          </Card>
        </Col>
      </Row>

      <Card
        title="部門組織架構"
        extra={
          <Space>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => handleAdd()}
            >
              添加頂級部門
            </Button>
            <Button
              icon={<ReloadOutlined />}
              onClick={() => {
                fetchDepartmentTree();
                fetchStats();
              }}
            >
              刷新
            </Button>
          </Space>
        }
      >
        <Spin spinning={loading}>
          {treeData.length > 0 ? (
            <Tree
              treeData={treeData}
              defaultExpandAll
              showLine
              style={{ marginTop: 16 }}
            />
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#999' }}>
              暫無部門數據，請點擊「添加頂級部門」開始創建
            </div>
          )}
        </Spin>
      </Card>

      <Modal
        title={editingDepartment ? '編輯部門' : '添加部門'}
        open={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
        width={600}
        okText="確定"
        cancelText="取消"
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            isActive: true,
            order: 0,
          }}
        >
          <Form.Item
            name="name"
            label="部門名稱"
            rules={[
              { required: true, message: '請輸入部門名稱' },
              { min: 2, max: 100, message: '部門名稱長度為2-100個字符' },
              { pattern: /^[\u4e00-\u9fa5a-zA-Z0-9\s]+$/, message: '部門名稱只能包含中文、英文、數字和空格' },
            ]}
          >
            <Input placeholder="請輸入部門名稱" />
          </Form.Item>

          <Form.Item
            name="code"
            label="部門代碼"
            rules={[
              { pattern: /^[A-Z0-9_]{2,20}$/, message: '部門代碼格式不正確（2-20位大寫字母、數字或下劃線）' },
            ]}
          >
            <Input placeholder="請輸入部門代碼（可選）" />
          </Form.Item>

          <Form.Item
            name="parentId"
            label="上級部門"
          >
            <DepartmentSelect placeholder="請選擇上級部門（不選則為頂級部門）" />
          </Form.Item>

          <Form.Item
            name="description"
            label="部門描述"
            rules={[
              { max: 500, message: '描述長度不能超過500個字符' },
            ]}
          >
            <Input.TextArea rows={3} placeholder="請輸入部門描述（可選）" />
          </Form.Item>

          <Form.Item
            name="order"
            label="排序"
            rules={[
              { type: 'number', min: 0, message: '排序必須為非負整數' },
            ]}
          >
            <Input type="number" placeholder="數字越小越靠前" />
          </Form.Item>

          {editingDepartment && (
            <Form.Item
              name="isActive"
              label="狀態"
              valuePropName="checked"
            >
              <Switch checkedChildren="啟用" unCheckedChildren="停用" />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default DepartmentManagement;

