import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api';

// 創建新案件
export const createCase = async (caseData: any): Promise<{ case: any; warning?: any }> => {
  try {
    const response = await axios.post(`${API_BASE_URL}/cases`, caseData);
    return response.data;
  } catch (error) {
    console.error('創建案件失敗:', error);
    throw error;
  }
}; 