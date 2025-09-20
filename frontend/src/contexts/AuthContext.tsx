import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

// 安全的日誌記錄，僅在開發環境且啟用調試時輸出
const isDevelopment = process.env.NODE_ENV === 'development';
const isDebugEnabled = process.env.REACT_APP_DEBUG_AUTH === 'true';
const debugLog = (message: string, data?: any) => {
  if (isDevelopment && isDebugEnabled) {
    console.log('[AuthContext]', message, data || '');
  }
};

interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'LAWYER' | 'STAFF';
  isLawyer: boolean;
  lawyerId?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const clearAuthState = () => {
    debugLog('清除認證狀態');
    localStorage.removeItem('token');
    setUser(null);
    setLoading(false);
  };

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      debugLog('檢查本地存儲的 token:', token ? '存在' : '不存在');

      if (!token) {
        debugLog('沒有 token，清除認證狀態');
        clearAuthState();
        return;
      }

      try {
        debugLog('發送請求驗證用戶...');
        const response = await api.getCurrentUser();
        debugLog('用戶身份驗證成功:', {
          username: response.username,
          role: response.role
        });
        setUser(response);
        setLoading(false);
      } catch (error) {
        debugLog('用戶驗證失敗，清除認證狀態');
        clearAuthState();
      }
    };

    checkAuth();
  }, []);

  const login = async (username: string, password: string) => {
    try {
      debugLog('開始登入流程...');
      const response = await api.login(username, password);
      debugLog('登入響應:', {
        hasToken: !!response.data?.token,
        hasUser: !!response.data?.user,
        username: response.data?.user?.username
      });
      
      if (!response.data?.token) {
        throw new Error('登入響應中沒有 token');
      }

      if (!response.data?.user) {
        throw new Error('登入響應中沒有用戶數據');
      }

      const { token, user: userData } = response.data;
      
      // 保存 token 到 localStorage
      localStorage.setItem('token', token);
      debugLog('認證令牌已保存');
      
      // 更新用戶狀態
      setUser(userData);
      setLoading(false);
      debugLog('用戶信息已更新:', {
        username: userData.username,
        role: userData.role
      });

      // 驗證 token 是否成功保存
      const savedToken = localStorage.getItem('token');
      if (!savedToken) {
        throw new Error('Token 保存失敗');
      }
      debugLog('認證狀態已確認');
    } catch (error) {
      console.error('登入失敗:', error);
      clearAuthState();
      throw error;
    }
  };

  const logout = async () => {
    debugLog('執行登出操作');
    try {
      // 調用後端登出 API 記錄日誌
      await api.logout();
    } catch (error) {
      debugLog('登出 API 調用失敗，繼續清除本地狀態');
      // 即使 API 調用失敗，也要清除本地狀態
    }
    clearAuthState();
  };

  useEffect(() => {
    debugLog('AuthContext 狀態更新:', {
      loading,
      user: user ? {
        id: user.id,
        username: user.username,
        role: user.role,
        isLawyer: user.isLawyer
      } : null
    });
  }, [user, loading]);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}; 