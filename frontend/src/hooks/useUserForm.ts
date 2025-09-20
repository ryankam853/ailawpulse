import { useState, useCallback } from 'react';
import { Form, message } from 'antd';
import { CreateUserInput, UpdateUserInput, UserModel, UserFormData, UserRole } from '../types/user';

interface UseUserFormProps {
  onSubmit: (values: CreateUserInput | UpdateUserInput) => Promise<boolean>;
}

export const useUserForm = ({ onSubmit }: UseUserFormProps) => {
  const [form] = Form.useForm<UserFormData>();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<UserModel | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const showModal = useCallback((user?: UserModel) => {
    if (user) {
      setEditingUser(user);
      // 轉換用戶數據為表單格式
      const formData: UserFormData = {
        username: user.username,
        password: '', // 編輯時密碼為空
        name: user.name,
        email: user.email || '',
        role: user.role,
        isLawyer: user.isLawyer || false,
        birthDate: user.birthDate ? new Date(user.birthDate).toISOString().split('T')[0] : undefined,
        contactAddress: user.contactAddress || '',
        phoneNumbers: user.phoneNumbers || [],
        idNumber: user.idNumber || '',
        idType: user.idType || ''
      };
      form.setFieldsValue(formData);
    } else {
      setEditingUser(null);
      form.resetFields();
      // 設置新用戶的默認值
      form.setFieldsValue({
        role: UserRole.STAFF,
        isLawyer: false,
        phoneNumbers: []
      });
    }
    setIsModalVisible(true);
  }, [form]);

  const hideModal = useCallback(() => {
    setIsModalVisible(false);
    setEditingUser(null);
    form.resetFields();
  }, [form]);

  const handleSubmit = useCallback(async (values: UserFormData) => {
    try {
      setSubmitting(true);
      
      // 轉換表單數據為 API 格式
      const submitData: CreateUserInput | UpdateUserInput = {
        username: values.username,
        name: values.name,
        email: values.email || undefined,
        role: values.role,
        isLawyer: values.isLawyer || false,
        birthDate: values.birthDate ? new Date(values.birthDate) : undefined,
        contactAddress: values.contactAddress || undefined,
        phoneNumbers: values.phoneNumbers && values.phoneNumbers.length > 0 
          ? values.phoneNumbers.filter(phone => phone && phone.trim()) 
          : undefined,
        idNumber: values.idNumber || undefined,
        idType: values.idType || undefined
      };

      // 如果是新建用戶，添加密碼
      if (!editingUser) {
        (submitData as CreateUserInput).password = values.password;
      } else if (values.password && values.password.trim()) {
        // 如果是編輯用戶且提供了新密碼
        (submitData as UpdateUserInput).password = values.password;
      }

      const success = await onSubmit(submitData);
      
      if (success) {
        hideModal();
      }
    } catch (error) {
      message.error('操作失敗');
      console.error('Form submission error:', error);
    } finally {
      setSubmitting(false);
    }
  }, [editingUser, hideModal, onSubmit]);

  const validateMessages = {
    required: '${label}不能為空',
    types: {
      email: '${label}格式不正確',
    },
    string: {
      min: '${label}至少需要${min}個字符',
      max: '${label}不能超過${max}個字符',
    },
  };

  const formRules = {
    username: [
      { required: true, message: '用戶名不能為空' },
      { min: 3, max: 20, message: '用戶名長度應為3-20個字符' },
      { pattern: /^[a-zA-Z0-9_]+$/, message: '用戶名只能包含字母、數字和下劃線' }
    ],
    password: editingUser 
      ? [
          { min: 6, message: '密碼至少需要6個字符' }
        ]
      : [
          { required: true, message: '密碼不能為空' },
          { min: 6, message: '密碼至少需要6個字符' }
        ],
    name: [
      { required: true, message: '姓名不能為空' },
      { max: 50, message: '姓名不能超過50個字符' }
    ],
    email: [
      { type: 'email' as const, message: '郵箱格式不正確' },
      { max: 255, message: '郵箱不能超過255個字符' }
    ],
    role: [
      { required: true, message: '請選擇角色' }
    ],
    idNumber: [
      { pattern: /^[a-zA-Z0-9]{8,12}$/, message: '身份證號格式不正確（8-12位字母或數字）' }
    ],
    contactAddress: [
      { max: 255, message: '聯繫地址不能超過255個字符' }
    ]
  };

  return {
    form,
    isModalVisible,
    editingUser,
    submitting,
    showModal,
    hideModal,
    handleSubmit,
    validateMessages,
    formRules
  };
};
