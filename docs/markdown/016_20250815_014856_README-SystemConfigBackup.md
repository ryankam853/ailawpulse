# 系統配置備份與恢復使用指南

## 📋 概述

此工具包提供完整的系統配置數據備份和恢復功能，確保在數據庫重置或系統遷移時能夠快速恢復所有配置數據。

## 🔧 功能特色

### 備份功能
- ✅ 自動創建帶時間戳的備份文件
- ✅ 保存所有系統配置數據（260個配置項，50個分類）
- ✅ 包含完整的元數據信息
- ✅ 生成最新備份的符號鏈接
- ✅ 備份文件驗證機制

### 恢復功能
- ✅ 支持指定備份文件或使用最新備份
- ✅ 提供模擬運行模式（--dry-run）
- ✅ 可選擇只恢復系統配置（--system-only）
- ✅ 支持覆蓋現有配置（--overwrite）
- ✅ 詳細的恢復統計報告

## 📁 文件結構

```
backend/
├── src/scripts/
│   ├── backupSystemConfigs.ts      # 備份腳本
│   ├── restoreSystemConfigs.ts     # 恢復腳本
│   ├── systemConfigBackupHelper.ts # 助手腳本
│   └── README-SystemConfigBackup.md # 使用說明
└── backups/system-configs/
    ├── system-configs-backup-YYYY-MM-DDTHH-mm-ss.json
    └── latest-backup.json          # 最新備份鏈接
```

## 🚀 快速開始

### 1. 創建備份

```bash
# 進入後端目錄
cd backend

# 創建新備份
npx ts-node src/scripts/backupSystemConfigs.ts
```

**輸出示例：**
```
🚀 系統配置備份工具

📊 當前數據庫中有 260 個系統配置
🔄 開始備份系統配置數據...
📊 找到 260 個配置項
💾 備份完成！
📁 備份文件: C:\...\system-configs-backup-2025-08-14T17-38-49.json
✅ 備份文件驗證成功！
```

### 2. 查看備份

```bash
# 列出所有備份
npx ts-node src/scripts/backupSystemConfigs.ts
```

### 3. 恢復配置

```bash
# 模擬運行（查看將要執行的操作，不會修改數據庫）
npx ts-node src/scripts/restoreSystemConfigs.ts --dry-run

# 實際恢復（覆蓋現有配置）
npx ts-node src/scripts/restoreSystemConfigs.ts --overwrite

# 指定備份文件恢復
npx ts-node src/scripts/restoreSystemConfigs.ts -f backup.json -o
```

## 📖 詳細使用說明

### 備份腳本 (backupSystemConfigs.ts)

**功能：**
- 從數據庫中導出所有系統配置
- 生成帶時間戳的JSON備份文件
- 創建最新備份的符號鏈接
- 提供備份文件驗證

**執行：**
```bash
npx ts-node src/scripts/backupSystemConfigs.ts
```

**備份文件內容：**
```json
{
  "metadata": {
    "backupDate": "2025-08-14T17:38:49.000Z",
    "totalConfigs": 260,
    "categories": ["CASE_STATUS", "CLIENT_SOURCE", ...],
    "version": "3.5",
    "description": "律師事務所管理系統 - 系統配置數據備份"
  },
  "configs": [
    {
      "category": "CASE_STATUS",
      "key": "PENDING",
      "label": "待處理",
      "labelEn": "Pending",
      "order": 1,
      "isActive": true,
      "isDefault": true,
      "isSystem": true,
      "description": "案件待處理狀態"
    }
    // ... 更多配置項
  ]
}
```

### 恢復腳本 (restoreSystemConfigs.ts)

**命令行參數：**
- `-f, --file <path>` - 指定備份文件路徑
- `-o, --overwrite` - 覆蓋現有配置
- `-s, --system-only` - 只恢復系統配置
- `-d, --dry-run` - 模擬運行（不修改數據庫）
- `-h, --help` - 顯示幫助信息

**使用範例：**

1. **模擬運行**（推薦先執行）：
```bash
npx ts-node src/scripts/restoreSystemConfigs.ts --dry-run
```

2. **使用最新備份恢復**：
```bash
npx ts-node src/scripts/restoreSystemConfigs.ts --overwrite
```

3. **指定備份文件**：
```bash
npx ts-node src/scripts/restoreSystemConfigs.ts -f "backups/system-configs/system-configs-backup-2025-08-14T17-38-49.json" -o
```

4. **只恢復系統配置**：
```bash
npx ts-node src/scripts/restoreSystemConfigs.ts --system-only --overwrite
```

**恢復統計報告：**
```
📊 恢復統計:
  - 總處理數: 260
  - 新創建: 0
  - 已更新: 260
  - 已跳過: 0
  - 錯誤數: 0
```

### 助手腳本 (systemConfigBackupHelper.ts)

提供交互式演示和使用說明：

```bash
npx ts-node src/scripts/systemConfigBackupHelper.ts
```

## 💡 使用場景

### 1. 數據庫重置前後
```bash
# 重置前 - 創建備份
npx ts-node src/scripts/backupSystemConfigs.ts

# 重置後 - 恢復配置
npx ts-node src/scripts/restoreSystemConfigs.ts --overwrite
```

### 2. 系統升級前後
```bash
# 升級前 - 創建備份
npx ts-node src/scripts/backupSystemConfigs.ts

# 升級後如有問題 - 恢復配置
npx ts-node src/scripts/restoreSystemConfigs.ts --dry-run  # 先模擬
npx ts-node src/scripts/restoreSystemConfigs.ts --overwrite  # 實際恢復
```

### 3. 開發環境配置
```bash
# 從生產環境備份
npx ts-node src/scripts/backupSystemConfigs.ts

# 復製備份文件到開發環境
# 在開發環境恢復
npx ts-node src/scripts/restoreSystemConfigs.ts -f production-backup.json -o
```

## ⚠️ 注意事項

### 執行前準備
1. **關閉後端服務器**：執行腳本前必須關閉後端服務器，避免權限問題
2. **檢查數據庫連接**：確保數據庫連接正常
3. **備份現有數據**：在恢復前建議先創建當前配置的備份

### 安全建議
1. **使用模擬運行**：實際恢復前先執行 `--dry-run` 查看將要執行的操作
2. **驗證備份文件**：確保備份文件完整性和正確性
3. **測試恢復後功能**：恢復後測試系統各項功能是否正常

### 故障排除
1. **權限問題**：確保後端服務器已關閉
2. **文件不存在**：檢查備份文件路徑是否正確
3. **數據庫連接**：檢查數據庫連接配置
4. **TypeScript錯誤**：確保所有依賴已安裝

## 🔧 維護和更新

### 定期備份建議
- **每日備份**：在系統使用高峰期後
- **變更前備份**：任何重大系統更改前
- **版本發布前備份**：每次版本發布前

### 備份文件管理
- **保留期限**：建議保留最近30天的備份
- **存儲位置**：可考慮將重要備份複製到其他安全位置
- **文件清理**：定期清理過期備份文件

## 📊 配置數據說明

### 當前系統配置統計
- **總配置數量**：260個
- **配置分類**：50個不同業務分類
- **系統配置**：260個（100%為系統配置）
- **支持語言**：中文/英文雙語標籤

### 主要配置分類
- **核心業務**：案件管理、客戶管理、財務管理
- **用戶管理**：用戶角色、權限設置
- **系統設置**：公司信息、安全配置
- **擴展功能**：通知系統、會議室管理、設備管理等

## 📞 技術支持

如有問題或建議，請聯繫開發團隊或查看：
- 系統開發文檔
- 相關腳本的代碼註釋
- 系統日誌文件

---

*最後更新：2025-08-15*  
*文檔版本：1.0*
