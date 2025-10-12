import React, { useState } from 'react';
import { Modal, Button, Table, Tag, Upload, Image, message, Popconfirm } from 'antd';
import { UploadOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import styled from 'styled-components';
import { Client, CaseData } from '../types';
import api from '../services/api';
import type { components } from '../types/api';
type ApiCase = components['schemas']['Case'];

const StyledModal = styled(Modal)`
  .ant-modal-body {
    max-height: 400px;
    overflow-y: auto;
  }
`;

// 案件類型映射
const caseTypeMap: Record<string, string> = {
  CIVIL: '民事',
  CRIMINAL: '刑事',
  ADMINISTRATIVE: '行政',
  FAMILY: '家事',
  CORPORATE: '公司',
  OTHER: '其他',
};

// 後端 API 基礎 URL
const API_BASE_URL = 'http://localhost:3000';

// 案件狀態映射
const caseStatusMap: Record<string, string> = {
  ACTIVE: '進行中',
  PENDING: '待處理',
  CLOSED: '已結案',
  ARCHIVED: '已歸檔',
  IN_PROGRESS: '處理中',
  ON_HOLD: '暫停'
};

// 優先級映射
const priorityMap: Record<string, string> = {
  LOW: '低',
  MEDIUM: '中',
  HIGH: '高'
};

// 來源映射
const sourceMap: Record<string, string> = {
  WALK_IN: '上門',
  REFERRAL: '轉介',
  ONLINE: '線上',
  OTHER: '其他'
};

interface ClientInfoModalProps {
  visible: boolean;
  client: (Client & {
    memberNumber?: string;
    gender?: string;
    idNumber?: string;
    birthDate?: string;
    phone?: string;
    email?: string;
    address?: string;
    cases?: CaseData[];
  }) | null;
  onClose: () => void;
  enableCopy?: boolean;
}

const ClientInfoModal: React.FC<ClientInfoModalProps> = ({
  visible,
  client,
  onClose,
  enableCopy = false,
}) => {
  const [selectedCase, setSelectedCase] = useState<CaseData | null>(null);
  const [isCaseModalVisible, setIsCaseModalVisible] = useState(false);
  const [caseLoading, setCaseLoading] = useState(false);
  const [copying, setCopying] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewImage, setPreviewImage] = useState('');

  const handleCopy = async () => {
    if (!client) return;
    setCopying(true);
    const detailText = `姓名：${client.name || ''}\n會員編號：${client.memberNumber || ''}\n性別：${client.gender || ''}\n身份證號：${client.idNumber || ''}\n出生日期：${client.birthDate ? new Date(client.birthDate).toLocaleDateString('zh-TW') : ''}\n電話：${client.phone || ''}\n電子郵件：${client.email || ''}\n地址：${client.address || ''}`;
    try {
      await navigator.clipboard.writeText(detailText);
      message.success('客戶詳情已複製');
    } catch {
      message.error('複製失敗');
    } finally {
      setCopying(false);
    }
  };

  const handleViewCase = async (caseId: string) => {
    try {
      setCaseLoading(true);
      const response = await api.getCaseById(caseId);
      const payload: any = (response as any)?.data || response;
      const apiCase = payload as Partial<ApiCase>;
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
      setSelectedCase(toCaseData(payload));
      setIsCaseModalVisible(true);
    } catch (error) {
      console.error('Error fetching case details:', error);
      message.error('獲取案件資料失敗');
    } finally {
      setCaseLoading(false);
    }
  };

  // 處理微信二維碼上傳
  const handleQrCodeUpload = async (file: File) => {
    if (!client) return;
    
    const formData = new FormData();
    formData.append('qrcode', file);
    
    setUploading(true);
    try {
      const response = await api.post(`/clients/${client.id}/wechat-qrcode`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      if (response.data.success) {
        message.success('微信二維碼上傳成功');
        // 重新載入客戶資料
        window.location.reload();
      } else {
        message.error(response.data.error || '上傳失敗');
      }
    } catch (error) {
      message.error('上傳失敗');
    } finally {
      setUploading(false);
    }
  };

  // 處理微信二維碼刪除
  const handleQrCodeDelete = async () => {
    if (!client) return;
    
    try {
      const response = await api.delete(`/clients/${client.id}/wechat-qrcode`);
      
      if (response.data.success) {
        message.success('微信二維碼刪除成功');
        // 重新載入客戶資料
        window.location.reload();
      } else {
        message.error(response.data.error || '刪除失敗');
      }
    } catch (error) {
      message.error('刪除失敗');
    }
  };

  // 預覽微信二維碼
  const handlePreview = () => {
    if (client?.wechatQrCode) {
      setPreviewImage(`${API_BASE_URL}/uploads/${client.wechatQrCode}`);
      setPreviewVisible(true);
    }
  };

  const columns = [
    {
      title: '案件編號',
      dataIndex: 'caseNumber',
      key: 'caseNumber',
      width: 120,
      align: 'center' as const,
      render: (caseNumber: string, record: CaseData) => (
        <Button 
          type="link" 
          onClick={() => handleViewCase(record.id)}
          loading={caseLoading}
        >
          {caseNumber}
        </Button>
      )
    },
    {
      title: '檔案編號',
      dataIndex: 'fileNumber',
      key: 'fileNumber',
      width: 120,
      align: 'center' as const,
      render: (fileNumber: string) => fileNumber || '-'
    },
    {
      title: '關聯角色',
      dataIndex: 'role',
      key: 'role',
      width: 100,
      align: 'center' as const,
      render: (role: string) => (
        <Tag color={role === 'CLIENT' ? 'blue' : 'orange'}>
          {role === 'CLIENT' ? '我方客戶' : '對方當事人'}
        </Tag>
      )
    }
  ];

  return (
    <>
      <StyledModal
        title="客戶詳情"
        open={visible}
        onCancel={onClose}
        footer={[
          enableCopy && <Button key="copy" type="primary" loading={copying} onClick={handleCopy}>一鍵複製</Button>,
          <Button key="close" onClick={onClose}>關閉</Button>
        ].filter(Boolean)}
        width={600}
      >
        {client ? (
          <div>
            <h3>基本資料</h3>
            <p><strong>姓名：</strong>{client.name || '未設定'}</p>
            <p><strong>會員編號：</strong>{client.memberNumber ? client.memberNumber.toString().padStart(6, '0') : '未設定'}</p>
            <p><strong>性別：</strong>{client.gender === 'MALE' ? '男' : client.gender === 'FEMALE' ? '女' : '未設定'}</p>
            <p><strong>身份證號：</strong>{client.idNumber || '未設定'}</p>
            <p><strong>出生日期：</strong>{client.birthDate ? new Date(client.birthDate).toLocaleDateString('zh-TW') : '未設定'}</p>
            <p><strong>電話：</strong>{client.phone || '未設定'}</p>
            <p><strong>電子郵件：</strong>{client.email || '未設定'}</p>
            <p><strong>地址：</strong>{client.address || '未設定'}</p>
            {client.wechatQrCode && (
              <div style={{ marginTop: '20px' }}>
                <h4>微信二維碼</h4>
                <Image
                  src={`${API_BASE_URL}/uploads/${client.wechatQrCode}`}
                  alt="微信二維碼"
                  width={100}
                  onClick={handlePreview}
                />
                <Popconfirm
                  title="確定要刪除微信二維碼嗎？"
                  onConfirm={handleQrCodeDelete}
                  okText="是"
                  cancelText="否"
                >
                  <Button type="link" danger icon={<DeleteOutlined />} style={{ marginLeft: '10px' }}>
                    刪除
                  </Button>
                </Popconfirm>
              </div>
            )}
            <Upload
              beforeUpload={(file) => {
                handleQrCodeUpload(file);
                return false; // 阻止預設的上傳行為
              }}
              showUploadList={false}
              accept="image/*"
            >
              <Button icon={<UploadOutlined />} disabled={uploading}>
                {uploading ? '上傳中...' : '上傳微信二維碼'}
              </Button>
            </Upload>
          </div>
        ) : (
          <div>載入中...</div>
        )}
      </StyledModal>

      {/* 案件詳情視窗 */}
      <Modal
        title="案件詳情"
        open={isCaseModalVisible}
        onCancel={() => {
          setIsCaseModalVisible(false);
          setSelectedCase(null);
        }}
        footer={[
          <Button 
            key="close" 
            onClick={() => {
              setIsCaseModalVisible(false);
              setSelectedCase(null);
            }}
          >
            關閉
          </Button>
        ]}
        width={800}
      >
        {selectedCase ? (
          <div>
            <h3>基本資料</h3>
            <p><strong>案件編號：</strong>{selectedCase.caseNumber}</p>
            <p><strong>檔案編號：</strong>{selectedCase.fileNumber || '未設定'}</p>
            <p><strong>案件名稱：</strong>{selectedCase.name}</p>
            <p><strong>案件類型：</strong>{caseTypeMap[selectedCase.type] || selectedCase.type}</p>
            <p><strong>案件狀態：</strong>{caseStatusMap[selectedCase.status] || selectedCase.status}</p>
            <p><strong>優先級：</strong>{priorityMap[selectedCase.priority] || selectedCase.priority}</p>
            <p><strong>來源：</strong>{sourceMap[selectedCase.source] || selectedCase.source}</p>
            <p><strong>開始日期：</strong>{new Date(selectedCase.startDate).toLocaleDateString('zh-TW')}</p>
            {selectedCase.expectedEndDate && (
              <p><strong>預期結束日期：</strong>{new Date(selectedCase.expectedEndDate).toLocaleDateString('zh-TW')}</p>
            )}
            {selectedCase.actualEndDate && (
              <p><strong>實際結束日期：</strong>{new Date(selectedCase.actualEndDate).toLocaleDateString('zh-TW')}</p>
            )}
            <p><strong>對方當事人：</strong>{selectedCase.opposingParty || '未設定'}</p>
            {selectedCase.description && (
              <p><strong>案件描述：</strong>{selectedCase.description}</p>
            )}
            {selectedCase.court && (
              <p><strong>法院：</strong>{selectedCase.court}</p>
            )}
            {selectedCase.judge && (
              <p><strong>法官：</strong>{selectedCase.judge}</p>
            )}
            {selectedCase.totalFee && (
              <p><strong>總費用：</strong>{selectedCase.totalFee}</p>
            )}
            {selectedCase.paidAmount && (
              <p><strong>已付金額：</strong>{selectedCase.paidAmount}</p>
            )}
          </div>
        ) : (
          <div>載入中...</div>
        )}
      </Modal>

      {/* 微信二維碼預覽視窗 */}
      <Modal
        title="微信二維碼預覽"
        open={previewVisible}
        onCancel={() => setPreviewVisible(false)}
        footer={[
          <Button key="close" onClick={() => setPreviewVisible(false)}>
            關閉
          </Button>
        ]}
        width={400}
      >
        <div style={{ textAlign: 'center' }}>
          <Image
            src={previewImage}
            alt="微信二維碼"
            width="100%"
            style={{ maxWidth: '300px' }}
          />
        </div>
      </Modal>
    </>
  );
};

export default ClientInfoModal; 