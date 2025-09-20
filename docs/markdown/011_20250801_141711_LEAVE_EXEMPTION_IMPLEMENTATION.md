# 免審批機制完整實現文檔

## 📋 概述

免審批機制是律師事務所管理系統中請假管理模塊的重要功能，允許特定用戶的請假申請自動批准，無需管理員手動審批。

## 🏗️ 架構設計

### 數據庫設計

```sql
-- 免審批用戶表
CREATE TABLE "leave_approval_exemptions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "reason" TEXT,  -- 免審批原因
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "leave_approval_exemptions_pkey" PRIMARY KEY ("id")
);
```

### 核心邏輯流程

1. **請假申請提交**
   - 用戶提交請假申請
   - 系統檢查用戶是否為免審批用戶
   - 如果是免審批用戶，直接設置狀態為 `APPROVED`
   - 如果不是，設置狀態為 `PENDING`

2. **自動批准流程**
   - 免審批用戶的申請立即生效
   - 自動創建對應的日程記錄
   - 返回「請假申請已自動批准」消息

3. **衝突檢測**
   - 即使是免審批用戶，仍會檢測時間衝突
   - 如果有衝突，申請會被拒絕

## 🔧 後端實現

### 控制器方法

```typescript
// 獲取免審批用戶列表
export const getLeaveExemptions = async (req: AuthenticatedRequest, res: Response)

// 添加免審批用戶
export const addLeaveExemption = async (req: AuthenticatedRequest, res: Response)

// 移除免審批用戶
export const removeLeaveExemption = async (req: AuthenticatedRequest, res: Response)

// 檢查用戶免審批狀態
export const checkLeaveExemption = async (req: AuthenticatedRequest, res: Response)
```

### API 路由

```typescript
// 免審批用戶管理路由
router.get('/exemptions', authenticateToken, getLeaveExemptions);
router.post('/exemptions', authenticateToken, addLeaveExemption);
router.delete('/exemptions/:userId', authenticateToken, removeLeaveExemption);
router.get('/exemptions/:userId', authenticateToken, checkLeaveExemption);
```

### 請假申請創建邏輯

```typescript
// 檢查是否為免審批用戶
const exemption = await prisma.leaveApprovalExemption.findUnique({
  where: { userId }
});

// 創建請假申請時根據免審批狀態設置
const leaveRequest = await prisma.leaveRequest.create({
  data: {
    userId,
    leaveType,
    startDate: start,
    endDate: end,
    totalDays,
    reason,
    status: exemption ? 'APPROVED' : 'PENDING',
    approvedById: exemption ? userId : null,
    approvedAt: exemption ? new Date() : null
  }
});

// 如果免審批，自動創建對應的 Schedule 記錄
if (exemption) {
  await prisma.schedule.create({
    data: {
      title: `${leaveRequest.leaveType} 請假`,
      description: reason,
      startTime: start,
      endTime: end,
      type: 'LEAVE_REQUEST',
      status: 'CONFIRMED',
      isAllDay: true,
      priority: 'MEDIUM',
      assignedToId: userId,
      createdById: userId
    }
  });
}
```

## 🎨 前端實現

### 免審批管理頁面

**文件位置**: `frontend/src/pages/LeaveExemptionManagement.tsx`

**主要功能**:
- 免審批用戶列表查看
- 添加新的免審批用戶
- 移除免審批權限
- 權限控制（僅管理員可操作）

**界面特點**:
- 清晰的用戶信息顯示
- 免審批原因記錄
- 設置時間追蹤
- 確認對話框防止誤操作

### 路由配置

```typescript
// App.tsx
<Route
  path="/leave-exemptions"
  element={
    <RequireAuth requireAdmin>
      <LeaveExemptionManagement />
    </RequireAuth>
  }
/>
```

### 導航菜單

```typescript
// Layout.tsx
<NavLink href="/leave-exemptions">免審批管理</NavLink>
```

## 🔐 權限控制

### 管理員權限
- 只有 `ADMIN` 角色的用戶可以管理免審批用戶
- 所有免審批相關操作都需要管理員權限
- 操作日誌記錄所有免審批設置變更

### 用戶權限
- 普通用戶無法查看或修改免審批設置
- 免審批用戶的請假申請自動批准
- 非免審批用戶的申請需要管理員審批

## 📊 API 端點

### 免審批用戶管理

| 方法 | 端點 | 描述 | 權限 |
|------|------|------|------|
| GET | `/api/leave-requests/exemptions` | 獲取免審批用戶列表 | ADMIN |
| POST | `/api/leave-requests/exemptions` | 添加免審批用戶 | ADMIN |
| DELETE | `/api/leave-requests/exemptions/:userId` | 移除免審批用戶 | ADMIN |
| GET | `/api/leave-requests/exemptions/:userId` | 檢查用戶免審批狀態 | ADMIN |

### 請假申請相關

| 方法 | 端點 | 描述 | 權限 |
|------|------|------|------|
| POST | `/api/leave-requests` | 創建請假申請 | 所有用戶 |
| GET | `/api/leave-requests` | 獲取請假申請列表 | 所有用戶 |
| GET | `/api/leave-requests/pending` | 獲取待審批申請 | ADMIN |
| PUT | `/api/leave-requests/:id/approve` | 審批請假申請 | ADMIN |

## 🧪 測試

### 測試腳本

**文件位置**: `backend/src/scripts/testLeaveExemption.ts`

**測試內容**:
1. 創建測試用戶
2. 設置免審批權限
3. 創建免審批用戶的請假申請
4. 驗證免審批狀態
5. 檢查請假申請狀態
6. 清理測試數據

### 運行測試

```bash
cd backend
npx ts-node src/scripts/testLeaveExemption.ts
```

## 📈 使用場景

### 適用對象
- 高級律師或合夥人
- 需要快速請假流程的資深員工
- 特殊職位的管理人員

### 設置流程
1. 管理員登入系統
2. 進入「免審批管理」頁面
3. 選擇要設置的用戶
4. 填寫免審批原因（可選）
5. 確認設置

### 移除流程
1. 管理員進入「免審批管理」頁面
2. 找到要移除的用戶
3. 點擊「移除」按鈕
4. 確認移除操作

## 🔄 工作流程

### 免審批用戶請假流程
```
用戶提交請假申請
    ↓
系統檢查免審批狀態
    ↓
是免審批用戶？
    ↓
是 → 自動批准 → 創建日程記錄 → 完成
    ↓
否 → 等待管理員審批 → 管理員審批 → 完成
```

### 管理員設置流程
```
管理員登入系統
    ↓
進入免審批管理頁面
    ↓
選擇用戶並設置免審批
    ↓
系統驗證並保存設置
    ↓
設置完成
```

## ⚠️ 注意事項

### 安全考慮
- 只有管理員可以設置免審批權限
- 所有操作都有權限驗證
- 操作日誌記錄所有變更

### 業務邏輯
- 免審批用戶仍會進行時間衝突檢測
- 移除免審批權限不會影響已批准的請假申請
- 免審批設置可以隨時修改

### 數據完整性
- 免審批用戶與請假申請有外鍵關聯
- 刪除用戶時會自動清理免審批記錄
- 所有操作都有事務保護

## 🎯 總結

免審批機制提供了靈活的請假管理解決方案，既滿足了高級員工的快速請假需求，又保持了系統的安全性和可控性。通過完整的權限控制、操作日誌和衝突檢測，確保了系統的穩定性和可靠性。 