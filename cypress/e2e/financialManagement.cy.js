describe('財務管理完整流程 E2E 測試', () => {
  beforeEach(() => {
    // 登入管理員帳號
    cy.visit('/login');
    cy.get('input[placeholder="請輸入用戶名"]').type('admin');
    cy.get('input[placeholder="請輸入密碼"]').type('admin123456');
    cy.get('button[type="submit"]').click();
    cy.url().should('include', '/dashboard');
    
    // 導向財務管理頁面
    cy.visit('/financial');
  });

  it('1. 應能正確顯示財務管理頁面', () => {
    cy.contains('財務管理').should('be.visible');
    cy.get('table').should('exist');
    cy.contains('新增財務記錄').should('be.visible');
  });

  it('2. 財務記錄篩選功能', () => {
    // 按類型篩選
    cy.get('[data-testid="type-filter"]').click();
    cy.contains('收入').click();
    
    // 按日期範圍篩選
    cy.get('[data-testid="date-range-picker"]').click();
    cy.get('.ant-picker-today-btn').click();
  });

  it('3. 創建財務記錄 - 輸入驗證測試', () => {
    cy.contains('新增財務記錄').click();
    
    // 測試必填字段驗證
    cy.get('button').contains('提交').click();
    cy.contains('請輸入金額').should('be.visible');
    cy.contains('請輸入描述').should('be.visible');
    cy.contains('請選擇類型').should('be.visible');
  });

  it('4. 創建財務記錄 - 金額驗證', () => {
    cy.contains('新增財務記錄').click();
    
    // 測試負數金額
    cy.get('input[placeholder="請輸入金額"]').type('-100');
    cy.get('button').contains('提交').click();
    cy.contains('金額必須大於0').should('be.visible');
    
    // 測試零金額
    cy.get('input[placeholder="請輸入金額"]').clear().type('0');
    cy.get('button').contains('提交').click();
    cy.contains('金額必須大於0').should('be.visible');
  });

  it('5. 創建收入記錄 - 完整流程', () => {
    cy.contains('新增財務記錄').click();
    
    // 填寫基本信息
    cy.get('input[placeholder="請輸入金額"]').type('50000');
    cy.get('textarea[placeholder="請輸入描述"]').type('客戶諮詢費用 - E2E測試');
    
    // 選擇類型
    cy.get('[data-testid="type-select"]').click();
    cy.contains('收入').click();
    
    // 選擇關聯案件
    cy.get('[data-testid="case-select"]').click();
    cy.get('.ant-select-dropdown .ant-select-item').first().click();
    
    // 選擇支付方式
    cy.get('[data-testid="payment-method-select"]').click();
    cy.contains('現金').click();
    
    // 設置記錄日期
    cy.get('[data-testid="record-date"]').click();
    cy.get('.ant-picker-today-btn').click();
    
    // 提交表單
    cy.get('button').contains('提交').click();
    
    // 驗證創建成功
    cy.contains('財務記錄創建成功').should('be.visible');
    cy.get('table').should('contain', '客戶諮詢費用 - E2E測試');
    cy.get('table').should('contain', '50,000');
  });

  it('6. 創建支出記錄', () => {
    cy.contains('新增財務記錄').click();
    
    // 填寫支出信息
    cy.get('input[placeholder="請輸入金額"]').type('3000');
    cy.get('textarea[placeholder="請輸入描述"]').type('辦公用品采購 - E2E測試');
    
    // 選擇支出類型
    cy.get('[data-testid="type-select"]').click();
    cy.contains('支出').click();
    
    // 選擇支出類別
    cy.get('[data-testid="category-select"]').click();
    cy.contains('辦公用品').click();
    
    // 提交表單
    cy.get('button').contains('提交').click();
    
    // 驗證創建成功
    cy.contains('財務記錄創建成功').should('be.visible');
    cy.get('table').should('contain', '辦公用品采購 - E2E測試');
  });

  it('7. 編輯財務記錄', () => {
    // 找到測試記錄並編輯
    cy.get('table').contains('客戶諮詢費用 - E2E測試').parent('tr').within(() => {
      cy.contains('編輯').click();
    });
    
    // 修改描述
    cy.get('textarea[placeholder="請輸入描述"]')
      .clear()
      .type('客戶諮詢費用 - E2E測試 (已修改)');
    
    // 修改金額
    cy.get('input[placeholder="請輸入金額"]')
      .clear()
      .type('55000');
    
    // 提交修改
    cy.get('button').contains('提交').click();
    
    // 驗證修改成功
    cy.contains('財務記錄更新成功').should('be.visible');
    cy.get('table').should('contain', '客戶諮詢費用 - E2E測試 (已修改)');
    cy.get('table').should('contain', '55,000');
  });

  it('8. 分期付款創建流程', () => {
    // 找到收入記錄，創建分期付款
    cy.get('table').contains('客戶諮詢費用 - E2E測試 (已修改)').parent('tr').within(() => {
      cy.contains('分期').click();
    });
    
    // 填寫分期信息
    cy.get('input[placeholder="請輸入總金額"]').should('have.value', '55000');
    cy.get('input[placeholder="請輸入分期期數"]').type('3');
    
    // 設置首期到期日
    cy.get('[data-testid="first-due-date"]').click();
    cy.get('.ant-picker-cell-today').click();
    
    // 設置間隔天數
    cy.get('input[placeholder="間隔天數"]').clear().type('30');
    
    // 提交分期計劃
    cy.get('button').contains('創建分期計劃').click();
    
    // 驗證分期創建成功
    cy.contains('分期付款計劃創建成功').should('be.visible');
  });

  it('9. 查看財務統計', () => {
    // 查看統計面板
    cy.get('[data-testid="total-income"]').should('contain', '收入');
    cy.get('[data-testid="total-expense"]').should('contain', '支出');
    cy.get('[data-testid="net-profit"]').should('contain', '淨利潤');
    
    // 檢查圖表存在
    cy.get('[data-testid="financial-chart"]').should('exist');
  });

  it('10. 導出財務報表', () => {
    // 點擊導出按鈕
    cy.contains('導出報表').click();
    
    // 選擇導出格式
    cy.get('[data-testid="export-format"]').click();
    cy.contains('Excel').click();
    
    // 設置日期範圍
    cy.get('[data-testid="export-date-range"]').click();
    cy.get('.ant-picker-preset').contains('本月').click();
    
    // 確認導出
    cy.get('button').contains('確認導出').click();
    
    // 驗證導出請求
    cy.contains('報表導出成功').should('be.visible');
  });

  it('11. 刪除財務記錄', () => {
    // 刪除測試記錄
    cy.get('table').contains('辦公用品采購 - E2E測試').parent('tr').within(() => {
      cy.contains('刪除').click();
    });
    
    // 確認刪除
    cy.get('.ant-modal').should('be.visible');
    cy.contains('確定刪除').click();
    
    // 驗證刪除成功
    cy.contains('財務記錄刪除成功').should('be.visible');
    cy.get('table').should('not.contain', '辦公用品采購 - E2E測試');
  });
});
