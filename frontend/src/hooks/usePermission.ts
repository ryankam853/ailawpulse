import { useState, useEffect, useCallback, useMemo } from 'react';

export type Permission = string;
export type Role = string;

export interface PermissionConfig {
  [key: string]: {
    roles: Role[];
    permissions: Permission[];
    children?: PermissionConfig;
  };
}

export interface UsePermissionOptions {
  userRoles?: Role[];
  userPermissions?: Permission[];
  permissionConfig?: PermissionConfig;
  checkMode?: 'strict' | 'loose';
}

export interface UsePermissionReturn {
  // 狀態
  userRoles: Role[];
  userPermissions: Permission[];
  hasRole: (role: Role) => boolean;
  hasAnyRole: (roles: Role[]) => boolean;
  hasAllRoles: (roles: Role[]) => boolean;
  
  // 權限檢查
  hasPermission: (permission: Permission) => boolean;
  hasAnyPermission: (permissions: Permission[]) => boolean;
  hasAllPermissions: (permissions: Permission[]) => boolean;
  
  // 組合檢查
  canAccess: (resource: string, action?: string) => boolean;
  canPerform: (permission: Permission, resource?: string) => boolean;
  
  // 權限管理
  addRole: (role: Role) => void;
  removeRole: (role: Role) => void;
  addPermission: (permission: Permission) => void;
  removePermission: (permission: Permission) => void;
  
  // 工具方法
  getAccessibleResources: () => string[];
  getRolePermissions: (role: Role) => Permission[];
  isAdmin: () => boolean;
}

export function usePermission(options: UsePermissionOptions = {}): UsePermissionReturn {
  const {
    userRoles = [],
    userPermissions = [],
    permissionConfig = {},
    checkMode = 'strict'
  } = options;

  const [roles, setRoles] = useState<Role[]>(userRoles);
  const [permissions, setPermissions] = useState<Permission[]>(userPermissions);

  // 檢查是否有指定角色
  const hasRole = useCallback((role: Role): boolean => {
    return roles.includes(role);
  }, [roles]);

  // 檢查是否有任意一個指定角色
  const hasAnyRole = useCallback((rolesToCheck: Role[]): boolean => {
    return rolesToCheck.some(role => hasRole(role));
  }, [hasRole]);

  // 檢查是否有所有指定角色
  const hasAllRoles = useCallback((rolesToCheck: Role[]): boolean => {
    return rolesToCheck.every(role => hasRole(role));
  }, [hasRole]);

  // 檢查是否有指定權限
  const hasPermission = useCallback((permission: Permission): boolean => {
    return permissions.includes(permission);
  }, [permissions]);

  // 檢查是否有任意一個指定權限
  const hasAnyPermission = useCallback((permissionsToCheck: Permission[]): boolean => {
    return permissionsToCheck.some(permission => hasPermission(permission));
  }, [hasPermission]);

  // 檢查是否有所有指定權限
  const hasAllPermissions = useCallback((permissionsToCheck: Permission[]): boolean => {
    return permissionsToCheck.every(permission => hasPermission(permission));
  }, [hasPermission]);

  // 檢查是否可以訪問資源
  const canAccess = useCallback((resource: string, action?: string): boolean => {
    const resourceConfig = permissionConfig[resource];
    if (!resourceConfig) {
      return checkMode === 'loose';
    }

    // 檢查角色權限
    if (resourceConfig.roles && resourceConfig.roles.length > 0) {
      if (!hasAnyRole(resourceConfig.roles)) {
        return false;
      }
    }

    // 檢查具體權限
    if (action && resourceConfig.permissions && resourceConfig.permissions.length > 0) {
      const requiredPermission = `${resource}:${action}`;
      if (!hasPermission(requiredPermission)) {
        return false;
      }
    }

    return true;
  }, [permissionConfig, hasAnyRole, hasPermission, checkMode]);

  // 檢查是否可以執行操作
  const canPerform = useCallback((permission: Permission, resource?: string): boolean => {
    // 直接權限檢查
    if (hasPermission(permission)) {
      return true;
    }

    // 資源相關權限檢查
    if (resource && permissionConfig[resource]) {
      const resourceConfig = permissionConfig[resource];
      if (resourceConfig.permissions.includes(permission)) {
        return hasAnyRole(resourceConfig.roles);
      }
    }

    return false;
  }, [hasPermission, permissionConfig]);

  // 添加角色
  const addRole = useCallback((role: Role) => {
    if (!hasRole(role)) {
      setRoles(prev => [...prev, role]);
    }
  }, [hasRole]);

  // 移除角色
  const removeRole = useCallback((role: Role) => {
    setRoles(prev => prev.filter(r => r !== role));
  }, []);

  // 添加權限
  const addPermission = useCallback((permission: Permission) => {
    if (!hasPermission(permission)) {
      setPermissions(prev => [...prev, permission]);
    }
  }, [hasPermission]);

  // 移除權限
  const removePermission = useCallback((permission: Permission) => {
    setPermissions(prev => prev.filter(p => p !== permission));
  }, []);

  // 獲取可訪問的資源
  const getAccessibleResources = useCallback((): string[] => {
    return Object.keys(permissionConfig).filter(resource => canAccess(resource));
  }, [permissionConfig, canAccess]);

  // 獲取角色的權限
  const getRolePermissions = useCallback((role: Role): Permission[] => {
    const rolePermissions: Permission[] = [];
    
    Object.entries(permissionConfig).forEach(([resource, config]) => {
      if (config.roles.includes(role)) {
        rolePermissions.push(...config.permissions);
      }
    });
    
    return Array.from(new Set(rolePermissions));
  }, [permissionConfig]);

  // 檢查是否為管理員
  const isAdmin = useCallback((): boolean => {
    return hasRole('admin') || hasRole('superadmin') || hasPermission('*');
  }, [hasRole, hasPermission]);

  // 更新權限配置
  useEffect(() => {
    setRoles(userRoles);
    setPermissions(userPermissions);
  }, [userRoles, userPermissions]);

  return {
    userRoles: roles,
    userPermissions: permissions,
    hasRole,
    hasAnyRole,
    hasAllRoles,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    canAccess,
    canPerform,
    addRole,
    removeRole,
    addPermission,
    removePermission,
    getAccessibleResources,
    getRolePermissions,
    isAdmin
  };
}

export default usePermission;
