# 部門管理功能使用指南

## 📋 功能概述

部門管理功能已成功實現，支持：
- ✅ 樹狀組織架構管理
- ✅ 無限層級子部門
- ✅ 用戶多部門分配
- ✅ 部門負責人管理
- ✅ 部門權限控制
- ✅ 部門文檔管理

## 🗄️ 資料庫結構

### 主要表結構

1. **departments** - 部門主表
   - 支持樹狀結構（parentId）
   - 自動計算層級（level）
   - 支持排序（order）
   - 軟刪除（isActive）

2. **user_departments** - 用戶-部門關聯表
   - 支持用戶屬於多個部門
   - 可設置主要部門（isPrimary）
   - 記錄加入時間（joinedAt）

3. **department_managers** - 部門負責人表
   - 支持多個負責人
   - 記錄任期時間
   - 支持職位標題

4. **department_permissions** - 部門權限表
   - 細粒度權限控制
   - 支持資源和操作級別

5. **department_documents** - 部門文檔表
   - 部門級別文檔共享
   - 支持公開/私有設置

## 🚀 快速開始

### 1. 訪問部門管理

1. 使用管理員帳號登錄系統
2. 在左側導航欄找到「系統設定」分類
3. 點擊「部門管理」（🏢 圖標）

### 2. 創建頂級部門

1. 點擊「添加頂級部門」按鈕
2. 填寫部門信息：
   - **部門名稱**（必填）：如「事務部」
   - **部門代碼**（可選）：如「AFFAIRS」
   - **上級部門**：留空表示頂級部門
   - **部門描述**（可選）
   - **排序**：數字越小越靠前

3. 點擊「確定」創建

### 3. 創建子部門

1. 在部門樹中找到父部門
2. 點擊部門右側的「添加子部門」按鈕
3. 填寫子部門信息（會自動關聯父部門）
4. 點擊「確定」創建

### 4. 編輯部門

1. 點擊部門右側的編輯圖標（鉛筆）
2. 修改部門信息
3. 可以修改上級部門來移動部門
4. 可以啟用/停用部門

### 5. 刪除部門

⚠️ **注意事項：**
- 必須先刪除所有子部門
- 必須先移除部門下的所有用戶
- 刪除操作不可恢復

步驟：
1. 點擊部門右側的刪除圖標（垃圾桶）
2. 在確認對話框中確認刪除

## 📊 統計儀表板

頂部卡片顯示：
- **總部門數**：系統中的所有部門
- **活動部門**：已啟用的部門
- **已停用**：已停用的部門
- **總用戶數**：分配到部門的用戶總數

## 🔌 API 端點

### 部門基本操作

```
POST   /api/departments                    # 創建部門
GET    /api/departments                    # 獲取部門列表（分頁）
GET    /api/departments/tree               # 獲取樹狀結構
GET    /api/departments/stats              # 獲取統計數據
GET    /api/departments/:id                # 獲取部門詳情
PUT    /api/departments/:id                # 更新部門
DELETE /api/departments/:id                # 刪除部門
POST   /api/departments/:id/move           # 移動部門
```

### 用戶管理

```
GET    /api/departments/:id/users          # 獲取部門用戶
POST   /api/departments/users/assign       # 分配用戶到部門
POST   /api/departments/users/batch-assign # 批量分配用戶
DELETE /api/departments/:id/users/:userId  # 移除用戶
```

### 負責人管理

```
POST   /api/departments/managers           # 設置負責人
DELETE /api/departments/managers/:id       # 移除負責人
```

### 權限管理

```
GET    /api/departments/:id/permissions    # 獲取部門權限
```

## 📝 使用示例

### 前端調用示例

```typescript
import { departmentService } from '@/services/departmentService';

// 創建部門
const newDept = await departmentService.createDepartment({
  name: '事務部',
  code: 'AFFAIRS',
  description: '處理日常事務',
  order: 0
});

// 獲取部門樹
const tree = await departmentService.getDepartmentTree();

// 分配用戶到部門
await departmentService.assignUserToDepartment({
  userId: 'user-id',
  departmentId: 'dept-id',
  isPrimary: true
});
```

### 後端調用示例

```typescript
import { departmentService } from './services/departmentService';

// 創建部門
const dept = await departmentService.createDepartment(
  {
    name: '事務部',
    code: 'AFFAIRS'
  },
  createdById
);

// 獲取部門樹
const tree = await departmentService.getDepartmentTree();

// 獲取部門用戶（包含子部門）
const users = await departmentService.getDepartmentUsers(
  deptId,
  true // includeSubDepartments
);
```

## ⚠️ 注意事項

### 數據完整性

1. **刪除限制**
   - 不能刪除有子部門的部門
   - 不能刪除有用戶的部門
   - 建議使用「停用」而非刪除

2. **循環引用檢查**
   - 系統自動防止將部門設為自己的子部門
   - 不能移動到自己的子孫部門下

3. **層級限制**
   - 技術上無限制
   - 建議不超過5層以保持結構清晰

### 性能優化

1. **大量部門時**
   - 使用分頁獲取部門列表
   - 樹狀結構自動緩存
   - 使用搜索功能快速定位

2. **用戶分配**
   - 批量操作時使用批量分配 API
   - 避免頻繁的單個分配

## 🔧 維護和故障排除

### 常見問題

1. **無法刪除部門**
   - 檢查是否有子部門
   - 檢查是否有關聯用戶
   - 查看錯誤提示信息

2. **部門不顯示**
   - 確認部門狀態為「啟用」
   - 刷新頁面重新加載數據
   - 檢查權限設置

3. **用戶分配失敗**
   - 確認用戶和部門都存在
   - 確認部門狀態為「啟用」
   - 檢查是否已存在相同關聯

### 數據庫維護

```sql
-- 查看所有部門
SELECT * FROM departments ORDER BY level, "order";

-- 查看部門用戶關聯
SELECT 
  d.name as department_name,
  u.name as user_name,
  ud."isPrimary"
FROM user_departments ud
JOIN departments d ON ud."departmentId" = d.id
JOIN "User" u ON ud."userId" = u.id;

-- 查看部門層級統計
SELECT level, COUNT(*) as count
FROM departments
GROUP BY level
ORDER BY level;
```

## 📚 相關文檔

- [API 參考文檔](./API_REFERENCE.md)
- [資料庫結構文檔](./DATABASE_SCHEMA.md)
- [系統配置指南](./SYSTEM_CONFIG.md)

## 🎯 下一步開發建議

1. **用戶管理頁面整合**
   - 在用戶列表中顯示部門信息
   - 支持按部門篩選用戶
   - 用戶編輯時選擇部門

2. **權限系統整合**
   - 基於部門的權限控制
   - 部門級別的數據訪問限制

3. **報表功能**
   - 部門業績統計
   - 部門用戶活動報告

4. **工作流程**
   - 部門間協作流程
   - 跨部門審批流程

---

**版本：** 1.0.0
**更新日期：** 2025-01-02
**維護人員：** AI Assistant

