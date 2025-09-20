# 律師事務所管理系統 - API 參考文檔

**版本**: v1.0.0  
**最後更新**: 2025-01-07  
**基礎 URL**: `http://localhost:3000/api`

---

## 📋 目錄

1. [認證 API](#認證-api)
2. [用戶管理 API](#用戶管理-api)
3. [案件管理 API](#案件管理-api)
4. [客戶管理 API](#客戶管理-api)
5. [財務管理 API](#財務管理-api)
6. [時間管理 API](#時間管理-api)
7. [文件管理 API](#文件管理-api)
8. [系統管理 API](#系統管理-api)

---

## 🔐 認證 API

### 用戶登入
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "password123"
}
```

**響應**:
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "uuid",
      "username": "admin",
      "name": "管理員",
      "role": "ADMIN"
    }
  }
}
```

### 獲取當前用戶信息
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### 用戶登出
```http
POST /api/auth/logout
Authorization: Bearer <token>
```

---

## 👥 用戶管理 API

### 獲取用戶列表
```http
GET /api/users?page=1&limit=10&role=ADMIN
Authorization: Bearer <token>
```

### 創建用戶
```http
POST /api/users
Authorization: Bearer <token>
Content-Type: application/json

{
  "username": "newuser",
  "password": "password123",
  "name": "新用戶",
  "email": "user@example.com",
  "role": "STAFF",
  "isLawyer": true
}
```

### 更新用戶
```http
PUT /api/users/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "更新後的姓名",
  "email": "updated@example.com",
  "role": "STAFF"
}
```

### 刪除用戶
```http
DELETE /api/users/:id
Authorization: Bearer <token>
```

---

## 📁 案件管理 API

### 獲取案件列表
```http
GET /api/cases?page=1&limit=10&status=ACTIVE&type=CIVIL
Authorization: Bearer <token>
```

### 創建案件
```http
POST /api/cases
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "案件名稱",
  "caseNumber": "CASE-2025-001",
  "fileNumber": "FILE-001",
  "type": "CIVIL",
  "lawyerId": "lawyer-uuid",
  "clientId": "client-uuid",
  "startDate": "2025-01-01",
  "priority": "MEDIUM",
  "description": "案件描述"
}
```

### 獲取案件詳情
```http
GET /api/cases/:id
Authorization: Bearer <token>
```

### 更新案件
```http
PUT /api/cases/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "IN_PROGRESS",
  "description": "更新的案件描述"
}
```

### 搜尋案件
```http
GET /api/cases/search?q=關鍵字&type=CIVIL&status=ACTIVE
Authorization: Bearer <token>
```

---

## 👤 客戶管理 API

### 獲取客戶列表
```http
GET /api/clients?page=1&limit=10&source=REFERRAL
Authorization: Bearer <token>
```

### 創建客戶
```http
POST /api/clients
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "客戶姓名",
  "gender": "MALE",
  "phone": "123456789",
  "email": "client@example.com",
  "idNumber": "ID123456",
  "birthDate": "1990-01-01",
  "source": "REFERRAL",
  "address": "客戶地址"
}
```

### 搜尋客戶
```http
GET /api/clients/search?q=客戶姓名
Authorization: Bearer <token>
```

### 檢查客戶姓名衝突
```http
GET /api/clients/check-name?name=客戶姓名
Authorization: Bearer <token>
```

---

## 💰 財務管理 API

### 獲取財務記錄
```http
GET /api/financial?page=1&limit=10&type=INCOME&startDate=2025-01-01&endDate=2025-12-31
Authorization: Bearer <token>
```

### 創建財務記錄
```http
POST /api/financial
Authorization: Bearer <token>
Content-Type: application/json

{
  "type": "INCOME",
  "amount": 10000,
  "description": "律師費收入",
  "date": "2025-01-01",
  "caseId": "case-uuid",
  "clientId": "client-uuid",
  "lawyerId": "lawyer-uuid"
}
```

### 獲取財務報表
```http
GET /api/financial/reports?year=2025&month=1
Authorization: Bearer <token>
```

### 獲取財務統計
```http
GET /api/financial/statistics?startDate=2025-01-01&endDate=2025-12-31
Authorization: Bearer <token>
```

---

## ⏰ 時間管理 API

### 獲取工作日誌
```http
GET /api/work-logs?page=1&limit=10&caseId=case-uuid&startDate=2025-01-01&endDate=2025-12-31
Authorization: Bearer <token>
```

### 創建工作日誌
```http
POST /api/work-logs
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "工作標題",
  "content": "工作內容描述",
  "workDate": "2025-01-01",
  "hours": 8.5,
  "type": "LEGAL_WORK",
  "caseId": "case-uuid"
}
```

### 獲取工作報告
```http
GET /api/work-logs/reports?startDate=2025-01-01&endDate=2025-12-31&userId=user-uuid
Authorization: Bearer <token>
```

---

## 📄 文件管理 API

### 上傳文件
```http
POST /api/documents
Authorization: Bearer <token>
Content-Type: multipart/form-data

{
  "file": <file>,
  "title": "文件標題",
  "description": "文件描述",
  "type": "CONTRACT",
  "caseId": "case-uuid",
  "clientId": "client-uuid"
}
```

### 獲取文件列表
```http
GET /api/documents?page=1&limit=10&type=CONTRACT&caseId=case-uuid
Authorization: Bearer <token>
```

### 下載文件
```http
GET /api/documents/:id/download
Authorization: Bearer <token>
```

### 搜尋文件
```http
GET /api/documents/search?q=關鍵字&type=CONTRACT
Authorization: Bearer <token>
```

---

## ⚙️ 系統管理 API

### 獲取系統配置
```http
GET /api/system-configs?category=GENERAL
Authorization: Bearer <token>
```

### 更新系統配置
```http
PUT /api/system-configs/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "value": "新的配置值",
  "description": "配置描述"
}
```

### 獲取活動日誌
```http
GET /api/activity-logs?page=1&limit=10&module=USER&action=CREATE&startDate=2025-01-01&endDate=2025-12-31
Authorization: Bearer <token>
```

---

## 📊 響應格式

### 成功響應
```json
{
  "success": true,
  "data": {
    // 響應數據
  },
  "message": "操作成功"
}
```

### 錯誤響應
```json
{
  "success": false,
  "error": "錯誤信息",
  "code": "ERROR_CODE"
}
```

### 分頁響應
```json
{
  "success": true,
  "data": {
    "items": [
      // 數據列表
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "totalPages": 10
    }
  }
}
```

---

## 🔐 認證與授權

### JWT Token 格式
```
Authorization: Bearer <token>
```

### 權限要求
- **ADMIN**: 所有 API 端點
- **STAFF**: 大部分 API 端點，無系統管理權限
- **USER**: 基本 API 端點

### 特殊權限端點
- `/api/users/*` - 僅管理員
- `/api/system-configs/*` - 僅管理員
- `/api/activity-logs/*` - 僅管理員
- `/api/monthly-funds/*` - 僅管理員

---

## 📝 錯誤代碼

| 錯誤代碼 | 描述 | HTTP 狀態碼 |
|----------|------|-------------|
| `UNAUTHORIZED` | 未授權訪問 | 401 |
| `FORBIDDEN` | 權限不足 | 403 |
| `NOT_FOUND` | 資源不存在 | 404 |
| `VALIDATION_ERROR` | 數據驗證錯誤 | 400 |
| `INTERNAL_ERROR` | 內部服務器錯誤 | 500 |
| `DUPLICATE_ENTRY` | 重複記錄 | 409 |
| `INVALID_TOKEN` | 無效的認證令牌 | 401 |

---

## 🔄 狀態碼

### 案件狀態
- `ACTIVE` - 進行中
- `ARCHIVED` - 已歸檔
- `CLOSED` - 已結案
- `PENDING` - 待處理
- `IN_PROGRESS` - 處理中
- `ON_HOLD` - 暫停

### 財務類型
- `INCOME` - 收入
- `EXPENSE` - 支出

### 任務狀態
- `PENDING` - 待處理
- `IN_PROGRESS` - 進行中
- `COMPLETED` - 已完成

### 優先級
- `LOW` - 低
- `MEDIUM` - 中
- `HIGH` - 高
- `URGENT` - 緊急

---

## 📚 使用示例

### 完整的案件創建流程
```javascript
// 1. 登入
const loginResponse = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    username: 'admin',
    password: 'password123'
  })
});

const { token } = await loginResponse.json();

// 2. 創建客戶
const clientResponse = await fetch('/api/clients', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    name: '張三',
    gender: 'MALE',
    phone: '123456789',
    idNumber: 'ID123456',
    birthDate: '1990-01-01',
    source: 'REFERRAL'
  })
});

const client = await clientResponse.json();

// 3. 創建案件
const caseResponse = await fetch('/api/cases', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    name: '民事訴訟案件',
    caseNumber: 'CASE-2025-001',
    fileNumber: 'FILE-001',
    type: 'CIVIL',
    lawyerId: 'lawyer-uuid',
    clientId: client.data.id,
    startDate: '2025-01-01',
    priority: 'MEDIUM'
  })
});

const caseData = await caseResponse.json();
```

---

**© 2025 律師事務所管理系統開發團隊. 保留所有權利.** 