describe('客戶管理完整流程 E2E 測試', () => {
  beforeEach(() => {
    // 登入管理員帳號
    cy.visit('/login');
    cy.get('input[placeholder="請輸入用戶名"]').type('admin');
    cy.get('input[placeholder="請輸入密碼"]').type('admin123456');
    cy.get('button[type="submit"]').click();
    cy.url().should('include', '/dashboard');
    
    // 導向客戶管理頁面
    cy.visit('/clients');
  });

  it('1. 應能正確顯示客戶管理頁面', () => {
    cy.contains('客戶管理').should('be.visible');
    cy.get('table').should('exist');
    cy.contains('新增客戶').should('be.visible');
  });

  it('2. 客戶搜索和篩選功能', () => {
    // 搜索功能 - 中文姓名模糊匹配
    cy.get('input[placeholder="搜索客戶姓名、電話或郵箱"]').type('李');
    cy.get('button').contains('搜索').click();
    cy.get('table tbody tr').each(($row) => {
      cy.wrap($row).should('contain', '李');
    });
    
    // 清空搜索
    cy.get('input[placeholder="搜索客戶姓名、電話或郵箱"]').clear();
    cy.get('button').contains('搜索').click();
    
    // 按客戶類型篩選
    cy.get('[data-testid="client-type-filter"]').click();
    cy.contains('企業').click();
    
    // 按客戶來源篩選  
    cy.get('[data-testid="source-filter"]').click();
    cy.contains('推薦').click();
  });

  it('3. 創建新客戶 - 輸入驗證測試', () => {
    cy.contains('新增客戶').click();
    
    // 測試必填字段驗證
    cy.get('button').contains('提交').click();
    cy.contains('客戶姓名不能為空').should('be.visible');
    cy.contains('聯繫電話不能為空').should('be.visible');
    cy.contains('請選擇客戶類型').should('be.visible');
  });

  it('4. 創建新客戶 - 電話號碼驗證', () => {
    cy.contains('新增客戶').click();
    
    // 測試無效電話號碼
    cy.get('input[placeholder="請輸入客戶姓名"]').type('測試客戶');
    cy.get('input[placeholder="請輸入聯繫電話"]').type('123');
    cy.get('[data-testid="client-type-select"]').click();
    cy.contains('個人').click();
    
    cy.get('button').contains('提交').click();
    cy.contains('請輸入有效的電話號碼').should('be.visible');
  });

  it('5. 創建新客戶 - 郵箱驗證', () => {
    cy.contains('新增客戶').click();
    
    // 測試無效郵箱
    cy.get('input[placeholder="請輸入客戶姓名"]').type('測試客戶');
    cy.get('input[placeholder="請輸入聯繫電話"]').type('13800138000');
    cy.get('input[placeholder="請輸入郵箱地址（可選）"]').type('invalid-email');
    cy.get('[data-testid="client-type-select"]').click();
    cy.contains('個人').click();
    
    cy.get('button').contains('提交').click();
    cy.contains('請輸入有效的郵箱地址').should('be.visible');
  });

  it('6. 創建個人客戶 - 完整流程', () => {
    cy.contains('新增客戶').click();
    
    // 填寫基本信息
    cy.get('input[placeholder="請輸入客戶姓名"]').type('張三豐');
    cy.get('input[placeholder="請輸入聯繫電話"]').type('13800138001');
    cy.get('input[placeholder="請輸入郵箱地址（可選）"]').type('zhang@example.com');
    
    // 選擇客戶類型
    cy.get('[data-testid="client-type-select"]').click();
    cy.contains('個人').click();
    
    // 填寫個人信息
    cy.get('input[placeholder="請輸入身份證號"]').type('110101199001010001');
    
    // 選擇性別
    cy.get('[data-testid="gender-select"]').click();
    cy.contains('男').click();
    
    // 填寫地址
    cy.get('textarea[placeholder="請輸入聯繫地址"]').type('北京市朝陽區測試街道123號');
    
    // 選擇客戶來源
    cy.get('[data-testid="source-select"]').click();
    cy.contains('網絡咨詢').click();
    
    // 填寫備注
    cy.get('textarea[placeholder="請輸入備注信息"]').type('E2E測試創建的個人客戶');
    
    // 提交表單
    cy.get('button').contains('提交').click();
    
    // 驗證創建成功
    cy.contains('客戶創建成功').should('be.visible');
    cy.get('table').should('contain', '張三豐');
    cy.get('table').should('contain', '13800138001');
  });

  it('7. 創建企業客戶 - 完整流程', () => {
    cy.contains('新增客戶').click();
    
    // 填寫企業信息
    cy.get('input[placeholder="請輸入客戶姓名"]').type('北京測試科技有限公司');
    cy.get('input[placeholder="請輸入聯繫電話"]').type('010-88888888');
    cy.get('input[placeholder="請輸入郵箱地址（可選）"]').type('contact@testtech.com');
    
    // 選擇企業類型
    cy.get('[data-testid="client-type-select"]').click();
    cy.contains('企業').click();
    
    // 填寫統一社會信用代碼
    cy.get('input[placeholder="請輸入統一社會信用代碼"]').type('91110000000000000X');
    
    // 填寫法人代表
    cy.get('input[placeholder="請輸入法人代表"]').type('李四');
    
    // 填寫註冊地址
    cy.get('textarea[placeholder="請輸入註冊地址"]').type('北京市海淀區中關村大街1號');
    
    // 選擇行業類別
    cy.get('[data-testid="industry-select"]').click();
    cy.contains('信息技術').click();
    
    // 提交表單
    cy.get('button').contains('提交').click();
    
    // 驗證創建成功
    cy.contains('客戶創建成功').should('be.visible');
    cy.get('table').should('contain', '北京測試科技有限公司');
  });

  it('8. 查看客戶詳情', () => {
    // 查看個人客戶詳情
    cy.get('table').contains('張三豐').parent('tr').within(() => {
      cy.contains('查看').click();
    });
    
    // 驗證客戶詳情頁面
    cy.contains('客戶詳情').should('be.visible');
    cy.get('[data-testid="client-name"]').should('contain', '張三豐');
    cy.get('[data-testid="client-phone"]').should('contain', '13800138001');
    cy.get('[data-testid="client-type"]').should('contain', '個人');
    cy.get('[data-testid="id-number"]').should('contain', '110101199001010001');
    
    // 關閉詳情頁面
    cy.get('.ant-modal .ant-modal-close').click();
  });

  it('9. 編輯客戶信息', () => {
    // 編輯個人客戶
    cy.get('table').contains('張三豐').parent('tr').within(() => {
      cy.contains('編輯').click();
    });
    
    // 修改客戶信息
    cy.get('input[placeholder="請輸入客戶姓名"]')
      .clear()
      .type('張三豐(已修改)');
    
    cy.get('input[placeholder="請輸入聯繫電話"]')
      .clear()  
      .type('13800138002');
    
    cy.get('textarea[placeholder="請輸入備注信息"]')
      .clear()
      .type('已修改的客戶備注信息');
    
    // 提交修改
    cy.get('button').contains('提交').click();
    
    // 驗證修改成功
    cy.contains('客戶信息更新成功').should('be.visible');
    cy.get('table').should('contain', '張三豐(已修改)');
    cy.get('table').should('contain', '13800138002');
  });

  it('10. 客戶銀行賬戶管理', () => {
    // 進入客戶詳情
    cy.get('table').contains('張三豐(已修改)').parent('tr').within(() => {
      cy.contains('查看').click();
    });
    
    // 進入銀行賬戶管理
    cy.contains('銀行賬戶').click();
    
    // 添加銀行賬戶
    cy.contains('添加賬戶').click();
    cy.get('input[placeholder="請輸入銀行名稱"]').type('中國銀行');
    cy.get('input[placeholder="請輸入賬戶號碼"]').type('6217000000000001');
    cy.get('input[placeholder="請輸入開戶名"]').type('張三豐');
    
    cy.get('button').contains('添加').click();
    
    // 驗證添加成功
    cy.contains('銀行賬戶添加成功').should('be.visible');
    cy.get('table').should('contain', '中國銀行');
    cy.get('table').should('contain', '6217000000000001');
  });

  it('11. 客戶聯繫歷史記錄', () => {
    // 進入客戶詳情
    cy.get('table').contains('張三豐(已修改)').parent('tr').within(() => {
      cy.contains('查看').click();
    });
    
    // 進入聯繫歷史
    cy.contains('聯繫記錄').click();
    
    // 添加聯繫記錄
    cy.contains('新增記錄').click();
    cy.get('[data-testid="contact-type-select"]').click();
    cy.contains('電話').click();
    
    cy.get('textarea[placeholder="請輸入聯繫內容"]')
      .type('客戶咨詢法律問題，已提供初步建議');
    
    cy.get('[data-testid="contact-date"]').click();
    cy.get('.ant-picker-today-btn').click();
    
    cy.get('button').contains('保存').click();
    
    // 驗證記錄添加成功
    cy.contains('聯繫記錄添加成功').should('be.visible');
  });

  it('12. 客戶關聯案件查看', () => {
    // 進入客戶詳情
    cy.get('table').contains('張三豐(已修改)').parent('tr').within(() => {
      cy.contains('查看').click();
    });
    
    // 查看關聯案件
    cy.contains('關聯案件').click();
    
    // 驗證關聯案件列表
    cy.get('[data-testid="related-cases"]').should('exist');
    
    // 如果有案件，檢查案件信息顯示
    cy.get('body').then(($body) => {
      if ($body.find('.ant-table-tbody tr').length > 0) {
        cy.get('.ant-table').should('contain', '案件編號');
        cy.get('.ant-table').should('contain', '案件標題');
      }
    });
  });

  it('13. 批量導入客戶功能', () => {
    // 點擊批量導入
    cy.contains('批量導入').click();
    
    // 下載模板
    cy.contains('下載模板').click();
    cy.contains('模板下載成功').should('be.visible');
    
    // 取消導入
    cy.get('.ant-modal .ant-btn-default').click();
  });

  it('14. 導出客戶列表', () => {
    // 導出客戶列表
    cy.contains('導出').click();
    
    // 選擇導出格式
    cy.get('[data-testid="export-format"]').click();
    cy.contains('Excel').click();
    
    // 選擇導出字段
    cy.get('[data-testid="export-fields"]').within(() => {
      cy.get('input[value="name"]').check();
      cy.get('input[value="phone"]').check();
      cy.get('input[value="email"]').check();
    });
    
    // 確認導出
    cy.get('button').contains('確認導出').click();
    
    // 驗證導出成功
    cy.contains('客戶列表導出成功').should('be.visible');
  });

  it('15. 刪除客戶功能', () => {
    // 刪除企業客戶
    cy.get('table').contains('北京測試科技有限公司').parent('tr').within(() => {
      cy.contains('刪除').click();
    });
    
    // 輸入管理員密碼確認
    cy.get('input[placeholder="請輸入管理員密碼確認"]').type('admin123456');
    cy.contains('確認刪除').click();
    
    // 驗證刪除成功
    cy.contains('客戶刪除成功').should('be.visible');
    cy.get('table').should('not.contain', '北京測試科技有限公司');
  });

  it('16. 客戶數據統計查看', () => {
    // 查看客戶統計面板
    cy.get('[data-testid="total-clients"]').should('contain', '總客戶');
    cy.get('[data-testid="individual-clients"]').should('contain', '個人');
    cy.get('[data-testid="corporate-clients"]').should('contain', '企業');
    cy.get('[data-testid="recent-clients"]').should('contain', '新增');
    
    // 檢查客戶來源分布圖表
    cy.get('[data-testid="client-source-chart"]').should('exist');
    
    // 檢查客戶增長趨勢圖
    cy.get('[data-testid="client-growth-chart"]').should('exist');
  });
});
