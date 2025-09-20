import React, { useState } from 'react';
import { Form, Input, DatePicker, InputNumber, Button, message, Select } from 'antd';
import { useNavigate } from 'react-router-dom';
import { CaseWorkLog } from '../../types';
import { createWorkLog, updateWorkLog } from '../../services/workLogService';
import { useAuth } from '../../contexts/AuthContext';
import dayjs from 'dayjs';

interface CaseWorkLogFormProps {
  caseId: string;
  workLog?: CaseWorkLog | null;
  onSuccess: () => void;
}

const CaseWorkLogForm: React.FC<CaseWorkLogFormProps> = ({
  caseId,
  workLog,
  onSuccess
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (workLog) {
      form.setFieldsValue({
        ...workLog,
        workDate: dayjs(workLog.workDate)
      });
    }
  }, [workLog, form]);

  const handleSubmit = async (values: Partial<CaseWorkLog>) => {
    try {
      setLoading(true);
      const data = {
        ...values,
        workDate: (values.workDate && typeof values.workDate === 'object' && 'toISOString' in values.workDate)
          ? (values.workDate as any).toISOString()
          : values.workDate,
      };

      if (workLog) {
        await updateWorkLog(caseId, workLog.id, data);
        message.success('更新成功');
      } else {
        await createWorkLog(caseId, data);
        message.success('創建成功');
      }

      form.resetFields();
      onSuccess();
    } catch (error) {
      message.error(workLog ? '更新失敗' : '創建失敗');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleSubmit}
      initialValues={{
        workDate: dayjs(),
        hours: 1,
        type: '一般工作'
      }}
    >
      <Form.Item
        name="title"
        label="工作標題"
        rules={[{ required: true, message: '請輸入工作標題' }]}
      >
        <Input placeholder="請輸入工作標題" />
      </Form.Item>

      <Form.Item
        name="content"
        label="工作內容"
        rules={[{ required: true, message: '請輸入工作內容' }]}
      >
        <Input.TextArea
          placeholder="請輸入工作內容"
          rows={4}
        />
      </Form.Item>

      <Form.Item
        name="workDate"
        label="工作日期"
        rules={[{ required: true, message: '請選擇工作日期' }]}
      >
        <DatePicker
          style={{ width: '100%' }}
          format="YYYY-MM-DD"
        />
      </Form.Item>

      <Form.Item
        name="hours"
        label="工作時數"
        rules={[{ required: true, message: '請輸入工作時數' }]}
      >
        <InputNumber
          min={0.5}
          max={24}
          step={0.5}
          style={{ width: '100%' }}
          placeholder="請輸入工作時數"
        />
      </Form.Item>

      <Form.Item
        name="type"
        label="工作類型"
        rules={[{ required: true, message: '請選擇工作類型' }]}
      >
        <Select
          placeholder="請選擇工作類型"
          options={[
            { value: '一般工作', label: '一般工作' },
            { value: '客戶開會', label: '客戶開會' },
            { value: '訴訟程序', label: '訴訟程序' }
          ]}
        />
      </Form.Item>

      <Form.Item>
        <Button
          type="primary"
          htmlType="submit"
          loading={loading}
          block
        >
          {workLog ? '更新' : '創建'}
        </Button>
      </Form.Item>
    </Form>
  );
};

export default CaseWorkLogForm; 