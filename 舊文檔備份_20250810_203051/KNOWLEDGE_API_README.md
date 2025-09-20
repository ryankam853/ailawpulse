# 🧠 知識管理系統 API 文檔

## 📋 概述

知識管理系統提供了完整的法律知識庫管理功能，包括分類管理、文檔管理、模板管理、案例庫、標籤系統、搜索功能和統計分析。

## 🚀 快速開始

### 1. 啟動後端服務器

```bash
cd backend
npm start
```

### 2. 測試 API

```bash
# 安裝依賴（如果還沒有安裝）
npm install axios

# 運行測試腳本
node test-knowledge-api.js
```

## 🔗 API 端點

### 基礎路徑
```
/api/knowledge
```

### 🔍 知識分類管理

#### 獲取所有分類
```
GET /api/knowledge/categories
```

#### 根據ID獲取分類
```
GET /api/knowledge/categories/:id
```

#### 獲取子分類
```
GET /api/knowledge/categories/:id/children
```

#### 創建分類
```
POST /api/knowledge/categories
Content-Type: application/json

{
  "name": "民事訴訟",
  "description": "民事訴訟相關文檔",
  "parentId": null,
  "level": 1,
  "sortOrder": 0
}
```

#### 更新分類
```
PUT /api/knowledge/categories/:id
Content-Type: application/json

{
  "name": "民事訴訟",
  "description": "民事訴訟相關文檔",
  "isActive": true
}
```

#### 刪除分類
```
DELETE /api/knowledge/categories/:id
```

### 📄 知識文檔管理

#### 獲取所有文檔
```
GET /api/knowledge/documents?page=1&limit=10&categoryId=xxx&documentType=LEGAL_DOCUMENT&search=關鍵詞
```

#### 根據ID獲取文檔
```
GET /api/knowledge/documents/:id
```

#### 創建文檔
```
POST /api/knowledge/documents
Content-Type: multipart/form-data

{
  "title": "文檔標題",
  "content": "文檔內容",
  "summary": "文檔摘要",
  "categoryId": "分類ID",
  "documentType": "LEGAL_DOCUMENT",
  "file": [文件],
  "tags": ["標籤1", "標籤2"]
}
```

#### 更新文檔
```
PUT /api/knowledge/documents/:id
Content-Type: application/json

{
  "title": "更新後的標題",
  "content": "更新後的內容",
  "summary": "更新後的摘要"
}
```

#### 發布文檔
```
PUT /api/knowledge/documents/:id/publish
```

#### 歸檔文檔
```
PUT /api/knowledge/documents/:id/archive
```

#### 刪除文檔
```
DELETE /api/knowledge/documents/:id
```

### 📋 文檔模板管理

#### 獲取所有模板
```
GET /api/knowledge/templates?page=1&limit=10&categoryId=xxx&templateType=CONTRACT_TEMPLATE&search=關鍵詞
```

#### 根據ID獲取模板
```
GET /api/knowledge/templates/:id
```

#### 創建模板
```
POST /api/knowledge/templates
Content-Type: application/json

{
  "name": "模板名稱",
  "description": "模板描述",
  "content": "模板內容",
  "categoryId": "分類ID",
  "templateType": "CONTRACT_TEMPLATE",
  "tags": ["標籤1", "標籤2"]
}
```

#### 更新模板
```
PUT /api/knowledge/templates/:id
Content-Type: application/json

{
  "name": "更新後的模板名稱",
  "description": "更新後的描述",
  "content": "更新後的內容"
}
```

#### 使用模板
```
PUT /api/knowledge/templates/:id/use
```

#### 刪除模板
```
DELETE /api/knowledge/templates/:id
```

### ⚖️ 案例庫管理

#### 獲取所有案例
```
GET /api/knowledge/cases?page=1&limit=10&categoryId=xxx&caseType=CIVIL_CASE&difficulty=INTERMEDIATE&search=關鍵詞
```

#### 根據ID獲取案例
```
GET /api/knowledge/cases/:id
```

#### 創建案例
```
POST /api/knowledge/cases
Content-Type: application/json

{
  "title": "案例標題",
  "caseNumber": "案例編號",
  "description": "案例描述",
  "content": "案例詳細內容",
  "categoryId": "分類ID",
  "caseType": "CIVIL_CASE",
  "difficulty": "INTERMEDIATE",
  "outcome": "案件結果",
  "lessonsLearned": "經驗教訓",
  "tags": ["標籤1", "標籤2"]
}
```

#### 更新案例
```
PUT /api/knowledge/cases/:id
Content-Type: application/json

{
  "title": "更新後的案例標題",
  "description": "更新後的描述",
  "content": "更新後的內容"
}
```

#### 設置案例公開狀態
```
PUT /api/knowledge/cases/:id/public
Content-Type: application/json

{
  "isPublic": true
}
```

#### 刪除案例
```
DELETE /api/knowledge/cases/:id
```

### 🏷️ 標籤管理

#### 獲取所有標籤
```
GET /api/knowledge/tags
```

#### 根據ID獲取標籤
```
GET /api/knowledge/tags/:id
```

#### 創建標籤
```
POST /api/knowledge/tags
Content-Type: application/json

{
  "name": "標籤名稱",
  "color": "#FF5733",
  "description": "標籤描述"
}
```

#### 更新標籤
```
PUT /api/knowledge/tags/:id
Content-Type: application/json

{
  "name": "更新後的標籤名稱",
  "color": "#33FF57",
  "description": "更新後的描述"
}
```

#### 刪除標籤
```
DELETE /api/knowledge/tags/:id
```

### 🔍 搜索功能

#### 全文搜索
```
GET /api/knowledge/search?query=搜索關鍵詞&type=document&categoryId=xxx&userId=xxx
```

#### 文檔搜索
```
GET /api/knowledge/search/documents?query=搜索關鍵詞&categoryId=xxx&documentType=LEGAL_DOCUMENT
```

#### 模板搜索
```
GET /api/knowledge/search/templates?query=搜索關鍵詞&categoryId=xxx&templateType=CONTRACT_TEMPLATE
```

#### 案例搜索
```
GET /api/knowledge/search/cases?query=搜索關鍵詞&categoryId=xxx&caseType=CIVIL_CASE
```

#### 高級搜索
```
GET /api/knowledge/search/advanced?query=搜索關鍵詞&filters=過濾條件
```

### 📊 統計功能

#### 概覽統計
```
GET /api/knowledge/stats/overview
```

#### 熱門項目
```
GET /api/knowledge/stats/popular
```

#### 使用統計
```
GET /api/knowledge/stats/usage?startDate=2024-01-01&endDate=2024-12-31
```

#### 分類統計
```
GET /api/knowledge/stats/category
```

## 🔐 認證

所有 API 端點都需要認證。請在請求頭中包含有效的 JWT token：

```
Authorization: Bearer <your-jwt-token>
```

## 📝 數據類型

### 文檔類型 (DocumentType)
- `LEGAL_DOCUMENT` - 法律文書
- `CONTRACT` - 合約模板
- `LITIGATION_DOC` - 訴訟文書
- `LEGAL_OPINION` - 法律意見書
- `CASE_ANALYSIS` - 案例分析
- `PROCEDURE_GUIDE` - 程序指南
- `RISK_ANALYSIS` - 風險分析
- `BEST_PRACTICE` - 最佳實踐
- `OTHER` - 其他

### 模板類型 (TemplateType)
- `CONTRACT_TEMPLATE` - 合約模板
- `LEGAL_LETTER` - 法律信函
- `COURT_DOCUMENT` - 法院文書
- `CLIENT_AGREEMENT` - 客戶協議
- `PROCEDURE_FORM` - 程序表格
- `OTHER` - 其他

### 案例類型 (CaseType)
- `CIVIL_CASE` - 民事案件
- `CRIMINAL_CASE` - 刑事案件
- `ADMINISTRATIVE_CASE` - 行政案件
- `COMMERCIAL_CASE` - 商業案件
- `LABOR_CASE` - 勞動案件
- `FAMILY_CASE` - 家事案件
- `INTELLECTUAL_PROPERTY` - 知識產權
- `OTHER` - 其他

### 難度等級 (DifficultyLevel)
- `BEGINNER` - 初級
- `INTERMEDIATE` - 中級
- `ADVANCED` - 高級
- `EXPERT` - 專家級

## 🚨 錯誤處理

API 使用標準的 HTTP 狀態碼：

- `200` - 成功
- `400` - 請求錯誤
- `401` - 未授權
- `404` - 資源不存在
- `500` - 服務器錯誤

錯誤響應格式：
```json
{
  "success": false,
  "message": "錯誤描述"
}
```

## 📚 使用示例

### 創建一個完整的知識分類結構

```javascript
// 1. 創建主分類
const mainCategory = await axios.post('/api/knowledge/categories', {
  name: '民事訴訟',
  description: '民事訴訟相關文檔和案例',
  level: 1,
  sortOrder: 1
});

// 2. 創建子分類
const subCategory = await axios.post('/api/knowledge/categories', {
  name: '合同糾紛',
  description: '合同糾紛相關文檔',
  parentId: mainCategory.data.data.id,
  level: 2,
  sortOrder: 1
});

// 3. 創建文檔
const document = await axios.post('/api/knowledge/documents', {
  title: '合同糾紛起訴狀模板',
  content: '起訴狀內容...',
  summary: '合同糾紛起訴狀的標準格式',
  categoryId: subCategory.data.data.id,
  documentType: 'LITIGATION_DOC'
});

// 4. 創建標籤
const tag = await axios.post('/api/knowledge/tags', {
  name: '合同糾紛',
  color: '#FF5733',
  description: '合同糾紛相關標籤'
});
```

## 🔧 開發說明

### 文件上傳
- 支持的文件類型：PDF, DOC, DOCX, XLS, XLSX, TXT, JPG, PNG, GIF
- 最大文件大小：10MB
- 文件存儲路徑：`uploads/` 目錄

### 數據庫
- 使用 PostgreSQL 數據庫
- 通過 Prisma ORM 進行數據操作
- 支持事務和關聯查詢

### 日誌記錄
- 所有操作都會記錄到活動日誌
- 支持操作類型、模塊、描述等詳細信息

## 📞 支持

如有問題，請檢查：
1. 後端服務器是否正常運行
2. 數據庫連接是否正常
3. JWT token 是否有效
4. 請求格式是否正確

## 🎯 下一步計劃

- [ ] 前端頁面開發
- [ ] 權限控制優化
- [ ] 搜索功能增強
- [ ] 文件版本控制
- [ ] 批量操作支持

