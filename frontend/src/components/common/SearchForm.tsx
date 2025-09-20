import React from 'react';
import { Form, Input, Select, Button, Row, Col, Card, DatePicker } from 'antd';
import { SearchOutlined, ReloadOutlined } from '@ant-design/icons';
import styled from 'styled-components';
import dayjs from 'dayjs';

const { Search } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;

const SearchCard = styled(Card)`
  margin-bottom: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const SearchButton = styled(Button)`
  margin-right: 8px;
  border-radius: 6px;
`;

const ResetButton = styled(Button)`
  border-radius: 6px;
`;

export interface SearchField {
  key: string;
  label: string;
  type: 'input' | 'select' | 'date' | 'range' | 'textarea';
  placeholder?: string;
  options?: { label: string; value: any }[];
  span?: number;
  rules?: any[];
  allowClear?: boolean;
  showSearch?: boolean;
}

export interface SearchFormProps {
  fields: SearchField[];
  onSearch: (values: any) => void;
  onReset?: () => void;
  loading?: boolean;
  defaultValues?: Record<string, any>;
  showReset?: boolean;
  searchText?: string;
  resetText?: string;
}

export const SearchForm: React.FC<SearchFormProps> = ({
  fields,
  onSearch,
  onReset,
  loading = false,
  defaultValues = {},
  showReset = true,
  searchText = '搜索',
  resetText = '重置'
}) => {
  const [form] = Form.useForm();

  const handleReset = () => {
    form.resetFields();
    if (onReset) {
      onReset();
    }
  };

  const renderField = (field: SearchField) => {
    const { 
      key, 
      type, 
      placeholder, 
      options, 
      span = 6, 
      rules = [],
      allowClear = true,
      showSearch = false
    } = field;
    
    switch (type) {
      case 'input':
        return (
          <Col span={span} key={key}>
            <Form.Item name={key} label={field.label}>
              <Input 
                placeholder={placeholder || `請輸入${field.label}`}
                allowClear={allowClear}
              />
            </Form.Item>
          </Col>
        );
      case 'textarea':
        return (
          <Col span={span} key={key}>
            <Form.Item name={key} label={field.label}>
              <Input.TextArea 
                placeholder={placeholder || `請輸入${field.label}`}
                allowClear={allowClear}
                rows={3} 
              />
            </Form.Item>
          </Col>
        );
      case 'select':
        return (
          <Col span={span} key={key}>
            <Form.Item name={key} label={field.label}>
              <Select 
                placeholder={placeholder || `請選擇${field.label}`}
                allowClear={allowClear}
                showSearch={showSearch}
                filterOption={(input, option) => {
                  const label = option?.label;
                  if (typeof label === 'string') {
                    return label.toLowerCase().includes(input.toLowerCase());
                  }
                  return false;
                }}
              >
                {options?.map(option => (
                  <Option key={option.value} value={option.value} label={option.label}>
                    {option.label}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        );
      case 'date':
        return (
          <Col span={span} key={key}>
            <Form.Item name={key} label={field.label}>
              <DatePicker 
                style={{ width: '100%' }}
                format="YYYY-MM-DD"
                placeholder={placeholder || `請選擇${field.label}`}
                allowClear={allowClear}
              />
            </Form.Item>
          </Col>
        );
      case 'range':
        return (
          <Col span={span} key={key}>
            <Form.Item name={key} label={field.label}>
              <RangePicker 
                style={{ width: '100%' }}
                format="YYYY-MM-DD"
                placeholder={['開始日期', '結束日期']}
                allowClear={allowClear}
              />
            </Form.Item>
          </Col>
        );
      default:
        return null;
    }
  };

  return (
    <SearchCard>
      <Form
        form={form}
        layout="vertical"
        onFinish={onSearch}
        initialValues={defaultValues}
      >
        <Row gutter={16}>
          {fields.map(renderField)}
          <Col span={24} style={{ textAlign: 'right', marginTop: 16 }}>
            <SearchButton
              type="primary"
              htmlType="submit"
              icon={<SearchOutlined />}
              loading={loading}
            >
              {searchText}
            </SearchButton>
            {showReset && (
              <ResetButton
                onClick={handleReset}
                icon={<ReloadOutlined />}
              >
                {resetText}
              </ResetButton>
            )}
          </Col>
        </Row>
      </Form>
    </SearchCard>
  );
};

export default SearchForm;
