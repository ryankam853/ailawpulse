import React, { useEffect, useState } from 'react';
import { Modal, Button, message, Empty } from 'antd';
import { CaseWorkLog } from '../../types';
import { PartitionOutlined, FilePdfOutlined } from '@ant-design/icons';
import { exportFlowChartPDF } from '../../services/workLogService';
import dayjs from 'dayjs';

interface WorkLogFlowChartProps {
  workLogs: CaseWorkLog[];
  visible: boolean;
  onClose: () => void;
  caseId: string;
}

const WorkLogFlowChart: React.FC<WorkLogFlowChartProps> = ({
  workLogs,
  visible,
  onClose,
  caseId
}) => {
  const [filteredLogs, setFilteredLogs] = useState<CaseWorkLog[]>([]);
  const [selectedLog, setSelectedLog] = useState<CaseWorkLog | null>(null);

  // 過濾只顯示訴訟程序類型的工作紀錄
  useEffect(() => {
    const litigationLogs = workLogs.filter(log => log.type === '訴訟程序');
    
    // 按日期升序排序（從舊到新）
    litigationLogs.sort((a, b) => new Date(a.workDate).getTime() - new Date(b.workDate).getTime());
    
    setFilteredLogs(litigationLogs);
    // 預設選擇第一個記錄
    if (litigationLogs.length > 0) {
      setSelectedLog(litigationLogs[0]);
    }
  }, [workLogs]);

  // 導出 PDF 功能
  const handleExportPDF = async () => {
    if (filteredLogs.length === 0) {
      message.warning('沒有訴訟程序記錄可以導出');
      return;
    }

    try {
      await exportFlowChartPDF(caseId);
      message.success('PDF 導出成功');
    } catch (error) {
      console.error('導出 PDF 失敗：', error);
      message.error('導出 PDF 失敗');
    }
  };

  // 處理記錄選擇
  const handleLogSelect = (log: CaseWorkLog) => {
    setSelectedLog(log);
  };

  // 渲染垂直時間軸
  const renderVerticalTimeline = () => {
    if (filteredLogs.length === 0) return null;

    return (
      <div style={{ 
        display: 'flex',
        height: '500px',
        background: 'white'
      }}>
        {/* 左側：時間軸區域 */}
        <div style={{
          width: '300px',
          borderRight: '1px solid #e8e8e8',
          overflowY: 'auto',
          padding: '20px 0'
        }}>
          <div style={{ position: 'relative' }}>
            {/* 垂直連接線 */}
            <div style={{
              position: 'absolute',
              left: '80px',
              top: '30px',
              bottom: '30px',
              width: '2px',
              background: 'linear-gradient(to bottom, #1890ff, #40a9ff)',
              zIndex: 1
            }} />

            {filteredLogs.map((log, index) => (
              <div 
                key={log.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  marginBottom: '20px',
                  padding: '10px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  backgroundColor: selectedLog?.id === log.id ? '#e6f7ff' : 'transparent',
                  border: selectedLog?.id === log.id ? '1px solid #1890ff' : '1px solid transparent'
                }}
                onClick={() => handleLogSelect(log)}
                onMouseEnter={(e) => {
                  if (selectedLog?.id !== log.id) {
                    e.currentTarget.style.backgroundColor = '#f5f5f5';
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedLog?.id !== log.id) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                {/* 日期 */}
                <div style={{
                  width: '60px',
                  textAlign: 'center',
                  fontSize: '11px',
                  color: '#666',
                  marginRight: '10px'
                }}>
                  {dayjs(log.workDate).format('MM/DD')}
                </div>

                {/* 圓點 */}
                <div style={{
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  background: selectedLog?.id === log.id ? '#1890ff' : '#d9d9d9',
                  border: '3px solid white',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '9px',
                  color: 'white',
                  fontWeight: 'bold',
                  marginRight: '15px',
                  position: 'relative',
                  zIndex: 2,
                  flexShrink: 0
                }}>
                  {index + 1}
                </div>

                {/* 標題 */}
                <div style={{
                  flex: 1,
                  fontSize: '13px',
                  fontWeight: selectedLog?.id === log.id ? '600' : '400',
                  color: selectedLog?.id === log.id ? '#1890ff' : '#333',
                  lineHeight: '1.4'
                }}>
                  {log.title}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 右側：內容展示區域 */}
        <div style={{
          flex: 1,
          padding: '20px',
          overflowY: 'auto'
        }}>
          {selectedLog ? (
            <div>
              {/* 標題區域 */}
              <div style={{
                borderBottom: '2px solid #f0f0f0',
                paddingBottom: '15px',
                marginBottom: '20px'
              }}>
                <h3 style={{
                  margin: 0,
                  fontSize: '18px',
                  color: '#1890ff',
                  fontWeight: '600',
                  marginBottom: '8px'
                }}>
                  {selectedLog.title}
                </h3>
                <div style={{
                  display: 'flex',
                  gap: '20px',
                  fontSize: '12px',
                  color: '#666'
                }}>
                  <span>📅 {dayjs(selectedLog.workDate).format('YYYY年MM月DD日')}</span>
                  <span>⏰ {selectedLog.hours} 小時</span>
                  {selectedLog.user && <span>👤 {selectedLog.user.name}</span>}
                </div>
              </div>

              {/* 內容區域 */}
              <div style={{
                fontSize: '14px',
                lineHeight: '1.8',
                color: '#333',
                background: '#fafafa',
                padding: '20px',
                borderRadius: '8px',
                border: '1px solid #f0f0f0'
              }}>
                {selectedLog.content.split('\n').map((paragraph, index) => (
                  <p key={index} style={{ margin: '0 0 12px 0' }}>
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          ) : (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              color: '#999',
              fontSize: '14px'
            }}>
              請點擊左側的工作紀錄查看詳細內容
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <PartitionOutlined style={{ marginRight: 8, color: '#1890ff' }} />
          <span style={{ fontSize: '16px' }}>訴訟程序流程圖</span>
        </div>
      }
      open={visible}
      onCancel={onClose}
      width={1200}
      footer={
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: '#666', fontSize: '12px' }}>
            共 {filteredLogs.length} 項程序記錄
          </span>
          <div>
            <Button 
              icon={<FilePdfOutlined />} 
              onClick={handleExportPDF}
              disabled={filteredLogs.length === 0}
              style={{ marginRight: 8 }}
            >
              導出 PDF
            </Button>
            <Button onClick={onClose}>關閉</Button>
          </div>
        </div>
      }
      styles={{
        body: { padding: '0' }
      }}
    >
      {filteredLogs.length === 0 ? (
        <Empty 
          description="沒有訴訟程序記錄"
          style={{ padding: '60px 0' }}
        />
      ) : (
        <>
          {/* 使用說明 */}
          <div style={{
            background: '#f8f9fa',
            padding: '12px 20px',
            borderBottom: '1px solid #e8e8e8',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <span style={{ fontSize: '12px', color: '#666' }}>
              點擊左側的工作紀錄標題，在右側查看詳細內容
            </span>
          </div>

          {/* 垂直時間軸 */}
          {renderVerticalTimeline()}
        </>
      )}
    </Modal>
  );
};

export default WorkLogFlowChart; 