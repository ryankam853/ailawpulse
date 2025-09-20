import { CaseWorkLog } from '../types';
import axios from 'axios';

export const exportWorkLogsToPDF = async (workLogs: CaseWorkLog[]) => {
  try {
    console.log('開始導出 PDF，工作紀錄數量：', workLogs.length);

    if (!workLogs || workLogs.length === 0) {
      throw new Error('沒有工作紀錄資料可以導出');
    }

    // 獲取第一筆工作紀錄的 caseId
    const caseId = workLogs[0]?.caseId;
    if (!caseId) {
      throw new Error('無法獲取案件 ID');
    }

    console.log('調用後端 PDF 生成 API，案件 ID：', caseId);

    // 獲取 token
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('未登入，無法導出 PDF');
    }

    // 調用後端 API 生成 PDF
    const response = await axios.get(`http://localhost:3000/api/work-logs/${caseId}/export/pdf`, {
      responseType: 'blob',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    // 創建下載連結
    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    
    // 創建下載元素
    const link = document.createElement('a');
    link.href = url;
    link.download = `工作紀錄_${new Date().toLocaleDateString('zh-TW').replace(/\//g, '-')}.pdf`;
    
    // 觸發下載
    document.body.appendChild(link);
    link.click();
    
    // 清理
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    console.log('PDF 下載完成');

  } catch (error) {
    console.error('PDF 生成錯誤:', error);
    throw error;
  }
}; 