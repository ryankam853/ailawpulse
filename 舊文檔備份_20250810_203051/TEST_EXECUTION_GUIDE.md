# 🧪 E2E測試執行指南

## 📋 測試執行前置條件

### **1. 環境要求**
```bash
# Node.js版本: 16+ 
# 前端端口: 3001
# 後端端口: 3000
# 數據庫: PostgreSQL (已配置並有基礎數據)
```

### **2. 服務啟動順序**

#### **第一步：啟動後端服務**
```bash
# 在 backend/ 目錄下
cd backend
npm install
npm run build    # 確保TypeScript編譯通過
npm start        # 或 npm run dev
```

#### **第二步：啟動前端服務**
```bash
# 在 frontend/ 目錄下 (新終端視窗)
cd frontend  
npm install
npm start
```

#### **第三步：驗證服務狀態**
```bash
# 檢查後端服務
curl http://localhost:3000/api/health

# 檢查前端服務 
curl http://localhost:3001
```

---

## 🚀 測試執行命令

### **完整測試套件執行**
```bash
# 在項目根目錄下執行
npx cypress run
```

### **單個測試套件執行**
```bash
# 身份認證流程測試
npx cypress run --spec cypress/e2e/authenticationFlow.cy.js

# 案件管理測試  
npx cypress run --spec cypress/e2e/caseManagement.cy.js

# 財務管理測試
npx cypress run --spec cypress/e2e/financialManagement.cy.js

# 文檔管理測試
npx cypress run --spec cypress/e2e/documentManagement.cy.js

# 客戶管理測試
npx cypress run --spec cypress/e2e/clientManagement.cy.js

# 端到端業務流程測試
npx cypress run --spec cypress/e2e/endToEndBusinessFlow.cy.js
```

### **交互式測試執行**
```bash
# 開啟Cypress測試界面
npx cypress open
```

---

## 🛠️ 測試前的系統準備

### **數據庫準備**
```bash
# 在 backend/ 目錄下
npx prisma migrate deploy
npx prisma generate
npx prisma db seed  # 如果有種子數據
```

### **測試數據準備**
確保數據庫中有以下基礎數據：
- 管理員帳戶: `admin` / `admin123456`
- 至少1個律師用戶
- 一些基礎的客戶和案件數據

### **系統配置檢查**
```bash
# 檢查環境變量配置
cat backend/.env

# 檢查前端API配置
cat frontend/src/api.ts
```

---

## 📊 測試結果解讀

### **成功執行指標**
```bash
# 預期成功率
- authenticationFlow.cy.js: 8/8 通過
- caseManagement.cy.js: 10/10 通過  
- financialManagement.cy.js: 11/11 通過
- documentManagement.cy.js: 14/14 通過
- clientManagement.cy.js: 16/16 通過
- endToEndBusinessFlow.cy.js: 3/3 通過

總計: 62/62 通過 (100%)
```

### **常見問題排除**

#### **問題1: 服務未啟動**
```
錯誤: Cypress failed to verify that your server is running
解決: 確保前端(3001)和後端(3000)服務都已啟動
```

#### **問題2: 登入失敗**
```
錯誤: 無法找到登入元素或登入失敗
解決: 檢查管理員賬戶是否存在且密碼正確
```

#### **問題3: 元素定位失敗**
```
錯誤: 無法找到 data-testid 元素
解決: 確保前端代碼包含測試所需的 data-testid 屬性
```

#### **問題4: 數據庫連接問題**
```
錯誤: 後端API返回500錯誤
解決: 檢查數據庫連接和Prisma配置
```

---

## 🔧 測試維護指南

### **新增測試案例**
1. 在對應的 `.cy.js` 文件中添加測試
2. 使用統一的測試數據命名規範
3. 確保測試後清理測試數據
4. 更新測試文檔說明

### **修改現有測試**
1. 確保向後兼容性
2. 更新相關的數據驗證
3. 重新執行完整測試套件驗證
4. 更新測試說明文檔

### **調試測試**
```bash
# 單步調試模式
npx cypress open --config video=false

# 保留瀏覽器開啟狀態
npx cypress run --headed --no-exit

# 生成測試報告
npx cypress run --reporter mochawesome
```

---

## 📈 持續集成集成

### **GitHub Actions配置範例**
```yaml
name: E2E Tests
on: [push, pull_request]

jobs:
  e2e-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '16'
          
      - name: Install Dependencies
        run: |
          cd backend && npm install
          cd frontend && npm install
          
      - name: Setup Database
        run: |
          cd backend
          npx prisma migrate deploy
          npx prisma generate
          
      - name: Start Backend
        run: cd backend && npm start &
        
      - name: Start Frontend  
        run: cd frontend && npm start &
        
      - name: Wait for Services
        run: |
          npx wait-on http://localhost:3000
          npx wait-on http://localhost:3001
          
      - name: Run E2E Tests
        run: npx cypress run
```

---

## 🎯 測試最佳實踐

### **測試數據管理**
- 使用唯一的測試數據前綴 (如: E2E_TEST_)
- 測試結束後自動清理數據
- 避免依賴外部數據狀態

### **測試穩定性**
- 使用顯式等待而非固定等待時間
- 優先使用 data-testid 定位元素
- 增加適當的重試機制

### **測試可讀性**
- 使用描述性的測試名稱
- 添加測試步驟的 cy.log() 說明
- 將複雜操作封裝為自定義命令

---

## ✅ 驗證清單

在執行測試前，請確認以下項目：

- [ ] 後端服務在3000端口正常運行
- [ ] 前端服務在3001端口正常運行  
- [ ] 數據庫連接正常且有基礎數據
- [ ] 管理員賬戶 admin/admin123456 存在且可用
- [ ] Cypress依賴已正確安裝
- [ ] 測試環境與生產環境隔離

---

**🎉 當所有條件滿足時，E2E測試將為您的律師事務所管理系統提供完整的質量保障！**

*指南版本: 1.0*  
*適用系統版本: 3.5+*  
*最後更新: 2024年*
