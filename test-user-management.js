// 測試用戶管理功能
const axios = require('axios');

const API_URL = 'http://localhost:3000/api';

async function testUserManagement() {
  try {
    console.log('🧪 開始測試用戶管理功能...\n');

    // 1. 測試獲取用戶列表（分頁）
    console.log('1. 測試獲取用戶列表（分頁）');
    const usersResponse = await axios.get(`${API_URL}/users`, {
      params: {
        page: 1,
        limit: 10
      }
    });

    console.log('✅ 用戶列表響應:', {
      success: usersResponse.data.success,
      total: usersResponse.data.data?.pagination?.total,
      page: usersResponse.data.data?.pagination?.page,
      limit: usersResponse.data.data?.pagination?.limit,
      usersCount: usersResponse.data.data?.users?.length
    });

    // 2. 測試用戶註冊驗證（密碼格式錯誤）
    console.log('\n2. 測試用戶註冊驗證（密碼格式錯誤）');
    try {
      await axios.post(`${API_URL}/users/register`, {
        username: 'testuser123',
        name: '測試用戶',
        email: 'test@example.com',
        password: '123456', // 不符合大小寫字母和數字要求
        role: 'STAFF'
      });
      console.log('❌ 密碼驗證應該失敗但沒有失敗');
    } catch (error) {
      console.log('✅ 密碼驗證正確失敗:', {
        status: error.response?.status,
        message: error.response?.data?.error?.message,
        details: error.response?.data?.error?.details
      });
    }

    // 3. 測試用戶註冊驗證（用戶名格式錯誤）
    console.log('\n3. 測試用戶註冊驗證（用戶名格式錯誤）');
    try {
      await axios.post(`${API_URL}/users/register`, {
        username: 'test-user!', // 包含特殊字符
        name: '測試用戶',
        email: 'test2@example.com',
        password: 'Test123456',
        role: 'STAFF'
      });
      console.log('❌ 用戶名驗證應該失敗但沒有失敗');
    } catch (error) {
      console.log('✅ 用戶名驗證正確失敗:', {
        status: error.response?.status,
        message: error.response?.data?.error?.message,
        details: error.response?.data?.error?.details
      });
    }

    // 4. 測試正確的用戶註冊
    console.log('\n4. 測試正確的用戶註冊');
    try {
      const createResponse = await axios.post(`${API_URL}/users/register`, {
        username: 'testuser456',
        name: '測試用戶',
        email: 'test3@example.com',
        password: 'Test123456',
        role: 'STAFF'
      });
      console.log('✅ 用戶註冊成功:', {
        success: createResponse.data.success,
        userId: createResponse.data.data?.id
      });
    } catch (error) {
      console.log('❌ 用戶註冊失敗:', {
        status: error.response?.status,
        message: error.response?.data?.error?.message
      });
    }

    console.log('\n🎉 測試完成！');

  } catch (error) {
    console.error('❌ 測試過程中發生錯誤:', error.message);
  }
}

// 運行測試
testUserManagement();
