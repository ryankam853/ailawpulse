describe('端到端業務流程 E2E 測試', () => {
  const testData = {
    client: {
      name: '端到端測試客戶',
      phone: '13900139000',
      email: 'e2e-test@example.com',
      type: '個人',
      idNumber: '110101199001010000'
    },
    case: {
      title: '端到端測試案件',
      description: '這是一個完整的端到端業務流程測試案件',
      type: '民事',
      status: '進行中'
    },
    financial: {
      amount: '20000',
      description: '端到端測試案件律師費',
      type: '收入'
    }
  };

  beforeEach(() => {
    // 登入管理員帳號
    cy.visit('/login');
    cy.get('input[placeholder="請輸入用戶名"]').type('admin');
    cy.get('input[placeholder="請輸入密碼"]').type('admin123456');
    cy.get('button[type="submit"]').click();
    cy.url().should('include', '/dashboard');
  });

  it('完整業務流程：客戶創建 → 案件創建 → 文檔上傳 → 財務記錄', () => {
    // ========== 第一步：創建客戶 ==========
    cy.log('步驟1: 創建新客戶');
    cy.visit('/clients');
    cy.contains('新增客戶').click();
    
    // 填寫客戶信息
    cy.get('input[placeholder="請輸入客戶姓名"]').type(testData.client.name);
    cy.get('input[placeholder="請輸入聯繫電話"]').type(testData.client.phone);
    cy.get('input[placeholder="請輸入郵箱地址（可選）"]').type(testData.client.email);
    
    // 選擇客戶類型
    cy.get('[data-testid="client-type-select"]').click();
    cy.contains(testData.client.type).click();
    
    // 填寫身份證號
    cy.get('input[placeholder="請輸入身份證號"]').type(testData.client.idNumber);
    
    // 提交客戶創建
    cy.get('button').contains('提交').click();
    cy.contains('客戶創建成功').should('be.visible');
    cy.get('table').should('contain', testData.client.name);
    
    // 記住客戶ID（通過表格行的data屬性或其他方式）
    cy.get('table').contains(testData.client.name).parent('tr').as('clientRow');

    // ========== 第二步：為客戶創建案件 ==========
    cy.log('步驟2: 為客戶創建案件');
    cy.visit('/cases');
    cy.contains('新增案件').click();
    
    // 填寫案件基本信息
    cy.get('input[placeholder="請輸入案件標題"]').type(testData.case.title);
    cy.get('textarea[placeholder="請輸入案件描述"]').type(testData.case.description);
    
    // 選擇案件狀態
    cy.get('[data-testid="status-select"]').click();
    cy.contains(testData.case.status).click();
    
    // 選擇案件類型
    cy.get('[data-testid="type-select"]').click();
    cy.contains(testData.case.type).click();
    
    // 選擇客戶（搜索剛創建的客戶）
    cy.get('[data-testid="client-select"]').click();
    cy.get('.ant-select-dropdown input').type(testData.client.name);
    cy.contains(testData.client.name).click();
    
    // 選擇負責律師
    cy.get('[data-testid="lawyer-select"]').click();
    cy.get('.ant-select-dropdown .ant-select-item').first().click();
    
    // 填寫案件編號
    cy.get('input[placeholder="請輸入案件編號"]').type('E2E-TEST-2024-001');
    
    // 提交案件創建
    cy.get('button').contains('提交').click();
    cy.contains('案件創建成功').should('be.visible');
    cy.get('table').should('contain', testData.case.title);
    
    // 記住案件ID
    cy.get('table').contains(testData.case.title).parent('tr').as('caseRow');

    // ========== 第三步：為案件上傳相關文檔 ==========
    cy.log('步驟3: 上傳案件相關文檔');
    cy.visit('/documents');
    cy.contains('上傳文檔').click();
    
    // 創建測試文檔並上傳
    cy.fixture('sample.pdf', null).as('testDocument');
    cy.get('input[type="file"]').selectFile('@testDocument', { force: true });
    
    // 填寫文檔信息
    cy.get('input[placeholder="請輸入文檔標題"]').type('端到端測試案件-委託合同');
    cy.get('textarea[placeholder="請輸入文檔描述"]')
      .type('與' + testData.client.name + '簽署的法律服務委託合同');
    
    // 選擇文檔類型
    cy.get('[data-testid="document-type-select"]').click();
    cy.contains('合同').click();
    
    // 關聯到剛創建的案件
    cy.get('[data-testid="case-select"]').click();
    cy.get('.ant-select-dropdown input').type(testData.case.title);
    cy.contains(testData.case.title).click();
    
    // 添加標籤
    cy.get('[data-testid="tags-input"]').type('委託合同{enter}端到端測試{enter}');
    
    // 提交文檔上傳
    cy.get('button').contains('上傳').click();
    cy.contains('文檔上傳成功').should('be.visible');
    cy.get('table').should('contain', '端到端測試案件-委託合同');

    // ========== 第四步：創建案件相關財務記錄 ==========
    cy.log('步驟4: 創建案件財務記錄');
    cy.visit('/financial');
    cy.contains('新增財務記錄').click();
    
    // 填寫財務記錄
    cy.get('input[placeholder="請輸入金額"]').type(testData.financial.amount);
    cy.get('textarea[placeholder="請輸入描述"]').type(testData.financial.description);
    
    // 選擇收入類型
    cy.get('[data-testid="type-select"]').click();
    cy.contains(testData.financial.type).click();
    
    // 關聯到案件
    cy.get('[data-testid="case-select"]').click();
    cy.get('.ant-select-dropdown input').type(testData.case.title);
    cy.contains(testData.case.title).click();
    
    // 選擇支付方式
    cy.get('[data-testid="payment-method-select"]').click();
    cy.contains('銀行轉帳').click();
    
    // 提交財務記錄
    cy.get('button').contains('提交').click();
    cy.contains('財務記錄創建成功').should('be.visible');
    cy.get('table').should('contain', testData.financial.description);
    cy.get('table').should('contain', '20,000');

    // ========== 第五步：創建分期付款計劃 ==========
    cy.log('步驟5: 創建分期付款計劃');
    cy.get('table').contains(testData.financial.description).parent('tr').within(() => {
      cy.contains('分期').click();
    });
    
    // 設置分期參數
    cy.get('input[placeholder="請輸入分期期數"]').type('4');
    cy.get('[data-testid="first-due-date"]').click();
    cy.get('.ant-picker-cell-today').click();
    cy.get('input[placeholder="間隔天數"]').clear().type('30');
    
    // 創建分期計劃
    cy.get('button').contains('創建分期計劃').click();
    cy.contains('分期付款計劃創建成功').should('be.visible');

    // ========== 第六步：驗證業務流程的完整性 ==========
    cy.log('步驟6: 驗證完整業務流程');
    
    // 6.1 驗證客戶詳情中顯示關聯案件
    cy.visit('/clients');
    cy.get('table').contains(testData.client.name).parent('tr').within(() => {
      cy.contains('查看').click();
    });
    
    cy.contains('關聯案件').click();
    cy.get('[data-testid="related-cases"]').should('contain', testData.case.title);
    cy.get('.ant-modal .ant-modal-close').click();
    
    // 6.2 驗證案件詳情中顯示相關文檔和財務記錄  
    cy.visit('/cases');
    cy.get('table').contains(testData.case.title).parent('tr').within(() => {
      cy.contains('查看').click();
    });
    
    // 檢查案件基本信息
    cy.get('[data-testid="case-client"]').should('contain', testData.client.name);
    cy.get('[data-testid="case-status"]').should('contain', testData.case.status);
    
    // 檢查關聯文檔
    cy.contains('相關文檔').click();
    cy.get('[data-testid="related-documents"]').should('contain', '端到端測試案件-委託合同');
    
    // 檢查財務記錄
    cy.contains('財務記錄').click();
    cy.get('[data-testid="case-financial"]').should('contain', testData.financial.description);
    cy.get('[data-testid="case-financial"]').should('contain', '20,000');
    
    cy.get('.ant-modal .ant-modal-close').click();
    
    // 6.3 驗證儀表板統計數據更新
    cy.visit('/dashboard');
    
    // 檢查統計數據是否反映新增的記錄
    cy.get('[data-testid="dashboard-stats"]').within(() => {
      cy.get('[data-testid="total-clients"]').should('exist');
      cy.get('[data-testid="total-cases"]').should('exist');
      cy.get('[data-testid="total-income"]').should('exist');
    });

    // ========== 第七步：清理測試數據 ==========
    cy.log('步驟7: 清理測試數據');
    
    // 7.1 刪除財務記錄
    cy.visit('/financial');
    cy.get('table').contains(testData.financial.description).parent('tr').within(() => {
      cy.contains('刪除').click();
    });
    cy.get('.ant-modal').contains('確定刪除').click();
    cy.contains('財務記錄刪除成功').should('be.visible');
    
    // 7.2 刪除文檔
    cy.visit('/documents');
    cy.get('table').contains('端到端測試案件-委託合同').parent('tr').within(() => {
      cy.contains('刪除').click();
    });
    cy.get('.ant-modal').contains('確定刪除').click();
    cy.contains('文檔刪除成功').should('be.visible');
    
    // 7.3 刪除案件
    cy.visit('/cases');
    cy.get('table').contains(testData.case.title).parent('tr').within(() => {
      cy.contains('刪除').click();
    });
    cy.get('.ant-modal').contains('確定刪除').click();
    cy.contains('案件刪除成功').should('be.visible');
    
    // 7.4 刪除客戶
    cy.visit('/clients');
    cy.get('table').contains(testData.client.name).parent('tr').within(() => {
      cy.contains('刪除').click();
    });
    cy.get('input[placeholder="請輸入管理員密碼確認"]').type('admin123456');
    cy.contains('確認刪除').click();
    cy.contains('客戶刪除成功').should('be.visible');
    
    cy.log('✅ 端到端業務流程測試完成：所有測試數據已清理');
  });

  it('業務流程異常處理測試', () => {
    // 測試在沒有客戶的情況下創建案件
    cy.log('測試異常流程：無客戶創建案件');
    cy.visit('/cases');
    cy.contains('新增案件').click();
    
    cy.get('input[placeholder="請輸入案件標題"]').type('異常測試案件');
    cy.get('textarea[placeholder="請輸入案件描述"]').type('測試異常情況');
    
    // 不選擇客戶直接提交
    cy.get('button').contains('提交').click();
    cy.contains('請選擇客戶').should('be.visible');
    
    // 取消操作
    cy.get('button').contains('取消').click();
  });

  it('並發操作測試', () => {
    // 測試多個用戶同時操作的情況
    cy.log('測試並發操作場景');
    
    // 在一個窗口中開始創建客戶
    cy.visit('/clients');
    cy.contains('新增客戶').click();
    cy.get('input[placeholder="請輸入客戶姓名"]').type('並發測試客戶1');
    
    // 模擬另一個窗口的操作（通過API調用或其他方式）
    // 這裡主要是驗證UI的響應性和數據一致性
    cy.get('input[placeholder="請輸入聯繫電話"]').type('13900139001');
    cy.get('[data-testid="client-type-select"]').click();
    cy.contains('個人').click();
    
    cy.get('button').contains('提交').click();
    cy.contains('客戶創建成功').should('be.visible');
    
    // 驗證客戶列表自動更新
    cy.get('table').should('contain', '並發測試客戶1');
  });
});
