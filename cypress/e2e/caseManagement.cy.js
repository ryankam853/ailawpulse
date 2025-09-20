describe('案件管理完整流程 E2E 測試', () => {
  beforeEach(() => {
    // 登入管理員帳號
    cy.visit('/login');
    cy.get('input[placeholder="請輸入用戶名"]').type('admin');
    cy.get('input[placeholder="請輸入密碼"]').type('admin123456');
    cy.get('button[type="submit"]').click();
    cy.url().should('include', '/dashboard');
    
    // 導向案件管理頁面
    cy.visit('/cases');
  });

  it('1. 應能正確顯示案件列表頁面', () => {
    cy.contains('案件管理').should('be.visible');
    cy.get('table').should('exist');
    cy.contains('新增案件').should('be.visible');
  });

  it('2. 案件搜索功能測試', () => {
    cy.get('input[placeholder="搜索案件標題或編號"]').type('測試');
    cy.get('button').contains('搜索').click();
    cy.get('table').should('exist');
  });

  it('3. 案件狀態篩選功能', () => {
    cy.get('[data-testid="status-filter"]').click();
    cy.contains('進行中').click();
    cy.get('table tbody tr').each(($row) => {
      cy.wrap($row).should('contain', '進行中');
    });
  });

  it('4. 創建新案件 - 輸入驗證測試', () => {
    cy.contains('新增案件').click();
    
    // 測試必填字段驗證
    cy.get('button').contains('提交').click();
    cy.contains('案件標題不能為空').should('be.visible');
    cy.contains('案件描述不能為空').should('be.visible');
    cy.contains('請選擇案件狀態').should('be.visible');
    cy.contains('請選擇案件類型').should('be.visible');
  });

  it('5. 創建新案件 - 完整流程', () => {
    cy.contains('新增案件').click();
    
    // 填寫案件基本信息
    cy.get('input[placeholder="請輸入案件標題"]').type('測試案件_E2E');
    cy.get('textarea[placeholder="請輸入案件描述"]').type('這是一個E2E測試案件，用於驗證案件創建流程。');
    
    // 選擇案件狀態
    cy.get('[data-testid="status-select"]').click();
    cy.contains('進行中').click();
    
    // 選擇案件類型
    cy.get('[data-testid="type-select"]').click();
    cy.contains('民事').click();
    
    // 選擇客戶 (假設已有客戶)
    cy.get('[data-testid="client-select"]').click();
    cy.get('.ant-select-dropdown .ant-select-item').first().click();
    
    // 選擇負責律師
    cy.get('[data-testid="lawyer-select"]').click();
    cy.get('.ant-select-dropdown .ant-select-item').first().click();
    
    // 填寫可選字段
    cy.get('input[placeholder="請輸入法院名稱"]').type('測試法院');
    cy.get('input[placeholder="請輸入案件編號"]').type('TEST2024001');
    
    // 提交表單
    cy.get('button').contains('提交').click();
    
    // 驗證創建成功
    cy.contains('案件創建成功').should('be.visible');
    cy.get('table').should('contain', '測試案件_E2E');
  });

  it('6. 查看案件詳情', () => {
    // 點擊第一個案件的查看按鈕
    cy.get('table tbody tr').first().within(() => {
      cy.contains('查看').click();
    });
    
    // 驗證案件詳情頁面
    cy.contains('案件詳情').should('be.visible');
    cy.get('[data-testid="case-title"]').should('exist');
    cy.get('[data-testid="case-description"]').should('exist');
    cy.get('[data-testid="case-status"]').should('exist');
  });

  it('7. 編輯案件信息', () => {
    // 找到測試案件並編輯
    cy.get('table').contains('測試案件_E2E').parent('tr').within(() => {
      cy.contains('編輯').click();
    });
    
    // 修改案件標題
    cy.get('input[placeholder="請輸入案件標題"]')
      .clear()
      .type('測試案件_E2E_已修改');
    
    // 修改案件描述
    cy.get('textarea[placeholder="請輸入案件描述"]')
      .clear()
      .type('已修改的案件描述，用於驗證編輯功能。');
    
    // 提交修改
    cy.get('button').contains('提交').click();
    
    // 驗證修改成功
    cy.contains('案件更新成功').should('be.visible');
    cy.get('table').should('contain', '測試案件_E2E_已修改');
  });

  it('8. 案件狀態更新', () => {
    cy.get('table').contains('測試案件_E2E_已修改').parent('tr').within(() => {
      cy.contains('編輯').click();
    });
    
    // 更改狀態為已完成
    cy.get('[data-testid="status-select"]').click();
    cy.contains('已完成').click();
    
    cy.get('button').contains('提交').click();
    
    // 驗證狀態更新
    cy.contains('案件更新成功').should('be.visible');
    cy.get('table').contains('測試案件_E2E_已修改').parent('tr')
      .should('contain', '已完成');
  });

  it('9. 刪除案件功能', () => {
    cy.get('table').contains('測試案件_E2E_已修改').parent('tr').within(() => {
      cy.contains('刪除').click();
    });
    
    // 確認刪除對話框
    cy.get('.ant-modal').should('be.visible');
    cy.contains('確定刪除').click();
    
    // 驗證刪除成功
    cy.contains('案件刪除成功').should('be.visible');
    cy.get('table').should('not.contain', '測試案件_E2E_已修改');
  });

  it('10. 分頁功能測試', () => {
    // 如果有多頁數據，測試分頁
    cy.get('.ant-pagination').then(($pagination) => {
      if ($pagination.find('.ant-pagination-next').length > 0) {
        cy.get('.ant-pagination-next').click();
        cy.get('table').should('exist');
      }
    });
  });
});
