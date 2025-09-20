# 🧪 專案測試文件中心

本資料夾包含專案中所有的測試相關文件，已按功能分類整理。

## 📋 測試文件分類

### 🔧 後端測試文件
- `backend/test-health-endpoints.ps1` - 健康檢查端點測試腳本
- `backend/src/test-env.ts` - 測試環境配置

### 🎨 前端測試文件
- `frontend/src/scripts/createTestCases.ts` - 測試案例創建腳本

### 🧪 E2E 測試文件
- `cypress/e2e/comprehensiveTestSuite.cy.js` - 綜合測試套件
- `cypress/e2e/basicFunctionalityTest.cy.js` - 基本功能測試
- `cypress/e2e/testSuite.cy.js` - 測試套件

### 📝 測試文檔
- `docs/markdown/022_20250826_014434_TEST_RESULTS_SUMMARY.md` - 測試結果摘要
- `docs/markdown/023_20250826_015214_TEST_REPAIR_SUMMARY.md` - 測試修復摘要
- `docs/markdown/043_20250907_205452_TEST_EXECUTION_GUIDE.md` - 測試執行指南
- `docs/markdown/044_20250907_205452_E2E_TEST_SUMMARY.md` - E2E測試摘要
- `docs/markdown/062_20250920_002032_E2E_ENHANCED_TEST_GUIDE.md` - E2E增強測試指南
- `docs/markdown/076_20250920_123940_TEST_COVERAGE_IMPROVEMENT_REPORT.md` - 測試覆蓋率改進報告

### 🗂️ 測試腳本
- `test-frontend-ux-simple.ps1` - 前端UX簡單測試腳本
- `test-e2e-enhanced.ps1` - E2E增強測試腳本

## 🚀 測試執行指南

### 後端測試
```bash
# 健康檢查測試
pwsh -Command ".\backend\test-health-endpoints.ps1"
```

### 前端測試
```bash
# 創建測試案例
npm run test:create-cases
```

### E2E測試
```bash
# 執行E2E測試
npm run test:e2e
```

## 📊 測試統計

- **總測試文件數**: 23個
- **後端測試**: 2個
- **前端測試**: 1個
- **E2E測試**: 3個
- **測試文檔**: 6個
- **測試腳本**: 2個

## 🔍 測試文件查找

- 使用 `grep -r "test" .` 搜尋測試相關內容
- 使用 `find . -name "*test*"` 查找測試文件
- 查看 `docs/markdown/` 資料夾中的測試文檔

## 📝 注意事項

1. 所有測試文件都應放在對應的功能模組中
2. 測試文檔統一放在 `docs/markdown/` 資料夾
3. 測試腳本放在專案根目錄
4. E2E測試放在 `cypress/e2e/` 資料夾

## 🎯 測試最佳實踐

1. **單元測試**: 每個模組都應有對應的單元測試
2. **整合測試**: 測試模組間的交互
3. **E2E測試**: 測試完整的用戶流程
4. **性能測試**: 測試系統性能指標
5. **安全測試**: 測試系統安全性

## 📈 測試覆蓋率目標

- **單元測試覆蓋率**: ≥ 80%
- **整合測試覆蓋率**: ≥ 70%
- **E2E測試覆蓋率**: ≥ 60%

## 🔄 測試維護

- 定期更新測試案例
- 修復失敗的測試
- 添加新功能的測試
- 清理過時的測試文件

---

*最後更新: 2025年8月10日*
