import React, { useState } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { Modal } from 'antd';
import { useAuth } from '../../contexts/AuthContext';
import { createPortal } from 'react-dom';

// 導覽模塊配置接口
export interface NavigationModule {
  id: string;
  name: string;
  description: string;
  icon: string;
  path: string;
  color: string;
  category: 'core' | 'knowledge' | 'management' | 'financial' | 'system' | 'registration';
  permissions?: string[]; // 權限控制
  isActive?: boolean; // 動態啟用/禁用
}

// 分類配置接口
export interface NavigationCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  permissions?: string[];
}

// 組件屬性接口
export interface SidebarNavigationProps {
  modules: NavigationModule[];
  categories: NavigationCategory[];
  userPermissions?: string[];
  defaultExpandedCategories?: string[];
  onModuleClick?: (module: NavigationModule) => void;
  onCategoryToggle?: (categoryId: string) => void;
  className?: string;
}

// 浮動按鈕 - 使用透明風格和三角形箭號圖示
const FloatingButton = styled.button<{ $isOpen: boolean }>`
  position: fixed;
  left: ${props => props.$isOpen ? '360px' : '20px'};
  top: 50%;
  transform: translateY(-50%);
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: rgba(59, 130, 246, 0.1);
  backdrop-filter: blur(10px);
  border: 2px solid rgba(59, 130, 246, 0.3);
  color: #3b82f6;
  font-size: 16px;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.2);
  transition: all 0.3s ease;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    transform: translateY(-50%) scale(1.1);
    background: rgba(59, 130, 246, 0.2);
    border-color: rgba(59, 130, 246, 0.5);
    box-shadow: 0 6px 20px rgba(59, 130, 246, 0.3);
  }
  
  @media (max-width: 768px) {
    left: ${props => props.$isOpen ? '280px' : '10px'};
    width: 45px;
    height: 45px;
    font-size: 14px;
  }
  
  @media (max-width: 480px) {
    left: ${props => props.$isOpen ? '240px' : '10px'};
    width: 40px;
    height: 40px;
    font-size: 12px;
  }
`;

// 側欄容器 - 使用透明風格
const SidebarContainer = styled.div<{ $isOpen: boolean }>`
  position: fixed;
  left: ${props => props.$isOpen ? '0' : '-400px'};
  top: 0;
  width: 400px;
  height: 100vh;
  background: rgba(30, 41, 59, 0.95);
  backdrop-filter: blur(20px);
  box-shadow: ${props => props.$isOpen ? '4px 0 20px rgba(0, 0, 0, 0.3)' : 'none'};
  transition: left 0.3s ease;
  z-index: 999;
  overflow-y: auto;
  border-right: 1px solid rgba(255, 255, 255, 0.1);
  
  @media (max-width: 768px) {
    width: 320px;
    left: ${props => props.$isOpen ? '0' : '-320px'};
  }
  
  @media (max-width: 480px) {
    width: 280px;
    left: ${props => props.$isOpen ? '0' : '-280px'};
  }
`;

// 側欄頭部 - 透明風格
const SidebarHeader = styled.div`
  padding: 25px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
`;

const SidebarTitle = styled.h2`
  color: white;
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 10px;
  word-break: break-word;
`;

const SidebarSubtitle = styled.p`
  color: rgba(255, 255, 255, 0.7);
  margin: 5px 0 0 0;
  font-size: 0.9rem;
  word-break: break-word;
`;

// 分類容器
const CategoryContainer = styled.div`
  margin: 15px 0;
  position: relative;
  z-index: 1;
`;

const CategoryHeader = styled.div<{ color: string }>`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px 20px;
  color: white;
  font-weight: 600;
  font-size: 1rem;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(5px);
  border-left: 4px solid ${props => props.color};
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }
`;

const CategoryIcon = styled.span`
  font-size: 1.2rem;
  flex-shrink: 0;
`;

const CategoryName = styled.span`
  flex: 1;
  word-break: break-word;
`;

const CategoryToggle = styled.span<{ $isExpanded: boolean }>`
  transition: transform 0.2s ease;
  transform: rotate(${props => props.$isExpanded ? '90deg' : '0deg'});
  flex-shrink: 0;
`;

// 模塊列表
const ModuleList = styled.div<{ $isExpanded: boolean }>`
  max-height: ${props => props.$isExpanded ? '500px' : '0'};
  overflow: hidden;
  transition: max-height 0.3s ease;
  position: relative;
  z-index: 1;
`;

const ModuleItem = styled.div<{ color: string; disabled?: boolean }>`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 15px 20px 15px 45px;
  color: ${props => props.disabled ? 'rgba(255, 255, 255, 0.4)' : 'rgba(255, 255, 255, 0.9)'};
  cursor: ${props => props.disabled ? 'not-allowed' : 'pointer'};
  transition: all 0.2s ease;
  border-left: 3px solid transparent;
  background: rgba(255, 255, 255, 0.02);
  
  &:hover {
    background: ${props => props.disabled ? 'rgba(255, 255, 255, 0.02)' : 'rgba(255, 255, 255, 0.08)'};
    border-left-color: ${props => props.disabled ? 'transparent' : props.color};
    color: ${props => props.disabled ? 'rgba(255, 255, 255, 0.4)' : 'white'};
  }
`;

const ModuleIcon = styled.span`
  font-size: 1.1rem;
  width: 20px;
  text-align: center;
  flex-shrink: 0;
  margin-top: 2px;
`;

const ModuleContent = styled.div`
  flex: 1;
  min-width: 0;
`;

const ModuleName = styled.div`
  font-weight: 500;
  font-size: 0.95rem;
  margin-bottom: 4px;
  word-break: break-word;
  line-height: 1.3;
`;

const ModuleDescription = styled.div`
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.6);
  line-height: 1.4;
  word-break: break-word;
`;

// 遮罩層
const Overlay = styled.div<{ $isOpen: boolean }>`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(5px);
  opacity: ${props => props.$isOpen ? '1' : '0'};
  visibility: ${props => props.$isOpen ? 'visible' : 'hidden'};
  transition: all 0.3s ease;
  z-index: 998;
`;

// 搜索容器
const SearchContainer = styled.div`
  padding: 20px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 12px 15px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  color: white;
  font-size: 0.9rem;
  
  &::placeholder {
    color: rgba(255, 255, 255, 0.5);
  }
  
  &:focus {
    outline: none;
    border-color: #3b82f6;
    background: rgba(255, 255, 255, 0.15);
  }
`;

// 用戶信息區域樣式
const UserSection = styled.div`
  padding: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
`;

const UserInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  padding: 10px;
  border-radius: 8px;
  transition: all 0.2s ease;
  
  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }
`;

const UserAvatar = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.8) 0%, rgba(96, 165, 250, 0.8) 100%);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-weight: 600;
  font-size: 1rem;
  flex-shrink: 0;
`;

const UserDetails = styled.div`
  flex: 1;
  min-width: 0;
`;

const UserName = styled.div`
  color: #ffffff;
  font-weight: 600;
  font-size: 0.95rem;
  margin-bottom: 2px;
  word-break: break-word;
`;

const UserRole = styled.div`
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const DropdownArrow = styled.span<{ $isOpen: boolean }>`
  transition: transform 0.2s ease;
  transform: rotate(${props => props.$isOpen ? '180deg' : '0deg'});
  flex-shrink: 0;
`;

const ChevronDownIcon = styled.span`
  font-size: 1rem;
`;

const UserDropdown = styled.div<{ $show: boolean }>`
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: transparent;
  opacity: ${props => props.$show ? 1 : 0};
  visibility: ${props => props.$show ? 'visible' : 'hidden'};
  transition: all 0.2s ease;
  z-index: 99999;
  pointer-events: ${props => props.$show ? 'auto' : 'none'};
  display: flex;
  justify-content: flex-start;
  align-items: flex-start;
`;

const UserDropdownContent = styled.div`
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 8px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.2);
  min-width: 200px;
  transform: translateY(-10px);
  animation: slideIn 0.2s ease forwards;
  z-index: 100000;
  position: relative;
  
  @keyframes slideIn {
    to {
      transform: translateY(0);
    }
  }
`;

const DropdownItem = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border: none;
  background: transparent;
  color: #374151;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: left;
  
  &:first-child {
    border-radius: 8px 8px 0 0;
  }
  
  &:last-child {
    border-radius: 0 0 8px 8px;
  }
  
  &:hover {
    background: rgba(248, 250, 252, 0.8);
    color: #1e293b;
  }
  
  &.danger {
    color: #dc2626;
    
    &:hover {
      background: rgba(254, 242, 242, 0.8);
      color: #dc2626;
    }
  }
`;

const Divider = styled.div`
  height: 1px;
  background: rgba(229, 231, 235, 0.5);
  margin: 4px 0;
`;

// 使用 Portal 將下拉選單渲染到 body，避免被側欄內的堆疊上下文影響
const DropdownPortal: React.FC<{ show: boolean; onClose: () => void; children: React.ReactNode }> = ({ show, onClose, children }) => {
  if (typeof document === 'undefined') return null;
  return createPortal(
    <UserDropdown $show={show} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ paddingLeft: 20, paddingTop: 20, display: 'flex', justifyContent: 'flex-start', alignItems: 'flex-start' }}>
        {children}
      </div>
    </UserDropdown>,
    document.body
  );
};

export const SidebarNavigation: React.FC<SidebarNavigationProps> = ({
  modules,
  categories,
  userPermissions = [],
  defaultExpandedCategories = [],
  onModuleClick,
  onCategoryToggle,
  className
}) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<string[]>(defaultExpandedCategories);
  const [searchTerm, setSearchTerm] = useState('');
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  // 重置所有狀態到初始值
  const resetToInitialState = () => {
    setExpandedCategories(defaultExpandedCategories);
    setSearchTerm('');
    setShowUserDropdown(false);
  };

  // 權限檢查函數 - 優先使用傳入的 userPermissions，如果沒有則使用用戶角色
  const hasPermission = (requiredPermissions?: string[]) => {
    if (!requiredPermissions || requiredPermissions.length === 0) return true;
    
    // 如果有傳入的 userPermissions，使用它進行檢查
    if (userPermissions && userPermissions.length > 0) {
      return requiredPermissions.some(permission => userPermissions.includes(permission));
    }
    
    // 如果沒有傳入 userPermissions，使用用戶角色進行檢查
    if (user && user.role) {
      return requiredPermissions.includes(user.role);
    }
    
    return false;
  };

  // 處理分類展開/收縮
  const toggleCategory = (categoryId: string) => {
    const newExpandedCategories = expandedCategories.includes(categoryId) 
      ? expandedCategories.filter(id => id !== categoryId)
      : [...expandedCategories, categoryId];
    
    setExpandedCategories(newExpandedCategories);
    onCategoryToggle?.(categoryId);
  };

  // 處理模塊點擊
  const handleModuleClick = (module: NavigationModule) => {
    if (!module.isActive || !hasPermission(module.permissions)) return;
    
    onModuleClick?.(module);
    navigate(module.path);
    setIsOpen(false);
  };

  // 用戶相關處理函數
  const handleLogout = () => {
    console.log('handleLogout 被調用，用戶角色:', user?.role);
    setShowUserDropdown(false);
    
    Modal.confirm({
      title: '確認登出',
      content: '您確定要登出系統嗎？',
      okText: '確認登出',
      cancelText: '取消',
      okType: 'danger',
      centered: true,
      onOk: async () => {
        try {
          console.log('開始執行登出...');
          await logout();
          console.log('登出成功，跳轉到登入頁面');
          navigate('/login');
        } catch (error) {
          console.error('登出失敗:', error);
          navigate('/login');
        }
      }
    });
  };

  const handleProfile = () => {
    setShowUserDropdown(false);
    console.log('打開用戶個人資料');
  };

  const handleSettings = () => {
    setShowUserDropdown(false);
    navigate('/system-configs');
  };

  const getInitials = (name: string) => {
    if (!name) return 'U';
    const names = name.split(' ');
    if (names.length >= 2) {
      return (names[0][0] + names[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const getRoleDisplayName = (role: string) => {
    const roleMap: { [key: string]: string } = {
      'ADMIN': '管理員',
      'STAFF': '員工',
      'USER': '用戶',
      'LAWYER': '律師'
    };
    return roleMap[role] || role;
  };

  // 篩選模塊（包含權限和搜索）
  const filteredModules = modules.filter(module => {
    const matchesSearch = module.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         module.description.toLowerCase().includes(searchTerm.toLowerCase());
    const hasAccess = hasPermission(module.permissions);
    return matchesSearch && hasAccess;
  });

  // 按分類分組模塊
  const groupedModules = categories
    .filter(category => hasPermission(category.permissions))
    .map(category => ({
      ...category,
      modules: filteredModules.filter(module => module.category === category.id)
    }))
    .filter(category => category.modules.length > 0);

  // 處理側欄開關
  const handleSidebarToggle = () => {
    if (!isOpen) {
      // 打開側欄時重置狀態
      resetToInitialState();
    }
    setIsOpen(!isOpen);
  };

  return (
    <>
      <FloatingButton 
        $isOpen={isOpen} 
        onClick={handleSidebarToggle}
        title="打開導覽"
      >
        {isOpen ? '◀' : '▶'}
      </FloatingButton>

      <Overlay $isOpen={isOpen} onClick={() => {
        setIsOpen(false);
        // 關閉側欄時也重置狀態
        resetToInitialState();
      }} />

      <SidebarContainer $isOpen={isOpen} className={className}>
        <SidebarHeader>
          <SidebarTitle>
            🧭 功能導覽
          </SidebarTitle>
          <SidebarSubtitle>
            快速訪問所有系統功能
          </SidebarSubtitle>
        </SidebarHeader>

        <SearchContainer>
          <SearchInput
            type="text"
            placeholder="搜索功能模塊..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </SearchContainer>

        {/* 用戶信息區域 */}
        {user && (
          <UserSection>
            <UserInfo 
              onClick={() => {
                setShowUserDropdown(!showUserDropdown);
              }}
              onBlur={(e) => {
                // 檢查點擊的元素是否在下拉選單內
                if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                  setShowUserDropdown(false);
                }
              }}
            >
                                            <UserAvatar>
                                <span>{getInitials(user.name || user.username)}</span>
                              </UserAvatar>
              <UserDetails>
                <UserName>{user.name || user.username}</UserName>
                <UserRole>{getRoleDisplayName(user.role)}</UserRole>
              </UserDetails>
              <DropdownArrow $isOpen={showUserDropdown}>
                <ChevronDownIcon />
              </DropdownArrow>
            </UserInfo>
            
            <DropdownPortal show={showUserDropdown} onClose={() => setShowUserDropdown(false)}>
              <UserDropdownContent>
                <DropdownItem onClick={handleProfile}>
                  👤 個人資料
                </DropdownItem>
                {user.role === 'ADMIN' && (
                  <DropdownItem onClick={handleSettings}>
                    ⚙️ 系統設定
                  </DropdownItem>
                )}
                <Divider />
                <DropdownItem 
                  className="danger"
                  onClick={handleLogout}
                >
                  🚪 登出
                </DropdownItem>
              </UserDropdownContent>
            </DropdownPortal>
          </UserSection>
        )}

        {groupedModules.map(category => (
          <CategoryContainer key={category.id}>
            <CategoryHeader 
              color={category.color}
              onClick={() => toggleCategory(category.id)}
            >
              <CategoryIcon>{category.icon}</CategoryIcon>
              <CategoryName>{category.name}</CategoryName>
              <CategoryToggle $isExpanded={expandedCategories.includes(category.id)}>
                ▶
              </CategoryToggle>
            </CategoryHeader>
            
            <ModuleList $isExpanded={expandedCategories.includes(category.id)}>
              {category.modules.map(module => (
                <ModuleItem
                  key={module.id}
                  color={module.color}
                  disabled={!module.isActive}
                  onClick={() => handleModuleClick(module)}
                >
                  <ModuleIcon>{module.icon}</ModuleIcon>
                  <ModuleContent>
                    <ModuleName>{module.name}</ModuleName>
                    <ModuleDescription>{module.description}</ModuleDescription>
                  </ModuleContent>
                </ModuleItem>
              ))}
            </ModuleList>
          </CategoryContainer>
        ))}
      </SidebarContainer>
    </>
  );
}; 