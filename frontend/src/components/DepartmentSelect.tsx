/**
 * 部門選擇器組件
 * 支持樹狀結構選擇部門
 */

import React, { useEffect, useState } from 'react';
import { TreeSelect, message } from 'antd';
import type { TreeSelectProps } from 'antd';
import { DepartmentTree } from '../types/department';
import { departmentService } from '../services/departmentService';

interface DepartmentSelectProps extends Omit<TreeSelectProps, 'treeData'> {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  allowClear?: boolean;
  showSearch?: boolean;
  disabled?: boolean;
  onlyActive?: boolean;
}

const DepartmentSelect: React.FC<DepartmentSelectProps> = ({
  value,
  onChange,
  placeholder = '請選擇部門',
  allowClear = true,
  showSearch = true,
  disabled = false,
  onlyActive = true,
  ...restProps
}) => {
  const [treeData, setTreeData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDepartmentTree();
  }, [onlyActive]);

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
    } catch (error: any) {
      console.error('獲取部門樹失敗:', error);
      message.error('獲取部門列表失敗');
    } finally {
      setLoading(false);
    }
  };

  const formatTreeData = (departments: DepartmentTree[]): any[] => {
    return departments.map(dept => ({
      title: dept.name,
      value: dept.id,
      key: dept.id,
      disabled: onlyActive ? !dept.isActive : false,
      children: dept.children && dept.children.length > 0 
        ? formatTreeData(dept.children) 
        : undefined,
    }));
  };

  return (
    <TreeSelect
      {...restProps}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      allowClear={allowClear}
      showSearch={showSearch}
      disabled={disabled}
      loading={loading}
      treeData={treeData}
      treeDefaultExpandAll
      style={{ width: '100%', ...restProps.style }}
      filterTreeNode={(input, treeNode: any) => 
        treeNode.title.toLowerCase().includes(input.toLowerCase())
      }
    />
  );
};

export default DepartmentSelect;

