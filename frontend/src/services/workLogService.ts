import { CaseWorkLog } from '../types';
import { axiosInstance } from './api';

// 創建工作紀錄
export const createWorkLog = async (caseId: string, data: Partial<CaseWorkLog>): Promise<CaseWorkLog> => {
  try {
    const response = await axiosInstance.post(`/work-logs/${caseId}`, data);
    return response.data;
  } catch (error) {
    console.error('創建工作紀錄失敗:', error);
    throw error;
  }
};

// 獲取案件的所有工作紀錄
export const getWorkLogsByCaseId = async (caseId: string): Promise<CaseWorkLog[]> => {
  try {
    const response = await axiosInstance.get(`/work-logs/${caseId}`);
    return response.data;
  } catch (error) {
    console.error('獲取工作紀錄失敗:', error);
    throw error;
  }
};

// 獲取單個工作紀錄
export const getWorkLogById = async (caseId: string, id: string): Promise<CaseWorkLog> => {
  try {
    const response = await axiosInstance.get(`/work-logs/${caseId}/${id}`);
    return response.data;
  } catch (error) {
    console.error('獲取工作紀錄失敗:', error);
    throw error;
  }
};

// 更新工作紀錄
export const updateWorkLog = async (caseId: string, id: string, data: Partial<CaseWorkLog>): Promise<CaseWorkLog> => {
  try {
    const response = await axiosInstance.put(`/work-logs/${caseId}/${id}`, data);
    return response.data;
  } catch (error) {
    console.error('更新工作紀錄失敗:', error);
    throw error;
  }
};

// 刪除工作紀錄
export const deleteWorkLog = async (caseId: string, id: string): Promise<void> => {
  try {
    await axiosInstance.delete(`/work-logs/${caseId}/${id}`);
  } catch (error) {
    console.error('刪除工作紀錄失敗:', error);
    throw error;
  }
};

// 導出流程圖 PDF
export const exportFlowChartPDF = async (caseId: string): Promise<void> => {
  try {
    const response = await axiosInstance.get(`/work-logs/${caseId}/export/flowchart`, {
      responseType: 'blob'
    });
    
    // 創建下載連結
    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `flowchart-${caseId}-${Date.now()}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error('導出流程圖 PDF 失敗:', error);
    throw error;
  }
}; 