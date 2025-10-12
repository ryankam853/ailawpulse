import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, AutoComplete, Space, Tag, Tooltip, DatePicker, Alert, Popconfirm, Row, Col, Descriptions, Divider } from 'antd';
import { EditOutlined, DeleteOutlined, SearchOutlined, InfoCircleOutlined } from '@ant-design/icons';
import api from '../services/api';
import type { Client } from '../types/index';
import type { CaseData } from '../types';
import type { components } from '../types/api';
type ApiUser = components['schemas']['User'];
type ApiCase = components['schemas']['Case'];
import styled from 'styled-components';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { formatDate } from '../utils/dateUtils';
import moment from 'moment';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import ClientInfoModal from '../components/ClientInfoModal';
import CaseWorkLogList from '../components/CaseWorkLog/CaseWorkLogList';
import DynamicSelect from '../components/DynamicSelect';

import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';
import { useAuth } from '../contexts/AuthContext';
import { ActionButtons, CommonActions } from '../components/common/ActionButtons';

const { Option } = Select;

interface StyledSelectProps {
  value?: string;
  isEditing?: boolean;
}

const StyledSelect = styled(Select)<StyledSelectProps>`
  .ant-select-selection-item {
    color: ${props => {
      if (!props.value) return 'rgba(0, 0, 0, 0.25)';
      if (props.isEditing) return 'rgba(255, 0, 0, 0.88)';
      return 'rgba(0, 0, 0, 0.25)';
    }} !important;
  }
`;

const WarningAlert = styled(Alert)`
  margin-bottom: 16px;
`;

const StyledModal = styled(Modal)`
  .ant-modal-body {
    max-height: 400px;
    overflow-y: auto;
  }
`;

const StyledTable = styled(Table<CaseData>)`
  .no-wrap-title {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  
  .ant-table-thead > tr > th {
    white-space: nowrap;
    background-color: #fafafa;
    font-weight: 500;
    text-align: center !important;
  }

  .ant-table-cell {
    padding: 8px 16px;
    text-align: center !important;
  }

  .ant-table-tbody > tr > td {
    padding: 8px 16px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-size: 13px;
    line-height: 1.4;
    text-align: center !important;
  }

  .ant-table-tbody > tr > td.ant-table-cell {
    max-width: 200px;
  }

  /* 特定欄位的字體大小調整 */
  .ant-table-tbody > tr > td:nth-child(3), /* 案件名稱 */
  .ant-table-tbody > tr > td:nth-child(7), /* 協辦人員 */
  .ant-table-tbody > tr > td:nth-child(8) { /* 合作律師 */
    font-size: 12px;
  }

  .ant-table-cell-ellipsis {
    max-width: none;
  }

  .ant-table-cell-content {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .ant-table-cell-fix-left,
  .ant-table-cell-fix-right {
    background: #fff;
  }

  /* Tag 組件的字體調整 */
  .ant-tag {
    font-size: 11px;
    margin: 1px 2px;
    padding: 1px 6px;
    line-height: 1.3;
  }

  /* 確保所有內容都居中 */
  .ant-table-thead > tr > th .ant-table-column-title {
    justify-content: center;
  }

  .ant-table-tbody > tr > td > * {
    display: flex;
    justify-content: center;
    align-items: center;
  }

  /* 特殊處理 Tooltip 和其他包裝元素 */
  .ant-tooltip-inner {
    text-align: left;
  }

  /* Button 和 Space 組件的居中 */
  .ant-space {
    justify-content: center;
  }
`;

const CaseManagement = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // 從 URL 參數初始化分頁狀態
  const initialPage = parseInt(searchParams.get('page') || '1');
  const initialPageSize = parseInt(searchParams.get('pageSize') || '10');
  
  const [cases, setCases] = useState<CaseData[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [lawyers, setLawyers] = useState<ApiUser[]>([]);

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [currentCase, setCurrentCase] = useState<CaseData | null>(null);
  const [form] = Form.useForm();
  const [deleteForm] = Form.useForm();
  const [editingCase, setEditingCase] = useState<CaseData | null>(null);
  const [currentUser, setCurrentUser] = useState<Partial<ApiUser> & Record<string, any> | null>(null);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [conflictWarning, setConflictWarning] = useState<{
    message: string;
    clientId: string;
    name: string;
    field: 'clientName' | 'opposingParty';
  } | null>(null);
  const [showClientInfo, setShowClientInfo] = useState(false);
  const [selectedOpposingParty, setSelectedOpposingParty] = useState<string>('');
  const [opposingPartyOptions, setOpposingPartyOptions] = useState<{ value: string; label: string }[]>([]);
  const [clientDetails, setClientDetails] = useState<Client | null>(null);
  const [conflictClients, setConflictClients] = useState<any[]>([]);
  const [showConflictConfirmation, setShowConflictConfirmation] = useState(false);
  const [isSamePerson, setIsSamePerson] = useState<boolean | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isClientInfoModalVisible, setIsClientInfoModalVisible] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [clientLoading, setClientLoading] = useState(false);
  const [caseLoading, setCaseLoading] = useState(false);
  const [isCaseDetailModalVisible, setIsCaseDetailModalVisible] = useState(false);
  const [caseDetailData, setCaseDetailData] = useState<CaseData | null>(null);
  const [searchText, setSearchText] = useState(searchParams.get('search') || '');
  
  // 分頁狀態
  const [pagination, setPagination] = useState({
    current: initialPage,
    pageSize: initialPageSize,
    total: 0
  });

  // 從用戶狀態獲取權限
  const getUserPermissions = () => {
    if (!user) return [];
    return [user.role];
  };

  // 獲取律師列表
  const fetchLawyers = async () => {
    try {
      const response: any = await api.getLawyers();
      console.log('API 返回的律師數據:', response);
      
      // 確保 lawyers 始終是數組
      const responseData = response.data || response;
      if (responseData && responseData.data && Array.isArray(responseData.data)) {
        setLawyers(responseData.data);
      } else if (responseData && Array.isArray(responseData)) {
        setLawyers(responseData);
      } else {
        console.warn('律師數據格式不正確:', responseData);
        setLawyers([]);
      }
    } catch (error) {
      console.error('獲取律師列表失敗:', error);
      message.error('獲取律師列表失敗');
      setLawyers([]); // 確保錯誤時設置為空數組
    }
  };

  // 獲取中介人列表


  useEffect(() => {
    fetchCases();
    fetchCurrentUser();
    fetchClients();
    fetchLawyers();

  }, []);

  // 監控 Modal 狀態變化，但不在這裡設置表單值（改用 Modal 的 afterOpenChange 回調）
  useEffect(() => {
    if (isModalVisible) {
      console.log('Modal 可見性變更 - editingCase:', editingCase ? '編輯模式' : '新增模式');
    }
  }, [editingCase, isModalVisible]);

  const fetchCurrentUser = async () => {
    try {
      const response = await api.getCurrentUser();
      if (response.data) {
        setCurrentUser(response.data);
        console.log('當前用戶資料:', response.data);
      }
    } catch (error) {
      console.error('獲取當前用戶信息失敗:', error);
    }
  };

  // 將 API 回傳正規化為頁面使用的 CaseData
  const toCaseData = useCallback((c: any): CaseData => {
    const apiCase = c as Partial<ApiCase>;
    const name = (c?.name ?? apiCase.title) as string;
    return {
      id: String(c?.id ?? ''),
      name: name || '',
      caseNumber: String(c?.caseNumber ?? ''),
      fileNumber: String(c?.fileNumber ?? ''),
      type: String(c?.type ?? apiCase.type ?? ''),
      status: String(c?.status ?? apiCase.status ?? ''),
      priority: String(c?.priority ?? ''),
      source: String(c?.source ?? ''),
      description: c?.description ?? (apiCase.description as any),
      startDate: String(c?.startDate ?? apiCase.filingDate ?? ''),
      expectedEndDate: c?.expectedEndDate ?? undefined,
      actualEndDate: c?.actualEndDate ?? undefined,
      lawyerId: String(c?.lawyerId ?? apiCase.assignedToId ?? ''),
      clientId: String(c?.clientId ?? apiCase.clientId ?? ''),
      opposingParty: c?.opposingParty,
      isOpposingPartyExistingClient: c?.isOpposingPartyExistingClient,
      opposingPartyClientId: c?.opposingPartyClientId,
      client: c?.client,
      lawyer: c?.lawyer,
      intermediary: c?.intermediary,
      coLawyers: c?.coLawyers,
      coLawyerIds: c?.coLawyerIds,
      externalLawyers: c?.externalLawyers,
      court: c?.court ?? (apiCase.courtName as any),
      judge: c?.judge,
      totalFee: c?.totalFee,
      paidAmount: c?.paidAmount,
      createdAt: c?.createdAt ?? (apiCase.createdAt as any),
      updatedAt: c?.updatedAt ?? (apiCase.updatedAt as any),
      createdBy: c?.createdBy,
      updatedBy: c?.updatedBy,
      _count: c?._count,
    };
  }, []);

  const fetchCases = async () => {
    try {
      setLoading(true);
      const response: any = await api.getCases({
        page: pagination.current,
        limit: pagination.pageSize,
        search: searchText
      });
      
      console.log('API 返回的案件數據:', response);
      
      // 確保 cases 始終是數組，根據實際後端返回結構處理
      // Axios 返回的響應對象中，實際數據在 response.data 中
      const responseData = response.data || response;
      
      if (responseData && responseData.cases && Array.isArray(responseData.cases)) {
        setCases((responseData.cases as any[]).map(toCaseData));
        setPagination(prev => ({
          ...prev,
          total: responseData.total || 0
        }));
      } else if (responseData && Array.isArray(responseData)) {
        // 如果是簡單數組格式
        setCases((responseData as any[]).map(toCaseData));
        setPagination(prev => ({
          ...prev,
          total: responseData.length
        }));
      } else {
        // 如果數據格式不正確，設置為空數組
        console.warn('API 返回的數據格式不正確:', responseData);
        setCases([]);
        setPagination(prev => ({
          ...prev,
          total: 0
        }));
      }
    } catch (error) {
      console.error('獲取案件列表失敗:', error);
      message.error('獲取案件列表失敗');
      // 確保在錯誤情況下 cases 是空數組
      setCases([]);
      setPagination(prev => ({
        ...prev,
        total: 0
      }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, [pagination.current, pagination.pageSize, searchText]);

  // 監聽 URL 變化
  useEffect(() => {
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '10');
    const search = searchParams.get('search') || '';
    
    setPagination(prev => ({
      ...prev,
      current: page,
      pageSize: pageSize
    }));
    setSearchText(search);
  }, [searchParams]);

  const fetchClients = async () => {
    try {
      const response: any = await api.getClients();
      console.log('API 返回的客戶數據:', response);
      
      // 處理多種可能的響應格式
      let clientsData: any[] = [];
      
      if (response) {
        // 檢查各種可能的數據結構
        if (Array.isArray(response)) {
          clientsData = response;
        } else if (response.data) {
          if (Array.isArray(response.data)) {
            clientsData = response.data;
          } else if (response.data.data && Array.isArray(response.data.data)) {
            clientsData = response.data.data;
          } else if (response.data.clients && Array.isArray(response.data.clients)) {
            clientsData = response.data.clients;
          }
        } else if (response.clients && Array.isArray(response.clients)) {
          clientsData = response.clients;
        }
      }
      
      console.log('處理後的客戶數據:', clientsData);
      setClients(clientsData);
    } catch (error) {
      console.error('獲取客戶列表失敗:', error);
      message.error('獲取客戶列表失敗');
      setClients([]);
    }
  };

  const handleAddCase = () => {
    console.log('點擊新增案件');
    setEditingCase(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEdit = (record: CaseData) => {
    console.log('點擊編輯案件，案件資料:', record);
    console.log('點擊編輯案件，對方當事人:', record.opposingParty);
    
    setEditingCase(record);
    setIsModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    if (!id) return;
    try {
      await api.deleteCase(id);
      message.success('案件已刪除');
      fetchCases();
    } catch (error) {
      message.error('刪除案件失敗');
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      const values = await deleteForm.validateFields();
      if (!currentCase) return;
      setLoading(true);
      await api.deleteCase(currentCase.id);
      message.success('案件刪除成功');
      setIsDeleteModalVisible(false);
      deleteForm.resetFields();
      fetchCases();
    } catch (error) {
      console.error('刪除案件失敗:', error);
      message.error('刪除案件失敗');
    } finally {
      setLoading(false);
    }
  };

  const getUserDisplayName = (u: Partial<ApiUser> & Record<string, any>) => String((u as any)?.name || (u as any)?.username || '');
  const lawyerOptions = lawyers.map((lawyer: any) => ({
    value: lawyer?.id || lawyer?.username || getUserDisplayName(lawyer),
    label: getUserDisplayName(lawyer),
  }));

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      console.log('表單提交值:', values);
      
      const caseData = {
        ...values,
        startDate: values.startDate?.toISOString() || null,
        expectedEndDate: values.expectedEndDate?.toISOString() || null,
        actualEndDate: values.actualEndDate?.toISOString() || null,
        isOpposingPartyExistingClient: values.isOpposingPartyExistingClient || false,
        opposingPartyClientId: values.opposingPartyClientId || null,
        opposingParty: values.opposingParty || '',
        lawyerId: values.lawyerId,
        coLawyerIds: values.coLawyerIds || [],
        externalLawyers: values.externalLawyers || []
      };
      
      // 移除 undefined 值
      Object.keys(caseData).forEach(key => {
        if (caseData[key] === undefined) {
          delete caseData[key];
        }
      });
      
      console.log('發送到後端的資料:', caseData);
      
      if (editingCase) {
        const resp = await api.updateCase(editingCase.id, caseData);
        const payload: any = (resp as any)?.data?.case || (resp as any)?.data || resp;
        if (payload) {
          const updated = toCaseData(payload);
          setCases(prev => prev.map(c => (c.id === updated.id ? updated : c)));
        }
        message.success('案件更新成功');
      } else {
        const resp = await api.createCase(caseData);
        const payload: any = (resp as any)?.data?.case || (resp as any)?.data || resp;
        if (payload) {
          const created = toCaseData(payload);
          setCases(prev => [created, ...prev]);
        }
        message.success('案件建立成功');
      }
      
      setIsModalVisible(false);
      setEditingCase(null);
      // 最終仍刷新列表以確保與服務端一致
      fetchCases();
    } catch (error) {
      console.error('表單提交失敗:', error);
      message.error('表單提交失敗');
    }
  };

  const handleCancel = () => {
    console.log('取消編輯，關閉 Modal');
    setIsModalVisible(false);
    setEditingCase(null);
    setSelectedClientId('');
    setIsEditing(false);
    // 延遲重置表單，確保 Modal 完全關閉後再重置
    setTimeout(() => {
      console.log('延遲重置表單');
      form.resetFields();
    }, 100);
  };

  const handleSearch = (value: string) => {
    console.log('搜尋客戶:', value);
  };

  const handleClientSelect = async (value: string) => {
    try {
      const response = await api.getClient(value);
      setSelectedClientId(value);
      form.setFieldsValue({ clientId: value });
      setClientDetails(response.data);
      setShowClientInfo(true);
    } catch (error) {
      message.error('獲取客戶詳情失敗');
    }
  };

  // 處理姓名輸入變更
  const handleNameChange = async (value: string, field: 'clientName' | 'opposingParty') => {
    console.log(`${field} 變更:`, value);
    if (!value) {
      setOpposingPartyOptions([]);
      return;
    }

    // 如果輸入長度小於2個字符，不進行搜尋
    if (value.length < 2) {
      return;
    }

    try {
      const response = await api.searchClients(value);
      console.log('搜尋結果:', response);

      if (response && response.data) {
        // 檢查是否有匹配的客戶（完全匹配或部分匹配）
        const matchedClient = response.data.find((client: any) => {
          // 中文姓名匹配：
          // 1. 輸入長度必須大於等於2個字符
          // 2. 必須輸入到第二個字
          if (/[\u4e00-\u9fa5]/.test(value)) {
            const nameChars = client.name.split('');
            const inputChars = value.split('');
            return inputChars.length >= 2 && 
                   nameChars.slice(0, inputChars.length).join('') === value;
          }
          
          // 英文姓名匹配：
          // 1. 必須輸入到第二個空格之前
          // 2. 第二個單字必須完全匹配
          // 3. 最後一個單字允許部分比對
          const inputWords = value.trim().split(/\s+/);
          const nameWords = client.name.trim().split(/\s+/);
          
          if (inputWords.length >= 2 && nameWords.length >= 2) {
            return inputWords[0].toLowerCase() === nameWords[0].toLowerCase() &&
                   inputWords[1].toLowerCase() === nameWords[1].toLowerCase();
          }
          
          return false;
        });

        if (matchedClient) {
          console.log('找到匹配的客戶:', matchedClient);
          
          try {
            // 使用 Promise.all 同時獲取客戶詳情和關聯案件
            const [clientResponse, casesResponse] = await Promise.all([
              api.getClient(matchedClient.id),
              api.getClientRelatedCases(matchedClient.id)
            ]);

            console.log('客戶詳情 API 響應:', clientResponse);
            console.log('關聯案件 API 響應:', casesResponse);

            if (clientResponse && clientResponse.data) {
              // 使用原始客戶資料
              const clientWithCases = {
                ...clientResponse.data,
                relatedCases: casesResponse?.data || []
              };

              console.log('設置客戶詳情:', clientWithCases);
              
              // 一次性更新所有狀態
              setConflictWarning({
                clientId: matchedClient.id,
                name: value,
                message: `發現與現有客戶「${matchedClient.name}」姓名相似，是否為同一人？`,
                field: field
              });
              setClientDetails(clientWithCases);
              setShowClientInfo(true);
            }
          } catch (error) {
            console.error('獲取客戶詳情或關聯案件失敗:', error);
            message.error('獲取客戶詳情失敗');
          }
        } else {
          // 如果沒有找到匹配的客戶，直接設置對方當事人姓名
          form.setFieldsValue({
            opposingParty: value,
            isOpposingPartyExistingClient: false,
            opposingPartyClientId: null
          });
        }
      }
    } catch (error) {
      console.error('搜尋客戶失敗:', error);
      message.error('搜尋客戶失敗');
    }
  };

  // 確認是否為同一人
  const handleConfirmSamePerson = async () => {
    if (!clientDetails || !editingCase?.id) return;

    try {
      setClientLoading(true);
      
      // 更新案件，將對方當事人設為現有客戶
      const updateData = {
        opposingParty: clientDetails.name,
        isOpposingPartyExistingClient: true,
        opposingPartyClientId: clientDetails.id,
        // 保持其他字段不變
        name: form.getFieldValue('name'),
        type: form.getFieldValue('type'),
        status: form.getFieldValue('status'),
        startDate: form.getFieldValue('startDate'),
        priority: form.getFieldValue('priority'),
        lawyerId: form.getFieldValue('lawyerId'),
        clientId: form.getFieldValue('clientId'),
        // 添加案件關聯
        relatedCases: [{
          caseId: editingCase.id,
          relationshipType: 'OPPOSING_PARTY',
          clientId: clientDetails.id,
          clientName: clientDetails.name,
          caseName: form.getFieldValue('name'),
          role: 'OPPOSING_PARTY',
          status: 'ACTIVE',
          startDate: new Date().toISOString()
        }]
      };

      console.log('發送到後端的更新數據:', JSON.stringify(updateData, null, 2));
      
      // 更新案件
      const response = await api.updateCase(editingCase.id, updateData);
      console.log('更新案件成功:', response);

      // 等待一段時間確保後端處理完成
      await new Promise(resolve => setTimeout(resolve, 1000));

      message.success('已確認對方當事人身份');
      
      // 關閉客戶信息模態框
      setShowClientInfo(false);
      setClientDetails(null);
      setConflictWarning(null);
      setIsSamePerson(null);
      
      // 重新獲取案件列表和客戶列表
      await Promise.all([
        fetchCases(),
        fetchClients()
      ]);
    } catch (error: any) {
      console.error('確認對方當事人失敗:', error);
      if (error.response) {
        console.error('API 錯誤響應:', error.response.data);
        console.error('API 錯誤狀態:', error.response.status);
        message.error(`確認對方當事人失敗: ${error.response.data.error || error.response.data.message || '未知錯誤'}`);
      } else {
        message.error('確認對方當事人失敗，請稍後重試');
      }
    } finally {
      setClientLoading(false);
    }
  };

  const handleViewClient = async (clientId: string) => {
    try {
      setClientLoading(true);
      console.log('🔍 開始獲取客戶資料，ID:', clientId);
      
      // 同時獲取客戶基本資料和關聯案件
      const [clientResponse, casesResponse] = await Promise.all([
        api.getClient(clientId),
        api.getClientRelatedCases(clientId)
      ]);
      
      console.log('📋 原始客戶響應:', clientResponse);
      console.log('📋 原始案件響應:', casesResponse);
      
      // 處理不同的響應格式：有些 API 返回 {data: ...}，有些返回直接對象
      const clientInfo = clientResponse?.data || clientResponse;
      const casesInfo = casesResponse?.data || casesResponse;
      
      console.log('🔍 處理後的客戶資訊:', clientInfo);
      console.log('🔍 處理後的案件資訊:', casesInfo);
      
      // 合併客戶資料和關聯案件
      const clientData = {
        ...clientInfo,
        relatedCases: casesInfo  // 改用 relatedCases 而不是 cases
      };
      
      console.log('✅ 合併後的客戶資料:', clientData);
      
      setSelectedClient(clientData);
      console.log('🔧 設置 Modal 顯示狀態為 true');
      setIsClientInfoModalVisible(true);
      console.log('✅ 客戶詳情Modal應該顯示了');
    } catch (error) {
      console.error('❌ Error fetching client details:', error);
      message.error('獲取客戶資料失敗');
    } finally {
      setClientLoading(false);
    }
  };

  const handleViewClientInfo = useCallback((clientId: string) => {
    if (clientId) {
      handleViewClient(clientId);
    }
  }, [handleViewClient]);

  const renderClientInfoModal = () => {
    console.log('🎭 renderClientInfoModal 被調用');
    console.log('📊 selectedClient:', selectedClient);
    console.log('📋 selectedClient 詳細結構:', JSON.stringify(selectedClient, null, 2));
    console.log('👁️ isClientInfoModalVisible:', isClientInfoModalVisible);
    
    if (!selectedClient || !isClientInfoModalVisible) {
      console.log('❌ Modal 條件不滿足，返回 null');
      return null;
    }

    console.log('✅ Modal 條件滿足，開始渲染');
    console.log('🔍 客戶姓名:', selectedClient.name);
    console.log('🔍 客戶電話:', selectedClient.phone);
    console.log('🔍 客戶 memberNumber:', (selectedClient as any).memberNumber);
    console.log('🎭 Modal open 狀態:', isClientInfoModalVisible);
    return (
      <Modal
        title="客戶資料"
        open={isClientInfoModalVisible}
        onCancel={() => {
          console.log('🔒 關閉客戶詳情Modal');
          setIsClientInfoModalVisible(false);
        }}
        footer={null}
        width={800}
        zIndex={1002}
      >
        <div className="client-info">
          <div className="client-info-section">
            <h3>基本資料</h3>
            <Row gutter={16}>
              <Col span={12}>
                <p><strong>姓名：</strong>{selectedClient.name || '未設定'}</p>
                <p><strong>會員編號：</strong>{(selectedClient as any).memberNumber ? String((selectedClient as any).memberNumber).padStart(6, '0') : '未設定'}</p>
                <p><strong>電話：</strong>{selectedClient.phone || '未設定'}</p>
                <p><strong>電子郵件：</strong>{selectedClient.email || '未設定'}</p>
              </Col>
              <Col span={12}>
                <p><strong>性別：</strong>{(selectedClient as any).gender === 'MALE' ? '男' : (selectedClient as any).gender === 'FEMALE' ? '女' : '未設定'}</p>
                <p><strong>身分證號：</strong>{selectedClient.idNumber || '未設定'}</p>
                <p><strong>出生日期：</strong>{selectedClient.birthDate ? moment(selectedClient.birthDate).format('YYYY-MM-DD') : '未設定'}</p>
                <p><strong>地址：</strong>{selectedClient.address || '未設定'}</p>
              </Col>
            </Row>
          </div>

          <div className="client-info-section">
            <h3>相關案件</h3>
            <Table
              columns={[
                {
                  title: '案件編號',
                  dataIndex: 'caseNumber',
                  key: 'caseNumber',
                },
                {
                  title: '案件名稱',
                  dataIndex: 'name',
                  key: 'name',
                },
                {
                  title: '狀態',
                  dataIndex: 'status',
                  key: 'status',
                  render: (status: string) => (
                    <Tag color={getStatusColor(status)}>
                      {getStatusText(status)}
                    </Tag>
                  ),
                },
                {
                  title: '優先級',
                  dataIndex: 'priority',
                  key: 'priority',
                  render: (priority: string) => (
                    <Tag color={getPriorityColor(priority)}>
                      {getPriorityText(priority)}
                    </Tag>
                  ),
                },
              ]}
              dataSource={(selectedClient as any).relatedCases || []}
              rowKey="id"
              pagination={false}
            />
          </div>
        </div>
      </Modal>
    );
  };

  // 使用 useCallback 包裝 columns
  const columns = useMemo(() => [
    {
      title: '檔案編號',
      dataIndex: 'fileNumber',
      key: 'fileNumber',
      width: 120,
      render: (text: string) => text || '-'
    },
    {
      title: '案件名稱',
      dataIndex: 'name',
      key: 'name',
      width: 180,
      ellipsis: true
    },
    {
      title: '案件編號',
      dataIndex: 'caseNumber',
      key: 'caseNumber',
      width: 120
    },
    {
      title: '客戶',
      dataIndex: ['client', 'name'],
      key: 'clientName',
      width: 120,
      render: (text: string, record: any) => {
        return record.client?.name || '-';
      }
    },
    {
      title: '負責律師',
      dataIndex: ['lawyer', 'name'],
      key: 'lawyerName',
      width: 120,
      render: (text: string, record: any) => {
        return record.lawyer?.name || '-';
      }
    },
    {
      title: '案件狀態',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => {
        const statusMap: Record<string, { color: string; text: string }> = {
          ACTIVE: { color: 'green', text: '進行中' },
          PENDING: { color: 'orange', text: '待處理' },
          CLOSED: { color: 'red', text: '已結案' },
          ARCHIVED: { color: 'default', text: '已歸檔' },
          IN_PROGRESS: { color: 'blue', text: '處理中' },
          ON_HOLD: { color: 'purple', text: '暫停' }
        };
        const config = statusMap[status] || { color: 'default', text: status };
        return <Tag color={config.color}>{config.text}</Tag>;
      }
    },
    {
      title: '創建者',
      dataIndex: ['createdBy', 'name'],
      key: 'createdBy',
      width: 120,
      render: (text: string, record: any) => {
        return record.createdBy?.name || '系統';
      }
    },
    {
      title: '創建時間',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm')
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right' as const,
      render: (text: any, record: CaseData) => (
        <ActionButtons
          size="small"
          actions={[
            CommonActions.View(() => navigate(`/cases/${record.id}`)),
            CommonActions.Edit(() => handleEdit(record)),
            CommonActions.Delete(() => handleDelete(record.id), false, `確定要刪除案件「${record.name}」嗎？`)
          ]}
        />
      )
    }
  ], [handleViewClientInfo, clientLoading, handleEdit, handleDelete, navigate]);

  // 修改表單渲染，確保在新增和編輯時都能正確顯示
  // 準備表單初始值
  const getFormInitialValues = () => {
    if (editingCase) {
      // 處理協辦人員數據
      const coLawyerIds = (editingCase as any).coLawyers?.map((lawyer: any) => lawyer.id) || (editingCase as any).coLawyerIds || [];
      
      // 處理合作律師數據
      let externalLawyers = (editingCase as any).externalLawyers || [];
      if (typeof externalLawyers === 'string') {
        try {
          externalLawyers = JSON.parse(externalLawyers);
        } catch (e) {
          console.error('解析合作律師數據失敗:', e);
          externalLawyers = [];
        }
      }
      if (!Array.isArray(externalLawyers)) {
        externalLawyers = [];
      }
      
      // 過濾和解析合作律師數據
      console.log('🔍 過濾前的合作律師數據:', JSON.stringify(externalLawyers, null, 2));
      externalLawyers = externalLawyers.map((lawyer: any, index: number) => {
        // 如果律師數據是字符串，嘗試解析
        if (typeof lawyer === 'string') {
          try {
            console.log(`📋 解析律師字符串 ${index}:`, lawyer);
            lawyer = JSON.parse(lawyer);
            console.log(`✅ 解析成功 ${index}:`, lawyer);
          } catch (e) {
            console.log(`❌ 解析失敗 ${index}:`, e);
            return null;
          }
        }
        return lawyer;
      }).filter((lawyer: any, index: number) => {
        // 檢查是否有有效的姓名和事務所
        const isValid = lawyer && 
               typeof lawyer === 'object' && 
               lawyer.name && 
               typeof lawyer.name === 'string' && 
               lawyer.name.trim().length > 0 &&
               lawyer.firm &&
               typeof lawyer.firm === 'string' &&
               lawyer.firm.trim().length > 0;
        console.log(`🔍 合作律師 ${index}:`, lawyer, '是否有效:', isValid);
        return isValid;
      });
      
      console.log('✅ 過濾後的合作律師數據:', externalLawyers);
      
      const formInitialValues = {
        ...editingCase,
        startDate: editingCase.startDate ? moment(editingCase.startDate) : undefined,
        expectedEndDate: editingCase.expectedEndDate ? moment(editingCase.expectedEndDate) : undefined,
        actualEndDate: editingCase.actualEndDate ? moment(editingCase.actualEndDate) : undefined,
        isOpposingPartyExistingClient: editingCase.isOpposingPartyExistingClient || false,
        opposingPartyClientId: editingCase.opposingPartyClientId || null,
        opposingParty: editingCase.opposingParty || '',

        coLawyerIds: coLawyerIds,
        externalLawyers: externalLawyers
      };
      
      console.log('編輯模式 - FormInitialValues:', formInitialValues);
      console.log('編輯模式 - opposingParty 值:', formInitialValues.opposingParty);
      
      return formInitialValues;
    } else {
      return {
        status: 'ACTIVE',
        priority: 'MEDIUM',
        type: 'CIVIL',
        startDate: moment(),
        expectedEndDate: null,
        actualEndDate: null,
        isOpposingPartyExistingClient: false,
        opposingPartyClientId: null,
        coLawyerIds: [],
        externalLawyers: []
      };
    }
  };

  const renderForm = () => (
    <Form
      form={form}
      layout="vertical"
      preserve={false}
      initialValues={getFormInitialValues()}
      key={editingCase ? `form-${editingCase.id}` : 'form-new'}
    >
      <Row gutter={16} style={{ alignItems: 'flex-start' }}>
        {/* 左欄 */}
        <Col span={12}>
          <Form.Item
            name="name"
            label="案件名稱"
            rules={[{ required: true, message: '請輸入案件名稱' }]}
            style={{ marginBottom: 24 }}
          >
            <Input />
          </Form.Item>
          
          <Form.Item
            name="caseNumber"
            label="案件編號"
            rules={[{ required: true, message: '請輸入案件編號' }]}
            style={{ marginBottom: 24 }}
          >
            <Input />
          </Form.Item>
          
          <Form.Item
            name="fileNumber"
            label="檔案編號"
            rules={[{ required: true, message: '請輸入檔案編號' }]}
            style={{ marginBottom: 24 }}
          >
            <Input />
          </Form.Item>
          
          <Form.Item
            name="type"
            label="案件類型"
            rules={[{ required: true, message: '請選擇案件類型' }]}
            style={{ marginBottom: 24 }}
          >
            <DynamicSelect 
              category="CASE_TYPE"
              placeholder="請選擇案件類型"
            />
          </Form.Item>
          
          <Form.Item
            name="clientId"
            label="客戶"
            rules={[{ required: true, message: '請選擇客戶' }]}
            style={{ marginBottom: 24 }}
          >
            <Select
              showSearch
              placeholder="請選擇客戶（輸入姓名搜索）"
              optionFilterProp="children"
              onChange={handleClientSelect}
              filterOption={(input, option) => {
                if (!option?.children) return false;
                
                // 如果沒有輸入，顯示所有客戶
                if (!input || input.trim().length === 0) {
                  return true;
                }
                
                const name = String(option.children);
                const inputValue = input.toLowerCase().trim();
                const nameValue = name.toLowerCase();
                
                // 對於短輸入（1個字符），也進行基本匹配
                if (inputValue.length === 1) {
                  return nameValue.includes(inputValue);
                }
                
                // 中文姓名匹配：直接使用 includes 進行模糊匹配
                if (/[\u4e00-\u9fa5]/.test(inputValue)) {
                  return nameValue.includes(inputValue);
                }
                
                // 英文姓名匹配邏輯
                const inputWords = inputValue.split(/\s+/);
                const nameWords = nameValue.split(/\s+/);
                
                // 如果只輸入一個單詞，則進行部分匹配
                if (inputWords.length === 1) {
                  return nameWords.some(word => word.includes(inputWords[0]));
                }
                
                // 如果輸入多個單詞，則進行更嚴格的匹配
                return inputWords.every(inputWord => 
                  nameWords.some(nameWord => nameWord.includes(inputWord))
                );
              }}
              notFoundContent={clients.length === 0 ? "請先添加客戶" : "無匹配客戶，請檢查輸入"}
              loading={!clients.length}
            >
              {(Array.isArray(clients) ? clients : []).map(client => (
                <Option key={client.id} value={client.id}>
                  {client.name} ({(client as any).memberNumber ? String((client as any).memberNumber).padStart(6, '0') : 'N/A'})
                </Option>
              ))}
            </Select>
          </Form.Item>
          
          <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', marginBottom: 24 }}>
            <Form.Item
              name="opposingParty"
              label="對方當事人"
              style={{ flex: 1, marginBottom: 0 }}
            >
              <Input placeholder="請輸入對方當事人姓名（選填）" />
            </Form.Item>
            <Form.Item label=" " style={{ marginBottom: 0 }}>
              <Button
                type="primary"
                icon={<SearchOutlined />}
                onClick={handleCheckConflict}
                title="查詢利益衝突"
                size="small"
                style={{ 
                  minWidth: '32px',
                  padding: '0 6px'
                }}
              />
            </Form.Item>
          </div>
          
          <Form.Item
            name="court"
            label="法院"
            style={{ marginBottom: 24 }}
          >
            <Input />
          </Form.Item>
          
          <Form.Item
            name="judge"
            label="法官"
            style={{ marginBottom: 24 }}
          >
            <Input />
          </Form.Item>
          
          <Form.Item
            name="lawyerId"
            label="承辦律師"
            rules={[{ required: true, message: '請選擇承辦律師' }]}
            style={{ marginBottom: 24 }}
          >
            <Select
              placeholder="請選擇承辦律師"
              loading={!lawyers.length}
              showSearch
              optionFilterProp="label"
              filterOption={(input, option) => {
                const label = option?.label;
                if (typeof label === 'string') {
                  return label.toLowerCase().includes(input.toLowerCase());
                }
                return false;
              }}
            >
              {(Array.isArray(lawyers) ? lawyers : []).map((lawyer: any) => (
                <Option key={lawyer.id || lawyer.username} value={lawyer.id || lawyer.username} label={getUserDisplayName(lawyer)}>
                  {getUserDisplayName(lawyer)}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Col>
        
        {/* 右欄 */}
        <Col span={12}>
          <Form.Item
            name="status"
            label="案件狀態"
            rules={[{ required: true, message: '請選擇案件狀態' }]}
            style={{ marginBottom: 24 }}
          >
            <DynamicSelect 
              category="CASE_STATUS"
              placeholder="請選擇案件狀態"
            />
          </Form.Item>
          
          <Form.Item
            name="priority"
            label="優先級"
            rules={[{ required: true, message: '請選擇優先級' }]}
            style={{ marginBottom: 24 }}
          >
            <DynamicSelect 
              category="CASE_PRIORITY"
              placeholder="請選擇優先級"
            />
          </Form.Item>
          

          
          <Form.Item
            name="startDate"
            label="開始日期"
            rules={[{ required: true, message: '請選擇開始日期' }]}
            style={{ marginBottom: 24 }}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          
          <Form.Item
            name="expectedEndDate"
            label="預計結束日期"
            style={{ marginBottom: 24 }}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          
          <Form.Item
            name="actualEndDate"
            label="實際結束日期"
            style={{ marginBottom: 24 }}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>


        </Col>
      </Row>
      
      {/* 全寬欄位 */}
      <Form.Item
        name="description"
        label="案件描述"
      >
        <Input.TextArea rows={3} />
      </Form.Item>
      
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="coLawyerIds"
            label="協辦人員"
          >
            <Select
              mode="multiple"
              placeholder="請選擇協辦人員（可複選）"
              optionFilterProp="label"
              filterOption={(input, option) => {
                if (!option?.label) return false;
                return String(option.label).toLowerCase().includes(input.toLowerCase());
              }}
            >
              {lawyers
                .filter((lawyer: any) => (lawyer.id || lawyer.username) !== form.getFieldValue('lawyerId'))
                .map((lawyer: any) => (
                  <Option key={lawyer.id || lawyer.username} value={lawyer.id || lawyer.username} label={getUserDisplayName(lawyer)}>
                    {getUserDisplayName(lawyer)}
                  </Option>
                ))}
            </Select>
          </Form.Item>
        </Col>
        
        <Col span={12}>
          <Form.List name="externalLawyers">
            {(fields, { add, remove }) => {
              console.log('Form.List render - fields:', fields);
              console.log('Form.List render - fields 詳細:', JSON.stringify(fields, null, 2));
              const currentValues = form.getFieldsValue();
              console.log('Form.List render - externalLawyers 值:', currentValues.externalLawyers);
              console.log('Form.List render - externalLawyers 詳細:', JSON.stringify(currentValues.externalLawyers, null, 2));
              return (
              <div>
                <label style={{ fontWeight: 500, marginBottom: '8px', display: 'block' }}>合作律師（外部）</label>
                {fields.length === 0 && <div style={{ color: '#999', fontStyle: 'italic', marginBottom: '8px' }}>目前沒有合作律師</div>}
                {fields.map(({ key, name, ...restField }) => (
                  <Space key={key} direction="vertical" style={{ width: '100%', marginBottom: 8 }}>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <Form.Item
                        {...restField}
                        name={[name, 'name']}
                        rules={[{ required: true, message: '請輸入合作律師姓名' }]}
                        style={{ flex: 1, marginBottom: 0 }}
                      >
                        <Input placeholder="姓名" size="small" />
                      </Form.Item>
                      <Form.Item 
                        {...restField} 
                        name={[name, 'firm']}
                        style={{ flex: 1, marginBottom: 0 }}
                      >
                        <Input placeholder="事務所（選填）" size="small" />
                      </Form.Item>
                      <Button type="link" danger size="small" onClick={() => remove(name)}>
                        移除
                      </Button>
                    </div>
                  </Space>
                ))}
                <Button type="dashed" onClick={() => add()} size="small" style={{ width: '100%' }}>
                  新增合作律師
                </Button>
              </div>
              );
            }}
          </Form.List>
        </Col>
      </Row>
      
      {/* 隱藏欄位 */}
      <Form.Item name="isOpposingPartyExistingClient" hidden>
        <Input />
      </Form.Item>
      <Form.Item name="opposingPartyClientId" hidden>
        <Input />
      </Form.Item>
    </Form>
  );

  // 添加一個檢查用戶角色的函數
  const checkUserRole = () => {
    if (!currentUser) {
      console.log('尚未獲取到用戶信息');
      return false;
    }
    
    const userRole = (currentUser as any).role;
    const isLawyer = Boolean((currentUser as any).isLawyer);
    if (isLawyer || userRole === 'ADMIN') {
      console.log(`當前用戶是${isLawyer ? '律師' : '管理員'}`);
      return true;
    } else {
      console.log(`當前用戶不是律師或管理員，角色為: ${userRole}`);
      return false;
    }
  };

  // 在頁面加載時檢查用戶角色
  useEffect(() => {
    if (currentUser) {
      checkUserRole();
    }
  }, [currentUser]);

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'ACTIVE':
        return 'green';
      case 'PENDING':
        return 'orange';
      case 'CLOSED':
        return 'red';
      default:
        return 'default';
    }
  };

  const getStatusText = (status: string): string => {
    switch (status) {
      case 'ACTIVE':
        return '進行中';
      case 'PENDING':
        return '待處理';
      case 'CLOSED':
        return '已結案';
      default:
        return status;
    }
  };

  const getPriorityColor = (priority: string): string => {
    switch (priority) {
      case 'HIGH':
        return 'red';
      case 'MEDIUM':
        return 'orange';
      case 'LOW':
        return 'green';
      default:
        return 'default';
    }
  };

  const getPriorityText = (priority: string): string => {
    switch (priority) {
      case 'HIGH':
        return '高';
      case 'MEDIUM':
        return '中';
      case 'LOW':
        return '低';
      default:
        return priority;
    }
  };

  // 處理利益衝突查詢
  const handleCheckConflict = async () => {
    const opposingParty = form.getFieldValue('opposingParty');
    if (!opposingParty) {
      message.info('請先輸入對方當事人姓名，然後進行利益衝突檢查');
      return;
    }

    try {
      setClientLoading(true);
      const response = await api.searchClients(opposingParty);
      console.log('搜索響應數據:', response);
      
      // 處理不同的響應格式
      let clientsData = [];
      if (response) {
        if (Array.isArray(response)) {
          clientsData = response;
        } else if (response.data && Array.isArray(response.data)) {
          clientsData = response.data;
        } else if (response.clients && Array.isArray(response.clients)) {
          clientsData = response.clients;
        }
      }
      
      console.log('解析後的客戶數據:', clientsData);
      
      if (clientsData.length > 0) {
        console.log(`找到 ${clientsData.length} 個相關客戶，顯示利益衝突提醒`);
        
        // 顯示所有相關客戶，讓用戶手動確認
        setConflictClients(clientsData);
        setShowConflictConfirmation(true);
        
      } else {
        console.log('搜索結果為空');
        message.info('未找到相關客戶記錄');
        // 在新增案件時，清除相關欄位
        if (!editingCase) {
          form.setFieldsValue({
            isOpposingPartyExistingClient: false,
            opposingPartyClientId: null
          });
        }
      }
    } catch (error) {
      console.error('查詢利益衝突失敗:', error);
      message.error('查詢失敗');
    } finally {
      setClientLoading(false);
    }
  };

  // 修改模態框內容
  const renderConflictModal = () => {
    if (!clientDetails || !showClientInfo) return null;

    return (
      <Modal
        title="發現可能的利益衝突"
        open={showClientInfo}
        onCancel={() => {
          setShowClientInfo(false);
          setClientDetails(null);
        }}
        footer={[
          <Button
            key="close"
            onClick={() => {
              setShowClientInfo(false);
              setClientDetails(null);
            }}
          >
            關閉
          </Button>
        ]}
        width={800}
      >
        <div className="conflict-warning">
          <Alert
            message="發現可能的利益衝突"
            description={`發現與現有客戶「${clientDetails.name}」姓名完全相同，請聯繫相關律師了解情況。`}
            type="warning"
            showIcon
            style={{ marginBottom: 16 }}
          />
          
          <div className="client-info">
            <div className="client-info-section">
              <h3>客戶基本資料</h3>
              <Row gutter={16}>
                <Col span={12}>
                  <p><strong>姓名：</strong>{clientDetails.name}</p>
                  <p><strong>電話：</strong>{clientDetails.phone || '未設定'}</p>
                  <p><strong>電子郵件：</strong>{clientDetails.email || '未設定'}</p>
                </Col>
                <Col span={12}>
                  <p><strong>地址：</strong>{clientDetails.address || '未設定'}</p>
                  <p><strong>身分證號：</strong>{clientDetails.idNumber || '未設定'}</p>
                  <p><strong>出生日期：</strong>{clientDetails.birthDate ? moment(clientDetails.birthDate).format('YYYY-MM-DD') : '未設定'}</p>
                </Col>
              </Row>
            </div>

            <div className="client-info-section">
              <h3>相關案件</h3>
              <Table
                columns={[
                  {
                    title: '案件編號',
                    dataIndex: 'caseNumber',
                    key: 'caseNumber',
                    width: 120,
                  },
                  {
                    title: '案件名稱',
                    dataIndex: 'name',
                    key: 'name',
                    width: 200,
                  },
                  {
                    title: '承辦律師',
                    dataIndex: ['lawyer', 'name'],
                    key: 'lawyer',
                    width: 120,
                  },
                  {
                    title: '角色',
                    dataIndex: 'role',
                    key: 'role',
                    width: 100,
                    render: (role: string) => (
                      <Tag color={role === 'CLIENT' ? 'blue' : 'red'}>
                        {role === 'CLIENT' ? '我方客戶' : '對方當事人'}
                      </Tag>
                    ),
                  },
                  {
                    title: '狀態',
                    dataIndex: 'status',
                    key: 'status',
                    width: 100,
                    render: (status: string) => (
                      <Tag color={getStatusColor(status)}>
                        {getStatusText(status)}
                      </Tag>
                    ),
                  },
                  {
                    title: '開始日期',
                    dataIndex: 'startDate',
                    key: 'startDate',
                    width: 120,
                    render: (date: string) => moment(date).format('YYYY-MM-DD'),
                  },
                ]}
                dataSource={(clientDetails as any)?.relatedCases || []}
                rowKey="id"
                pagination={false}
                size="small"
              />
            </div>
          </div>
        </div>
      </Modal>
    );
  };

  // 利益衝突確認Modal
  const renderConflictConfirmationModal = () => {
    return (
      <Modal
        title="🔍 利益衝突檢查結果"
        open={showConflictConfirmation}
        onOk={() => setShowConflictConfirmation(false)}
        onCancel={() => setShowConflictConfirmation(false)}
        width={900}
        zIndex={1001}
        footer={[
          <Button key="close" onClick={() => setShowConflictConfirmation(false)}>
            關閉
          </Button>
        ]}
      >
        <div style={{ marginBottom: '16px' }}>
          <Alert
            message="發現可能的利益衝突"
            description={`搜索到 ${conflictClients.length} 個相關客戶記錄，請仔細檢查是否為同一人或存在利益衝突。`}
            type="warning"
            showIcon
            style={{ marginBottom: '16px' }}
          />
        </div>

        <Table
          dataSource={conflictClients}
          rowKey="id"
          pagination={false}
          size="small"
          columns={[
            {
              title: '姓名',
              dataIndex: 'name',
              key: 'name',
              width: 120,
              render: (text, record) => (
                <div>
                  <strong>{text}</strong>
                  <br />
                  <span style={{ fontSize: '12px', color: '#666' }}>
                    會員: {String(record.memberNumber).padStart(6, '0')}
                  </span>
                </div>
              )
            },
            {
              title: '身份證號',
              dataIndex: 'idNumber',
              key: 'idNumber',
              width: 120,
              render: text => text || '未設定'
            },
            {
              title: '電話',
              dataIndex: 'phone',
              key: 'phone',
              width: 120,
              render: text => text || '未設定'
            },
            {
              title: '電子郵件',
              dataIndex: 'email',
              key: 'email',
              width: 150,
              render: text => text || '未設定'
            },
            {
              title: '地址',
              dataIndex: 'address',
              key: 'address',
              width: 200,
              render: text => text || '未設定'
            },
            {
              title: '操作',
              key: 'action',
              width: 120,
              render: (_, record) => (
                <Space>
                  <Button
                    type="primary"
                    size="small"
                    onClick={() => {
                      // 確認是同一人
                      form.setFieldsValue({
                        isOpposingPartyExistingClient: true,
                        opposingPartyClientId: record.id
                      });
                      setShowConflictConfirmation(false);
                      message.success('已確認為現有客戶');
                    }}
                  >
                    確認同一人
                  </Button>
                  <Button
                    size="small"
                    onClick={() => handleViewClient(record.id)}
                  >
                    查看詳情
                  </Button>
                </Space>
              )
            }
          ]}
        />

        <div style={{ 
          marginTop: '16px', 
          padding: '12px', 
          backgroundColor: '#f6ffed', 
          border: '1px solid #b7eb8f', 
          borderRadius: '6px' 
        }}>
          <strong>🛡️ 利益衝突提醒：</strong>
          <ul style={{ margin: '8px 0', paddingLeft: '20px' }}>
            <li>如果對方當事人是我們的現有客戶，可能存在利益衝突</li>
            <li>請仔細核對身份證號、電話、地址等信息確認身份</li>
            <li>如有疑問，請諮詢主管或拒絕接案以避免職業倫理問題</li>
            <li>若確認不是同一人，可直接關閉此視窗繼續建立案件</li>
          </ul>
        </div>
      </Modal>
    );
  };

  const handleClientClick = async (clientId: string) => {
    console.log('點擊客戶ID:', clientId);
    try {
      const response = await api.getClient(clientId);
      console.log('獲取到的客戶資料:', response.data);
      setClientDetails(response.data);
      setShowClientInfo(true);
    } catch (error) {
      console.error('獲取客戶資料失敗:', error);
      message.error('獲取客戶資料失敗');
    }
  };

  // 點擊檔案編號顯示詳情
  const handleShowCaseDetail = (record: CaseData) => {
    setCaseDetailData(record);
    setIsCaseDetailModalVisible(true);
  };
  const handleCloseCaseDetail = () => {
    setIsCaseDetailModalVisible(false);
    setCaseDetailData(null);
  };

  // 單一搜尋框過濾案件
  const filteredCases = (Array.isArray(cases) ? cases : []).filter(item => {
    const keyword = searchText.trim().toLowerCase();
    return (
      !keyword ||
      (item.client?.name || '').toLowerCase().includes(keyword) ||
      (item.name || '').toLowerCase().includes(keyword) ||
      (item.caseNumber || '').toLowerCase().includes(keyword) ||
      (item.fileNumber || '').toLowerCase().includes(keyword) ||
      (item.opposingParty || '').toLowerCase().includes(keyword) ||
      (item.type || '').toLowerCase().includes(keyword)
    );
  });

  // 更新 URL 參數
  const updateURLParams = (newParams: Record<string, string | number>) => {
    const params = new URLSearchParams(searchParams);
    
    Object.entries(newParams).forEach(([key, value]) => {
      if (value) {
        params.set(key, value.toString());
      } else {
        params.delete(key);
      }
    });
    
    setSearchParams(params);
  };

  // 處理分頁變化
  const handleTableChange = (page: number, pageSize?: number) => {
    const newPagination = {
      current: page,
      pageSize: pageSize || pagination.pageSize,
      total: pagination.total
    };
    
    setPagination(newPagination);
    
    // 更新 URL 參數
    updateURLParams({
      page: page,
      pageSize: pageSize || pagination.pageSize,
      search: searchText
    });
  };

  // 處理搜索變化
  const handleSearchChange = (value: string) => {
    setSearchText(value);
    
    // 重置到第一頁
    const newPagination = {
      current: 1,
      pageSize: pagination.pageSize,
      total: pagination.total
    };
    setPagination(newPagination);
    
    // 更新 URL 參數
    updateURLParams({
      page: 1,
      pageSize: pagination.pageSize,
      search: value
    });
  };

  return (
    <>
              <SidebarNavigation
          modules={navigationModules}
                                categories={navigationCategories}
                      userPermissions={getUserPermissions()}
                      onModuleClick={(module) => {
            console.log('模塊點擊:', module.name);
          }}
          onCategoryToggle={(categoryId) => {
            console.log('分類切換:', categoryId);
          }}
        />
      <div style={{ padding: '24px' }}>
        <div className="case-management">
        <div className="case-management-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ margin: 0 }}>案件管理</h2>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Input.Search
              placeholder="搜尋客戶姓名、案件名稱、案件編號、檔案編號、對方當事人、案件類型"
              allowClear
              value={searchText}
              onChange={e => handleSearchChange(e.target.value)}
              onSearch={handleSearchChange}
              style={{ width: 320 }}
            />
            <Button type="primary" onClick={handleAddCase}>
              新增案件
            </Button>
          </div>
        </div>
        <StyledTable
          columns={columns}
          dataSource={filteredCases}
          rowKey="id"
          loading={loading}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `第 ${range[0]}-${range[1]} 項，共 ${total} 項`,
            pageSizeOptions: ['10', '20', '50', '100'],
            onChange: handleTableChange,
            onShowSizeChange: handleTableChange
          }}
          scroll={{ x: 1500 }}
        />

        <Modal
          title={editingCase ? '編輯案件' : '新增案件'}
          open={isModalVisible}
          onOk={handleModalOk}
          onCancel={handleCancel}
          width={1200}
          zIndex={1000}
          destroyOnHidden={true}
          maskClosable={false}
          keyboard={false}
          key={editingCase ? `edit-${editingCase.id}` : 'new'}
                          afterOpenChange={(open) => {
            if (open && editingCase) {
              console.log('Modal 打開 - 設置表單初始值');
              // 使用 setTimeout 確保 Modal 完全打開後再設置表單值
              setTimeout(() => {
                const initialValues = getFormInitialValues();
                console.log('設置表單初始值:', initialValues);
                form.setFieldsValue(initialValues);
              }, 100);
            }
          }}
        >
          {renderForm()}
        </Modal>

        {renderConflictModal()}
        {renderConflictConfirmationModal()}

        <Modal
          title="刪除確認"
          open={isDeleteModalVisible}
          onOk={handleDeleteConfirm}
          onCancel={() => {
            setIsDeleteModalVisible(false);
            deleteForm.resetFields();
          }}
          confirmLoading={loading}
        >
          <Form form={deleteForm} layout="vertical">
            <Form.Item
              label="請輸入密碼確認刪除"
              name="password"
              rules={[
                { required: true, message: '請輸入密碼' }
              ]}
            >
              <Input.Password placeholder="請輸入密碼" />
            </Form.Item>
          </Form>
        </Modal>

        {renderClientInfoModal()}
        <CaseDetailModal
          visible={isCaseDetailModalVisible}
          caseData={caseDetailData}
          onClose={handleCloseCaseDetail}
        />
        </div>
      </div>
    </>
  );
};

// 案件詳情 Modal 組件
interface CaseDetailModalProps {
  visible: boolean;
  caseData: CaseData | null;
  onClose: () => void;
}

const CaseDetailModal: React.FC<CaseDetailModalProps> = ({ visible, caseData, onClose }) => {
  const [copying, setCopying] = useState(false);
  if (!caseData) return null;

  // 欄位格式化
  const detailText = `案件名稱：${caseData.name || ''}\n案件編號：${caseData.caseNumber || ''}\n檔案編號：${caseData.fileNumber || ''}\n承辦律師：${caseData.lawyer?.name || ''}\n客戶：${caseData.client?.name || ''}\n對方當事人：${caseData.opposingParty || ''}\n狀態：${caseData.status || ''}\n建立日期：${caseData.startDate ? new Date(caseData.startDate).toLocaleDateString('zh-TW') : ''}\n法院：${caseData.court || ''}\n案件狀態：${caseData.status || ''}`;

  const handleCopy = async () => {
    setCopying(true);
    try {
      await navigator.clipboard.writeText(detailText);
      message.success('案件詳情已複製');
    } catch {
      message.error('複製失敗');
    } finally {
      setCopying(false);
    }
  };

  return (
    <Modal
      title="案件詳情"
      open={visible}
      onCancel={onClose}
      footer={[
        <Button key="close" onClick={onClose}>關閉</Button>
      ]}
      width={1000}
    >
      <div style={{ display: 'flex', gap: 24 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Descriptions bordered column={1} size="small">
            <Descriptions.Item label="案件名稱">{caseData.name}</Descriptions.Item>
            <Descriptions.Item label="案件編號">{caseData.caseNumber}</Descriptions.Item>
            <Descriptions.Item label="檔案編號">{caseData.fileNumber}</Descriptions.Item>
            <Descriptions.Item label="承辦律師">{caseData.lawyer?.name}</Descriptions.Item>
            <Descriptions.Item label="協辦人員">
              {(caseData as any).coLawyers && (caseData as any).coLawyers.length > 0 ? (
                <div>
                  {(caseData as any).coLawyers.map((lawyer: any, idx: number) => (
                    <Tag key={lawyer.id} color="blue" style={{ marginBottom: 2 }}>
                      {lawyer.name}
                    </Tag>
                  ))}
                </div>
              ) : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="合作律師">
              {(caseData as any).externalLawyers && (caseData as any).externalLawyers.length > 0 ? (
                <div>
                  {(caseData as any).externalLawyers.map((lawyer: any, idx: number) => (
                    <Tag key={idx} color="green" style={{ marginBottom: 2 }}>
                      {lawyer.name}
                      {lawyer.firm && ` (${lawyer.firm})`}
                    </Tag>
                  ))}
                </div>
              ) : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="客戶">{caseData.client?.name}</Descriptions.Item>
            <Descriptions.Item label="對方當事人">{caseData.opposingParty}</Descriptions.Item>
            <Descriptions.Item label="狀態">{caseData.status}</Descriptions.Item>
            <Descriptions.Item label="建立日期">{caseData.startDate ? new Date(caseData.startDate).toLocaleDateString('zh-TW') : ''}</Descriptions.Item>
            <Descriptions.Item label="法院">{caseData.court}</Descriptions.Item>
            <Descriptions.Item label="案件狀態">{caseData.status}</Descriptions.Item>
          </Descriptions>
          <div style={{ marginTop: 16, textAlign: 'center' }}>
            <Button type="primary" loading={copying} onClick={handleCopy}>
              一鍵複製案件詳情
            </Button>
          </div>
        </div>
        <div style={{ flex: 1, minWidth: 0, maxHeight: 600, overflowY: 'auto', borderLeft: '1px solid #eee', paddingLeft: 24 }}>
          <div style={{ fontWeight: 500, marginBottom: 8 }}>工作紀錄</div>
                          <CaseWorkLogList caseId={caseData.id} caseTitle={caseData.name} />
        </div>
      </div>
    </Modal>
  );
};

export default CaseManagement;