import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface RequireAuthProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

export const RequireAuth: React.FC<RequireAuthProps> = ({
  children,
  requireAdmin = false,
}) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem('token');
    console.log('RequireAuth 組件掛載/更新:', {
      loading,
      user: user ? {
        id: user.id,
        username: user.username,
        role: user.role,
        isLawyer: user.isLawyer
      } : null,
      requireAdmin,
      currentPath: location.pathname,
      token: token ? '存在' : '不存在'
    });
  }, [user, loading, requireAdmin, location.pathname]);

  if (loading) {
    console.log('正在載入用戶信息...');
    return <div>載入中...</div>;
  }

  if (!user) {
    console.log('用戶未登入，重定向到登入頁面', {
      currentPath: location.pathname,
      token: localStorage.getItem('token') ? '存在' : '不存在'
    });
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireAdmin && user.role !== 'ADMIN') {
    console.log('用戶不是管理員，重定向到儀表板', {
      userRole: user.role,
      requireAdmin,
      currentPath: location.pathname
    });
    return <Navigate to="/dashboard" replace />;
  }

  console.log('權限檢查通過，渲染受保護的內容', {
    userRole: user.role,
    requireAdmin,
    currentPath: location.pathname
  });
  return <>{children}</>;
}; 