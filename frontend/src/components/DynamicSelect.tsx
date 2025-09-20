import React, { useState, useEffect } from 'react';
import { Select, SelectProps } from 'antd';
import api from '../services/api';

interface DynamicOption {
  id: string;
  key: string;
  label: string;
  labelEn?: string;
  order: number;
  isDefault: boolean;
  description?: string;
}

interface DynamicSelectProps extends Omit<SelectProps, 'options' | 'children'> {
  category: string;
  placeholder?: string;
  allowClear?: boolean;
  showSearch?: boolean;
  disabled?: boolean;
  optionLabel?: 'label' | 'labelEn' | 'key';
  optionValue?: 'key' | 'id';
}

const DynamicSelect: React.FC<DynamicSelectProps> = ({
  category,
  placeholder,
  allowClear = true,
  showSearch = true,
  disabled = false,
  optionLabel = 'label',
  optionValue = 'key',
  ...props
}) => {
  const [options, setOptions] = useState<DynamicOption[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchOptions();
  }, [category]);

  const fetchOptions = async () => {
    try {
      setLoading(true);
      const response = await api.getSystemConfigs({
        category,
        page: 1,
        pageSize: 1000,
        isActive: true
      });
      
      const configOptions = response.configs.map((config: any) => ({
        id: config.id,
        key: config.key,
        label: config.label,
        labelEn: config.labelEn,
        order: config.order,
        isDefault: config.isDefault,
        description: config.description
      }));
      
      // 按順序排序
      configOptions.sort((a: DynamicOption, b: DynamicOption) => a.order - b.order);
      setOptions(configOptions);
    } catch (error) {
      console.error('獲取配置選項失敗:', error);
      setOptions([]);
    } finally {
      setLoading(false);
    }
  };

  const getOptionText = (option: DynamicOption): string => {
    switch (optionLabel) {
      case 'labelEn':
        return option.labelEn || option.label;
      case 'key':
        return option.key;
      default:
        return option.label;
    }
  };

  const getOptionValue = (option: DynamicOption): string => {
    return optionValue === 'id' ? option.id : option.key;
  };

  return (
    <Select
      loading={loading}
      placeholder={placeholder}
      allowClear={allowClear}
      showSearch={showSearch}
      disabled={disabled}
      filterOption={(input, option) => {
        const optionText = option?.children?.toString().toLowerCase() || '';
        return optionText.includes(input.toLowerCase());
      }}
      {...props}
    >
      {options.map((option) => (
        <Select.Option 
          key={option.id} 
          value={getOptionValue(option)}
          title={option.description}
        >
          {getOptionText(option)}
        </Select.Option>
      ))}
    </Select>
  );
};

export default DynamicSelect; 