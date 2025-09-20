import { useState, useCallback } from 'react';
import { Form } from 'antd';

interface UseFormState<T = any> {
  initialValues: T;
  currentValues: T;
}

interface UseFormReturn<T = any> {
  form: any;
  initialValues: T;
  currentValues: T;
  setFormValues: (values: Partial<T>) => void;
  resetForm: () => void;
  updateForm: (values: Partial<T>) => void;
  getFormValues: () => T;
}

export function useForm<T = any>(initialValues: T = {} as T): UseFormReturn<T> {
  const [form] = Form.useForm();
  const [state, setState] = useState<UseFormState<T>>({
    initialValues,
    currentValues: initialValues,
  });

  const setFormValues = useCallback((values: Partial<T>) => {
    const newValues = { ...state.currentValues, ...values };
    setState(prev => ({
      ...prev,
      currentValues: newValues,
    }));
    form.setFieldsValue(values);
  }, [form, state.currentValues]);

  const resetForm = useCallback(() => {
    setState(prev => ({
      ...prev,
      currentValues: prev.initialValues,
    }));
    form.resetFields();
  }, [form, state.initialValues]);

  const updateForm = useCallback((values: Partial<T>) => {
    setState(prev => ({
      ...prev,
      currentValues: { ...prev.currentValues, ...values },
    }));
  }, []);

  const getFormValues = useCallback(() => {
    return state.currentValues;
  }, [state.currentValues]);

  return {
    form,
    initialValues: state.initialValues,
    currentValues: state.currentValues,
    setFormValues,
    resetForm,
    updateForm,
    getFormValues,
  };
}
