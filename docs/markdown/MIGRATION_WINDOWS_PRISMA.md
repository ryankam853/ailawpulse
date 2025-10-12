# Prisma 遷移流程（Windows PowerShell）

注意：執行遷移前請先關閉後端 3000 埠服務，避免權限問題與鎖表。

## 基本步驟

1. 檢查 Schema 有效性
```
pwsh -Command "cd backend"
pwsh -Command "npx prisma validate"
```

2. 生成 Prisma 客戶端（不變更資料庫）
```
pwsh -Command "cd backend"
pwsh -Command "npx prisma generate"
```

3. 執行遷移（請先關閉 :3000 後端服務）
```
# 關閉後端服務（若在本機啟動）
# 依你的啟動方式停止進程，或使用任務管理員結束 node 進程

pwsh -Command "cd backend"
pwsh -Command "npx prisma migrate dev --name <migration_name>"
```

4. 注意事項
- 禁止使用 `npx prisma migrate reset` 或 `npx prisma db push`（除非獲得書面許可）。
- 遷移前務必備份資料庫（生產環境）。
- 完成後重新啟動後端服務。
