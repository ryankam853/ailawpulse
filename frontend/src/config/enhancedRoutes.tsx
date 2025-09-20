import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// 增強版頁面組件
import { EnhancedLogin } from '../pages/Login/EnhancedLogin';
import { EnhancedDashboard } from '../pages/Dashboard/EnhancedDashboard';
import { EnhancedCaseManagement } from '../pages/CaseManagement/EnhancedCaseManagement';

// 原有頁面組件 (作為備用)
import Dashboard from '../pages/Dashboard';
import Login from '../pages/Login/index';
import CaseManagement from '../pages/CaseManagement';
import ClientManagement from '../pages/ClientManagement';
import UserManagement from '../pages/UserManagement';
import FinancialManagement from '../pages/FinancialManagement';
import DocumentManagement from '../pages/DocumentManagement';
import NotificationManagement from '../pages/NotificationManagement';

// 認證包裝組件
import { RequireAuth } from '../components/RequireAuth';

// UX增強開關配置
export const UX_ENHANCEMENT_CONFIG = {
  // 控制是否使用增強版組件
  USE_ENHANCED_LOGIN: true,
  USE_ENHANCED_DASHBOARD: true,
  USE_ENHANCED_CASE_MANAGEMENT: true,
  
  // 漸進式啟用 - 可以逐步切換每個頁面
  PROGRESSIVE_ROLLOUT: true,
  
  // 開發模式下的調試選項
  ENABLE_UX_DEBUG: process.env.NODE_ENV === 'development',
  SHOW_COMPONENT_BOUNDARIES: process.env.NODE_ENV === 'development',
};

// 動態選擇增強版本或原版組件
const getDynamicComponent = (
  enhancedComponent: React.ComponentType,
  originalComponent: React.ComponentType,
  useEnhanced: boolean
) => {
  if (UX_ENHANCEMENT_CONFIG.PROGRESSIVE_ROLLOUT && useEnhanced) {
    return enhancedComponent;
  }
  return originalComponent;
};

// 增強路由配置
export const EnhancedAppRoutes: React.FC = () => {
  // 動態組件選擇
  const LoginComponent = getDynamicComponent(
    EnhancedLogin,
    Login,
    UX_ENHANCEMENT_CONFIG.USE_ENHANCED_LOGIN
  );

  const DashboardComponent = getDynamicComponent(
    EnhancedDashboard,
    Dashboard,
    UX_ENHANCEMENT_CONFIG.USE_ENHANCED_DASHBOARD
  );

  const CaseManagementComponent = getDynamicComponent(
    EnhancedCaseManagement,
    CaseManagement,
    UX_ENHANCEMENT_CONFIG.USE_ENHANCED_CASE_MANAGEMENT
  );

  return (
    <Routes>
      {/* 公開路由 */}
      <Route path="/login" element={<LoginComponent />} />
      
      {/* 受保護路由 */}
      <Route path="/dashboard" element={
        <RequireAuth>
          <DashboardComponent />
        </RequireAuth>
      } />
      
      <Route path="/case-management" element={
        <RequireAuth>
          <CaseManagementComponent />
        </RequireAuth>
      } />
      
      <Route path="/case-management/:caseId" element={
        <RequireAuth>
          <CaseManagementComponent />
        </RequireAuth>
      } />
      
      {/* 其他頁面路由 - 暫時使用原有組件 */}
      <Route path="/client-management" element={
        <RequireAuth>
          <ClientManagement />
        </RequireAuth>
      } />
      
      <Route path="/user-management" element={
        <RequireAuth>
          <UserManagement />
        </RequireAuth>
      } />
      
      <Route path="/financial-management" element={
        <RequireAuth>
          <FinancialManagement />
        </RequireAuth>
      } />
      
      <Route path="/document-management" element={
        <RequireAuth>
          <DocumentManagement />
        </RequireAuth>
      } />
      
      <Route path="/notification-management" element={
        <RequireAuth>
          <NotificationManagement />
        </RequireAuth>
      } />
      
      {/* UX 測試路由 - 開發環境專用 */}
      {process.env.NODE_ENV === 'development' && (
        <>
          <Route path="/ux-test/login-original" element={<Login />} />
          <Route path="/ux-test/login-enhanced" element={<EnhancedLogin />} />
          <Route path="/ux-test/dashboard-original" element={
            <RequireAuth><Dashboard /></RequireAuth>
          } />
          <Route path="/ux-test/dashboard-enhanced" element={
            <RequireAuth><EnhancedDashboard /></RequireAuth>
          } />
          <Route path="/ux-test/case-original" element={
            <RequireAuth><CaseManagement /></RequireAuth>
          } />
          <Route path="/ux-test/case-enhanced" element={
            <RequireAuth><EnhancedCaseManagement /></RequireAuth>
          } />
        </>
      )}
      
      {/* 默認重定向 */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

// UX增強切換工具 (開發環境使用)
export const UXEnhancementToggle: React.FC = () => {
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  const [config, setConfig] = React.useState(UX_ENHANCEMENT_CONFIG);

  const toggleFeature = (feature: keyof typeof UX_ENHANCEMENT_CONFIG) => {
    const newConfig = { ...config, [feature]: !config[feature] };
    setConfig(newConfig);
    
    // 更新全局配置
    Object.assign(UX_ENHANCEMENT_CONFIG, newConfig);
    
    // 刷新頁面以應用更改
    window.location.reload();
  };

  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      background: 'rgba(0,0,0,0.8)',
      color: 'white',
      padding: '16px',
      borderRadius: '8px',
      fontSize: '12px',
      zIndex: 9999,
      minWidth: '200px'
    }}>
      <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>
        🎨 UX Enhancement Toggle
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <label>
          <input
            type="checkbox"
            checked={config.USE_ENHANCED_LOGIN}
            onChange={() => toggleFeature('USE_ENHANCED_LOGIN')}
          />
          <span style={{ marginLeft: '8px' }}>Enhanced Login</span>
        </label>
        
        <label>
          <input
            type="checkbox"
            checked={config.USE_ENHANCED_DASHBOARD}
            onChange={() => toggleFeature('USE_ENHANCED_DASHBOARD')}
          />
          <span style={{ marginLeft: '8px' }}>Enhanced Dashboard</span>
        </label>
        
        <label>
          <input
            type="checkbox"
            checked={config.USE_ENHANCED_CASE_MANAGEMENT}
            onChange={() => toggleFeature('USE_ENHANCED_CASE_MANAGEMENT')}
          />
          <span style={{ marginLeft: '8px' }}>Enhanced Case Mgmt</span>
        </label>
      </div>
      
      <div style={{ marginTop: '8px', fontSize: '10px', opacity: 0.7 }}>
        Toggle features and reload to see changes
      </div>
    </div>
  );
};

export default EnhancedAppRoutes;
