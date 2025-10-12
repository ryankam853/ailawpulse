import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Card, Descriptions, Tag, Button, message, Tabs, Typography, Space, Divider } from 'antd';
import { ArrowLeftOutlined, FileTextOutlined, FolderOutlined } from '@ant-design/icons';
import { CaseData, User } from '../types';
import api from '../services/api';
import type { components } from '../types/api';
type ApiCase = components['schemas']['Case'];
import CaseWorkLogList from '../components/CaseWorkLog/CaseWorkLogList';
import CaseDocumentList from '../components/CaseDocuments/CaseDocumentList';
import CaseFinancialPage from '../components/CaseFinancial/CaseFinancialPage';
import styled from 'styled-components';
import { SidebarNavigation } from '../components/SidebarNavigation/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';

const { Title, Text } = Typography;

const StyledCard = styled(Card)`
  margin-bottom: 24px;
`;

const CaseHeader = styled.div`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 24px;
  border-radius: 8px;
  margin-bottom: 24px;
  color: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  
  .case-title {
    color: white !important;
    margin-bottom: 12px;
    font-weight: 600;
  }
  
  .case-info {
    color: rgba(255, 255, 255, 0.95);
    
    .ant-space-item {
      display: flex;
      align-items: center;
      
      .anticon {
        margin-right: 6px;
        font-size: 16px;
      }
    }
  }
  
  @media (max-width: 768px) {
    padding: 16px;
    
    .case-title {
      font-size: 20px !important;
      margin-bottom: 8px;
    }
    
    .case-info {
      flex-direction: column;
      align-items: flex-start !important;
      gap: 8px !important;
    }
  }
`;

const CaseDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [caseData, setCaseData] = useState<CaseData | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('info');

  // 初始化時從 URL 讀取活動標籤
  useEffect(() => {
    const urlTab = searchParams.get('tab') || 'info';
    if (urlTab !== activeTab) {
      setActiveTab(urlTab);
    }
  }, []);

  useEffect(() => {
    fetchCaseData();
    fetchCurrentUser();
  }, [id]);

  const fetchCaseData = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const response = await api.getCaseById(id);
      const payload: any = (response as any)?.data || response;
      const c = payload;
      const apiCase = c as Partial<ApiCase>;
      const toCaseData = (c2: any): CaseData => ({
        id: String(c2.id ?? ''),
        name: String(c2.name ?? apiCase.title ?? ''),
        caseNumber: String(c2.caseNumber ?? ''),
        fileNumber: String(c2.fileNumber ?? ''),
        type: String(c2.type ?? apiCase.type ?? ''),
        status: String(c2.status ?? apiCase.status ?? ''),
        priority: String(c2.priority ?? ''),
        source: String(c2.source ?? ''),
        description: c2.description ?? (apiCase.description as any),
        startDate: String(c2.startDate ?? apiCase.filingDate ?? ''),
        expectedEndDate: c2.expectedEndDate ?? undefined,
        actualEndDate: c2.actualEndDate ?? undefined,
        lawyerId: String(c2.lawyerId ?? apiCase.assignedToId ?? ''),
        clientId: String(c2.clientId ?? apiCase.clientId ?? ''),
        opposingParty: c2.opposingParty,
        isOpposingPartyExistingClient: c2.isOpposingPartyExistingClient,
        opposingPartyClientId: c2.opposingPartyClientId,
        client: c2.client,
        lawyer: c2.lawyer,
        intermediary: c2.intermediary,
        coLawyers: c2.coLawyers,
        coLawyerIds: c2.coLawyerIds,
        externalLawyers: c2.externalLawyers,
        court: c2.court ?? (apiCase.courtName as any),
        judge: c2.judge,
        totalFee: c2.totalFee,
        paidAmount: c2.paidAmount,
        createdAt: c2.createdAt ?? (apiCase.createdAt as any),
        updatedAt: c2.updatedAt ?? (apiCase.updatedAt as any),
        createdBy: c2.createdBy,
        updatedBy: c2.updatedBy,
        _count: c2._count,
      });
      setCaseData(toCaseData(c));
    } catch (error) {
      message.error('獲取案件資料失敗');
    } finally {
      setLoading(false);
    }
  };

  const fetchCurrentUser = async () => {
    try {
      const response = await api.getCurrentUser();
      setCurrentUser(response);
    } catch (error) {
      message.error('獲取用戶資料失敗');
    }
  };

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      ACTIVE: 'green',
      PENDING: 'orange',
      CLOSED: 'gray',
      ARCHIVED: 'blue',
      IN_PROGRESS: 'cyan',
      ON_HOLD: 'purple'
    };
    return colorMap[status] || 'default';
  };

  const getStatusText = (status: string) => {
    const textMap: Record<string, string> = {
      ACTIVE: '進行中',
      PENDING: '待處理',
      CLOSED: '已結案',
      ARCHIVED: '已歸檔',
      IN_PROGRESS: '處理中',
      ON_HOLD: '暫停'
    };
    return textMap[status] || status;
  };

  const getTypeText = (type: string) => {
    const typeMap: Record<string, string> = {
      CIVIL: '民事',
      CRIMINAL: '刑事',
      ADMINISTRATIVE: '行政',
      CORPORATE: '公司',
      FAMILY: '家事',
      INTELLECTUAL_PROPERTY: '智慧財產',
      LABOR: '勞動',
      OTHER: '其他'
    };
    return typeMap[type] || type;
  };

  const getPriorityText = (priority: string) => {
    const priorityMap: Record<string, string> = {
      LOW: '低',
      MEDIUM: '中',
      HIGH: '高',
      URGENT: '緊急'
    };
    return priorityMap[priority] || priority;
  };

  const getPriorityColor = (priority: string) => {
    const colorMap: Record<string, string> = {
      LOW: 'green',
      MEDIUM: 'blue',
      HIGH: 'orange',
      URGENT: 'red'
    };
    return colorMap[priority] || 'default';
  };

  const getSourceText = (source: string) => {
    const sourceMap: Record<string, string> = {
      WALK_IN: '上門',
      REFERRAL: '轉介',
      WEBSITE: '網站',
      SOCIAL_MEDIA: '社群媒體',
      OTHER: '其他'
    };
    return sourceMap[source] || source;
  };

  const items = [
    {
      key: 'info',
      label: '案件資訊',
      children: caseData && (
        <div>
          <Descriptions bordered column={2} size="middle" title="基本資訊">
            <Descriptions.Item label="案件名稱">{caseData.name}</Descriptions.Item>
            <Descriptions.Item label="案件編號">{caseData.caseNumber}</Descriptions.Item>
            <Descriptions.Item label="檔案編號">{caseData.fileNumber}</Descriptions.Item>
            <Descriptions.Item label="案件類型">
              <Tag color="blue">{getTypeText(caseData.type)}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="案件狀態">
              <Tag color={getStatusColor(caseData.status)}>{getStatusText(caseData.status)}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="優先級">
              <Tag color={getPriorityColor(caseData.priority)}>{getPriorityText(caseData.priority)}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="案件來源">
              <Tag color="cyan">{getSourceText(caseData.source)}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="案源中介人">
              {caseData.intermediary ? (
                <span>{caseData.intermediary.name} ({(caseData.intermediary.commissionRate * 100).toFixed(1)}%)</span>
              ) : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="案件描述" span={2}>
              {caseData.description || '-'}
            </Descriptions.Item>
          </Descriptions>
          
          <Divider />
          
          <Descriptions bordered column={2} size="middle" title="人員資訊">
            <Descriptions.Item label="承辦律師">{caseData.lawyer?.name || '-'}</Descriptions.Item>
            <Descriptions.Item label="客戶">{caseData.client?.name || '-'}</Descriptions.Item>
            <Descriptions.Item label="協辦律師">
              {caseData.coLawyers && caseData.coLawyers.length > 0 ? (
                <div>
                  {caseData.coLawyers.map((lawyer: any) => (
                    <Tag key={lawyer.id} color="purple" style={{ marginBottom: 4 }}>
                      {lawyer.name}
                    </Tag>
                  ))}
                </div>
              ) : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="外部合作律師">
              {caseData.externalLawyers && caseData.externalLawyers.length > 0 ? (
                <div>
                  {caseData.externalLawyers.map((lawyer: any, index: number) => (
                    <Tag key={index} color="orange" style={{ marginBottom: 4 }}>
                      {lawyer.name}{lawyer.firm ? ` (${lawyer.firm})` : ''}
                    </Tag>
                  ))}
                </div>
              ) : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="對方當事人">{caseData.opposingParty || '-'}</Descriptions.Item>
            <Descriptions.Item label="對方是否為現有客戶">
              {caseData.isOpposingPartyExistingClient ? (
                <Tag color="red">是</Tag>
              ) : (
                <Tag color="green">否</Tag>
              )}
            </Descriptions.Item>
          </Descriptions>
          
          <Divider />
          
          <Descriptions bordered column={2} size="middle" title="案件進度">
            <Descriptions.Item label="開始日期">
              {caseData.startDate ? new Date(caseData.startDate).toLocaleDateString('zh-TW') : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="預計結束日期">
              {caseData.expectedEndDate ? new Date(caseData.expectedEndDate).toLocaleDateString('zh-TW') : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="實際結束日期">
              {caseData.actualEndDate ? new Date(caseData.actualEndDate).toLocaleDateString('zh-TW') : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="法院">{caseData.court || '-'}</Descriptions.Item>
            <Descriptions.Item label="法官">{caseData.judge || '-'}</Descriptions.Item>
            <Descriptions.Item label="案件統計">
              {caseData._count ? (
                <div>
                  <Tag color="blue">文件 {caseData._count.documents}份</Tag>
                  <Tag color="green">任務 {caseData._count.tasks}項</Tag>
                  <Tag color="purple">工作紀錄 {caseData._count.workLogs}筆</Tag>
                  <Tag color="orange">財務記錄 {caseData._count.financialRecords}筆</Tag>
                </div>
              ) : '-'}
            </Descriptions.Item>
          </Descriptions>
          
          <Divider />
          
          <Descriptions bordered column={2} size="middle" title="財務資訊">
            <Descriptions.Item label="總費用">
              {caseData.totalFee ? (
                <Text style={{ color: '#1890ff', fontWeight: 'bold' }}>
                  ${caseData.totalFee.toLocaleString()}
                </Text>
              ) : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="已付金額">
              {caseData.paidAmount ? (
                <Text style={{ color: '#52c41a', fontWeight: 'bold' }}>
                  ${caseData.paidAmount.toLocaleString()}
                </Text>
              ) : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="剩餘金額">
              {caseData.totalFee && caseData.paidAmount ? (
                <Text style={{ 
                  color: caseData.totalFee - caseData.paidAmount > 0 ? '#f5222d' : '#52c41a', 
                  fontWeight: 'bold' 
                }}>
                  ${(caseData.totalFee - caseData.paidAmount).toLocaleString()}
                </Text>
              ) : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="付款進度">
              {caseData.totalFee && caseData.paidAmount ? (
                <div>
                  <Text>{((caseData.paidAmount / caseData.totalFee) * 100).toFixed(1)}%</Text>
                  <div style={{ width: '100px', height: '8px', background: '#f0f0f0', borderRadius: '4px', marginTop: '4px' }}>
                    <div 
                      style={{ 
                        width: `${Math.min((caseData.paidAmount / caseData.totalFee) * 100, 100)}%`, 
                        height: '100%', 
                        background: '#1890ff', 
                        borderRadius: '4px' 
                      }}
                    />
                  </div>
                </div>
              ) : '-'}
            </Descriptions.Item>
          </Descriptions>
          
          <Divider />
          
          <Descriptions bordered column={2} size="middle" title="系統資訊">
            <Descriptions.Item label="建立日期">
              {caseData.createdAt ? new Date(caseData.createdAt).toLocaleDateString('zh-TW') : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="最後更新">
              {caseData.updatedAt ? new Date(caseData.updatedAt).toLocaleDateString('zh-TW') : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="創建者">
              {caseData.createdBy?.name || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="最後更新者">
              {caseData.updatedBy?.name || '-'}
            </Descriptions.Item>
          </Descriptions>
        </div>
      )
    },
    {
      key: 'financial',
      label: '💰 財務管理',
      children: caseData && <CaseFinancialPage caseData={caseData} />
    },
    {
      key: 'workLogs',
      label: '工作紀錄',
      children: caseData && <CaseWorkLogList caseId={caseData.id} />
    },
    {
      key: 'documents',
      label: '文件管理',
      children: caseData && currentUser && <CaseDocumentList caseData={caseData} currentUserId={currentUser.id} />
    }
  ];

  return (
    <div>
      <Button
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate('/cases')}
        style={{ marginBottom: 16 }}
      >
        返回案件列表
      </Button>

      {caseData && !loading && (
        <CaseHeader>
          <Title level={2} className="case-title">
            {caseData.name}
          </Title>
          <Space size="large" className="case-info" wrap>
            <Space>
              <FileTextOutlined />
              <Text strong style={{ color: 'white' }}>
                案件編號：{caseData.caseNumber}
              </Text>
            </Space>
            <Space>
              <FolderOutlined />
              <Text strong style={{ color: 'white' }}>
                檔案編號：{caseData.fileNumber}
              </Text>
            </Space>
            <Space>
              <Text style={{ color: 'rgba(255, 255, 255, 0.9)' }}>狀態：</Text>
              <Tag color={getStatusColor(caseData.status)}>
                {getStatusText(caseData.status)}
              </Tag>
            </Space>
          </Space>
        </CaseHeader>
      )}

      <StyledCard loading={loading}>
        <Tabs 
          activeKey={activeTab}
          onChange={(key) => {
            setActiveTab(key);
            const params = new URLSearchParams(searchParams);
            params.set('tab', key);
            setSearchParams(params);
          }}
          items={items} 
        />
      </StyledCard>

      {/* 側欄導覽組件 */}
      <SidebarNavigation
        modules={navigationModules}
        categories={navigationCategories}
        defaultExpandedCategories={['core']}
      />
    </div>
  );
};

export default CaseDetail; 