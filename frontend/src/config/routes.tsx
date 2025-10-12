import React, { lazy } from 'react';
import { Navigate } from 'react-router-dom';
import { RequireAuth } from '../components/RequireAuth';

// 懶加載頁面組件
const Dashboard = lazy(() => import('../pages/Dashboard'));
const CaseManagement = lazy(() => import('../pages/CaseManagement'));
const CaseDetail = lazy(() => import('../pages/CaseDetail'));
const ClientManagement = lazy(() => import('../pages/ClientManagement'));
const UserManagement = lazy(() => import('../pages/UserManagement'));
const DepartmentManagement = lazy(() => import('../pages/DepartmentManagement'));
const ExpenseManagement = lazy(() => import('../pages/ExpenseManagement'));
const FinancialManagement = lazy(() => import('../pages/FinancialManagement'));
const IntermediaryManagement = lazy(() => import('../pages/IntermediaryManagement'));
// const ScheduleManagement = lazy(() => import('../pages/ScheduleManagement')); // 暫時未使用
const TimeManagement = lazy(() => import('../pages/TimeManagement'));
const HolidayManagement = lazy(() => import('../pages/HolidayManagement'));
const MonthlyFundManagement = lazy(() => import('../pages/MonthlyFundManagement'));
const SystemConfigManagement = lazy(() => import('../pages/SystemConfigManagement'));
const ActivityLogManagement = lazy(() => import('../pages/ActivityLogManagement'));
const LetterRegistration = lazy(() => import('../pages/LetterRegistration'));
const LegalConsultationRegistration = lazy(() => import('../pages/LegalConsultationRegistration'));
const RegistrationManagement = lazy(() => import('../pages/RegistrationManagement'));
const BusinessCardManagement = lazy(() => import('../pages/BusinessCardManagement'));
const BusinessCardDetail = lazy(() => import('../pages/BusinessCardDetail'));
const IndustryManagement = lazy(() => import('../pages/IndustryManagement'));
const VendorManagement = lazy(() => import('../pages/VendorManagement'));
const FixedExpenseManagement = lazy(() => import('../pages/FixedExpenseManagement'));
const EquipmentPurchaseManagement = lazy(() => import('../pages/EquipmentPurchaseManagement'));
const SoftwareRenewalManagement = lazy(() => import('../pages/SoftwareRenewalManagement'));
const SoftwareRenewalDetail = lazy(() => import('../pages/SoftwareRenewalDetail'));
const RoomManagement = lazy(() => import('../pages/RoomManagement'));
const RoomBooking = lazy(() => import('../pages/RoomBooking'));
const LeaveRequestManagement = lazy(() => import('../pages/LeaveRequestManagement'));
const LeaveApproval = lazy(() => import('../pages/LeaveApproval'));
const LeaveExemptionManagement = lazy(() => import('../pages/LeaveExemptionManagement'));
const DocumentManagement = lazy(() => import('../pages/DocumentManagement'));
const MessageManagement = lazy(() => import('../pages/MessageManagement'));
const NotificationManagement = lazy(() => import('../pages/NotificationManagement'));
const NotificationDetail = lazy(() => import('../pages/NotificationDetail'));
const NotificationEdit = lazy(() => import('../pages/NotificationEdit'));

// 知識管理系統頁面
const KnowledgeManagement = lazy(() => import('../pages/KnowledgeManagement'));
const KnowledgeCategoryManagement = lazy(() => import('../pages/KnowledgeCategoryManagement'));
const KnowledgeDocumentManagement = lazy(() => import('../pages/KnowledgeDocumentManagement'));
const KnowledgeTemplateManagement = lazy(() => import('../pages/KnowledgeTemplateManagement'));
const KnowledgeCaseManagement = lazy(() => import('../pages/KnowledgeCaseManagement'));
const KnowledgeSearch = lazy(() => import('../pages/KnowledgeSearch'));

// 不需要懶加載的基礎組件
import { Login } from '../pages/Login';
import ForgotPassword from '../pages/ForgotPassword';
// import TestLogout from '../pages/TestLogout'; // 文件不存在，暫時註釋

// 路由配置類型
export interface RouteConfig {
  path: string;
  element: React.ReactNode;
  requireAuth?: boolean;
  requireAdmin?: boolean;
  meta?: {
    title?: string;
    description?: string;
    keywords?: string[];
  };
}

// 創建需要認證的組件
const createAuthRoute = (Component: React.ComponentType, requireAdmin = false) => (
  <RequireAuth requireAdmin={requireAdmin}>
    <Component />
  </RequireAuth>
);

// 基礎路由配置
export const publicRoutes: RouteConfig[] = [
  {
    path: '/login',
    element: <Login />,
    meta: {
      title: '用戶登錄',
      description: '律師事務所管理系統登錄頁面'
    }
  },
  {
    path: '/forgot-password',
    element: <ForgotPassword />,
    meta: {
      title: '忘記密碼',
      description: '重置密碼頁面'
    }
  }
];

// 需要認證的路由配置
export const protectedRoutes: RouteConfig[] = [
  {
    path: '/dashboard',
    element: <Dashboard />,
    requireAuth: true,
    meta: {
      title: '儀表板',
      description: '律師事務所管理系統主頁面'
    }
  },
  // 案件管理
  {
    path: '/cases',
    element: createAuthRoute(CaseManagement),
    requireAuth: true,
    meta: {
      title: '案件管理',
      description: '管理所有法律案件'
    }
  },
  {
    path: '/cases/:id',
    element: createAuthRoute(CaseDetail),
    requireAuth: true,
    meta: {
      title: '案件詳情'
    }
  },
  // 客戶管理
  {
    path: '/clients',
    element: createAuthRoute(ClientManagement),
    requireAuth: true,
    meta: {
      title: '客戶管理',
      description: '管理客戶資料和聯絡資訊'
    }
  },
  // 財務管理
  {
    path: '/expenses',
    element: createAuthRoute(ExpenseManagement),
    requireAuth: true,
    meta: {
      title: '支出管理'
    }
  },
  {
    path: '/financial',
    element: createAuthRoute(FinancialManagement),
    requireAuth: true,
    meta: {
      title: '財務管理'
    }
  },
  // 人員管理
  {
    path: '/intermediaries',
    element: createAuthRoute(IntermediaryManagement),
    requireAuth: true,
    meta: {
      title: '中介人管理'
    }
  },
  // 時間管理
  {
    path: '/schedules',
    element: createAuthRoute(TimeManagement),
    requireAuth: true,
    meta: {
      title: '行程管理'
    }
  },
  {
    path: '/time-management',
    element: createAuthRoute(TimeManagement),
    requireAuth: true,
    meta: {
      title: '時間管理'
    }
  },
  {
    path: '/holidays',
    element: createAuthRoute(HolidayManagement),
    requireAuth: true,
    meta: {
      title: '假期管理'
    }
  }
];

// 管理員專用路由
export const adminRoutes: RouteConfig[] = [
  {
    path: '/monthly-funds',
    element: createAuthRoute(MonthlyFundManagement, true),
    requireAuth: true,
    requireAdmin: true,
    meta: {
      title: '月度基金管理'
    }
  },
  {
    path: '/users',
    element: createAuthRoute(UserManagement, true),
    requireAuth: true,
    requireAdmin: true,
    meta: {
      title: '用戶管理'
    }
  },
  {
    path: '/departments',
    element: createAuthRoute(DepartmentManagement, true),
    requireAuth: true,
    requireAdmin: true,
    meta: {
      title: '部門管理',
      description: '管理部門組織架構和用戶分配'
    }
  },
  {
    path: '/system-configs',
    element: createAuthRoute(SystemConfigManagement, true),
    requireAuth: true,
    requireAdmin: true,
    meta: {
      title: '系統配置'
    }
  },
  {
    path: '/activity-logs',
    element: createAuthRoute(ActivityLogManagement, true),
    requireAuth: true,
    requireAdmin: true,
    meta: {
      title: '活動日誌'
    }
  },
  {
    path: '/leave-approval',
    element: createAuthRoute(LeaveApproval, true),
    requireAuth: true,
    requireAdmin: true,
    meta: {
      title: '請假審批'
    }
  },
  {
    path: '/leave-exemptions',
    element: createAuthRoute(LeaveExemptionManagement, true),
    requireAuth: true,
    requireAdmin: true,
    meta: {
      title: '請假豁免管理'
    }
  }
];

// 業務功能路由
export const businessRoutes: RouteConfig[] = [
  // 登記管理
  {
    path: '/letter-registrations',
    element: createAuthRoute(LetterRegistration),
    requireAuth: true,
    meta: {
      title: '信件登記'
    }
  },
  {
    path: '/legal-consultations',
    element: createAuthRoute(LegalConsultationRegistration),
    requireAuth: true,
    meta: {
      title: '法律諮詢登記'
    }
  },
  {
    path: '/registration',
    element: createAuthRoute(RegistrationManagement),
    requireAuth: true,
    meta: {
      title: '登記管理'
    }
  },
  // 名片管理
  {
    path: '/business-cards',
    element: createAuthRoute(BusinessCardManagement),
    requireAuth: true,
    meta: {
      title: '名片管理'
    }
  },
  {
    path: '/business-cards/:id',
    element: createAuthRoute(BusinessCardDetail),
    requireAuth: true,
    meta: {
      title: '名片詳情'
    }
  },
  // 基礎資料管理
  {
    path: '/industries',
    element: createAuthRoute(IndustryManagement),
    requireAuth: true,
    meta: {
      title: '行業管理'
    }
  },
  {
    path: '/vendors',
    element: createAuthRoute(VendorManagement),
    requireAuth: true,
    meta: {
      title: '供應商管理'
    }
  },
  // 資產管理
  {
    path: '/fixed-expenses',
    element: createAuthRoute(FixedExpenseManagement),
    requireAuth: true,
    meta: {
      title: '固定支出管理'
    }
  },
  {
    path: '/equipment-purchases',
    element: createAuthRoute(EquipmentPurchaseManagement),
    requireAuth: true,
    meta: {
      title: '設備採購管理'
    }
  },
  {
    path: '/software-renewals',
    element: createAuthRoute(SoftwareRenewalManagement),
    requireAuth: true,
    meta: {
      title: '軟體續約管理'
    }
  },
  {
    path: '/software-renewals/:id',
    element: createAuthRoute(SoftwareRenewalDetail),
    requireAuth: true,
    meta: {
      title: '軟體續約詳情'
    }
  },
  // 會議室管理
  {
    path: '/rooms',
    element: createAuthRoute(RoomManagement),
    requireAuth: true,
    meta: {
      title: '會議室管理'
    }
  },
  {
    path: '/room-bookings',
    element: createAuthRoute(RoomBooking),
    requireAuth: true,
    meta: {
      title: '會議室預訂'
    }
  },
  // 請假管理
  {
    path: '/leave-requests',
    element: createAuthRoute(LeaveRequestManagement),
    requireAuth: true,
    meta: {
      title: '請假申請'
    }
  },
  // 文檔管理
  {
    path: '/documents',
    element: createAuthRoute(DocumentManagement),
    requireAuth: true,
    meta: {
      title: '文檔管理'
    }
  },
  // 消息管理
  {
    path: '/messages',
    element: createAuthRoute(MessageManagement),
    requireAuth: true,
    meta: {
      title: '消息管理'
    }
  },
  {
    path: '/notifications',
    element: createAuthRoute(NotificationManagement),
    requireAuth: true,
    meta: {
      title: '通知管理'
    }
  },
  {
    path: '/notifications/:id',
    element: createAuthRoute(NotificationDetail),
    requireAuth: true,
    meta: {
      title: '通知詳情'
    }
  },
  {
    path: '/notifications/:id/edit',
    element: createAuthRoute(NotificationEdit),
    requireAuth: true,
    meta: {
      title: '編輯通知'
    }
  }
];

// 知識管理路由
export const knowledgeRoutes: RouteConfig[] = [
  {
    path: '/knowledge',
    element: createAuthRoute(KnowledgeManagement),
    requireAuth: true,
    meta: {
      title: '知識管理',
      description: '法律知識庫管理系統'
    }
  },
  {
    path: '/knowledge/categories',
    element: createAuthRoute(KnowledgeCategoryManagement),
    requireAuth: true,
    meta: {
      title: '知識分類管理'
    }
  },
  {
    path: '/knowledge/documents',
    element: createAuthRoute(KnowledgeDocumentManagement),
    requireAuth: true,
    meta: {
      title: '知識文檔管理'
    }
  },
  {
    path: '/knowledge/templates',
    element: createAuthRoute(KnowledgeTemplateManagement),
    requireAuth: true,
    meta: {
      title: '知識範本管理'
    }
  },
  {
    path: '/knowledge/cases',
    element: createAuthRoute(KnowledgeCaseManagement),
    requireAuth: true,
    meta: {
      title: '知識案例管理'
    }
  },
  {
    path: '/knowledge/search',
    element: createAuthRoute(KnowledgeSearch),
    requireAuth: true,
    meta: {
      title: '知識檢索'
    }
  }
];

// 測試路由
export const testRoutes: RouteConfig[] = [
  // {
  //   path: '/test-logout',
  //   element: createAuthRoute(TestLogout),
  //   requireAuth: true,
  //   meta: {
  //     title: '登出測試'
  //   }
  // } // 文件不存在，暫時註釋
];

// 合併所有路由
export const allRoutes: RouteConfig[] = [
  ...publicRoutes,
  ...protectedRoutes,
  ...adminRoutes,
  ...businessRoutes,
  ...knowledgeRoutes,
  ...testRoutes,
  // 默認重定向
  {
    path: '*',
    element: <Navigate to="/login" />
  }
];

// 導出路由組配置
export const routeGroups = {
  public: publicRoutes,
  protected: protectedRoutes,
  admin: adminRoutes,
  business: businessRoutes,
  knowledge: knowledgeRoutes,
  test: testRoutes
};

export default allRoutes;
