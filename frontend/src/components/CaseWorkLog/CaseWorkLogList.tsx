import React, { useEffect, useState } from 'react';
import { Table, Button, Space, Modal, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, FilePdfOutlined, PartitionOutlined } from '@ant-design/icons';
import { CaseWorkLog } from '../../types';
import { getWorkLogsByCaseId, deleteWorkLog } from '../../services/workLogService';
import CaseWorkLogForm from './CaseWorkLogForm';
import WorkLogFlowChart from './WorkLogFlowChart';
import { exportWorkLogsToPDF } from '../../utils/html2pdfExport';
import { usePaginationWithURL } from '../../hooks/usePaginationWithURL';
import dayjs from 'dayjs';

interface CaseWorkLogListProps {
  caseId: string;
  caseTitle?: string;
}

const CaseWorkLogList: React.FC<CaseWorkLogListProps> = ({ caseId, caseTitle }) => {
  const [workLogs, setWorkLogs] = useState<CaseWorkLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingWorkLog, setEditingWorkLog] = useState<CaseWorkLog | null>(null);
  const [viewContent, setViewContent] = useState<{title: string; content: string} | null>(null);
  const [flowChartVisible, setFlowChartVisible] = useState(false);

  // 使用分頁 Hook
  const { pagination, handlePageChange } = usePaginationWithURL({
    defaultPageSize: 8
  });

  const fetchWorkLogs = async () => {
    try {
      setLoading(true);
      const data = await getWorkLogsByCaseId(caseId);
      setWorkLogs(data);
    } catch (error) {
      message.error('獲取工作紀錄失敗');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkLogs();
  }, [caseId]);

  const handleAdd = () => {
    setEditingWorkLog(null);
    setModalVisible(true);
  };

  const handleEdit = (record: CaseWorkLog) => {
    setEditingWorkLog(record);
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteWorkLog(caseId, id);
      message.success('工作記錄已刪除');
      fetchWorkLogs();
    } catch (error) {
      message.error('刪除失敗');
    }
  };

  const handleExportPDF = async () => {
    if (workLogs.length === 0) {
      message.warning('沒有工作紀錄可以導出');
      return;
    }

    try {
      await exportWorkLogsToPDF(workLogs);
      message.success('PDF 已成功下載');
    } catch (error) {
      console.error('導出 PDF 失敗：', error);
      message.error(`導出 PDF 失敗：${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  };

  const handleShowFlowChart = () => {
    if (workLogs.length === 0) {
      message.warning('沒有工作紀錄可以展示');
      return;
    }
    setFlowChartVisible(true);
  };

  const columns = [
    {
      title: '工作日期',
      dataIndex: 'workDate',
      key: 'workDate',
      render: (date: string) => dayjs(date).format('YYYY-MM-DD'),
      ellipsis: true,
    },
    {
      title: '工作標題',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
      render: (text: string, record: CaseWorkLog) => (
        <Button type="link" style={{ padding: 0, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', maxWidth: 180 }} onClick={() => setViewContent({ title: record.title, content: record.content })}>{text}</Button>
      )
    },
    {
      title: '記錄人員',
      dataIndex: ['user', 'name'],
      key: 'userName',
      ellipsis: true,
      render: (text: string) => (
        <span style={{ whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', maxWidth: 120, display: 'inline-block' }}>{text}</span>
      )
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: CaseWorkLog) => (
        <Space size="middle">
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
            title="編輯"
          />
          <Button
            type="link"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record.id)}
            title="刪除"
          />
        </Space>
      )
    }
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleAdd}
        >
          新增工作紀錄
        </Button>
        <Space>
          <Button
            icon={<PartitionOutlined />}
            onClick={handleShowFlowChart}
            disabled={workLogs.length === 0}
          >
            案件流程圖
          </Button>
          <Button
            icon={<FilePdfOutlined />}
            onClick={handleExportPDF}
            disabled={workLogs.length === 0}
          >
            導出 PDF
          </Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={workLogs}
        rowKey="id"
        loading={loading}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: workLogs.length,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) => `第 ${range[0]}-${range[1]} 項，共 ${total} 項`,
          onChange: handlePageChange,
          onShowSizeChange: handlePageChange
        }}
        style={{ minWidth: 500 }}
      />

      <Modal
        title={viewContent?.title}
        open={!!viewContent}
        onCancel={() => setViewContent(null)}
        footer={<Button onClick={() => setViewContent(null)}>關閉</Button>}
      >
        <div style={{ whiteSpace: 'pre-line' }}>{viewContent?.content}</div>
      </Modal>

      <Modal
        title={editingWorkLog ? '編輯工作紀錄' : '新增工作紀錄'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={800}
      >
        <CaseWorkLogForm
          caseId={caseId}
          workLog={editingWorkLog}
          onSuccess={() => {
            setModalVisible(false);
            fetchWorkLogs();
          }}
        />
      </Modal>

      <WorkLogFlowChart
        workLogs={workLogs}
        visible={flowChartVisible}
        onClose={() => setFlowChartVisible(false)}
        caseId={caseId}
      />
    </div>
  );
};

export default CaseWorkLogList; 