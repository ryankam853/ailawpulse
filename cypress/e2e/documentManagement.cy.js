describe('文檔管理完整流程 E2E 測試', () => {
  beforeEach(() => {
    // 登入管理員帳號
    cy.visit('/login');
    cy.get('input[placeholder="請輸入用戶名"]').type('admin');
    cy.get('input[placeholder="請輸入密碼"]').type('admin123456');
    cy.get('button[type="submit"]').click();
    cy.url().should('include', '/dashboard');
    
    // 導向文檔管理頁面
    cy.visit('/documents');
  });

  it('1. 應能正確顯示文檔管理頁面', () => {
    cy.contains('文檔管理').should('be.visible');
    cy.get('table').should('exist');
    cy.contains('上傳文檔').should('be.visible');
  });

  it('2. 文檔搜索和篩選功能', () => {
    // 搜索功能
    cy.get('input[placeholder="搜索文檔名稱或標籤"]').type('測試');
    cy.get('button').contains('搜索').click();
    
    // 文檔類型篩選
    cy.get('[data-testid="document-type-filter"]').click();
    cy.contains('合同').click();
    
    // 上傳者篩選
    cy.get('[data-testid="uploader-filter"]').click();
    cy.get('.ant-select-dropdown .ant-select-item').first().click();
  });

  it('3. 文檔上傳 - 文件類型驗證', () => {
    cy.contains('上傳文檔').click();
    
    // 測試不支持的文件類型
    cy.fixture('test-image.exe', null).as('invalidFile');
    cy.get('input[type="file"]').selectFile({
      contents: '@invalidFile',
      fileName: 'virus.exe'
    }, { force: true });
    
    cy.contains('不支持的文件類型').should('be.visible');
  });

  it('4. 文檔上傳 - 文件大小驗證', () => {
    cy.contains('上傳文檔').click();
    
    // 創建一個大文件進行測試 (模擬)
    const largeFile = 'x'.repeat(11 * 1024 * 1024); // 11MB
    cy.get('input[type="file"]').selectFile({
      contents: Cypress.Buffer.from(largeFile),
      fileName: 'large-file.pdf'
    }, { force: true });
    
    cy.contains('文件大小超過限制').should('be.visible');
  });

  it('5. 成功上傳文檔 - PDF文件', () => {
    cy.contains('上傳文檔').click();
    
    // 上傳測試PDF文件
    cy.fixture('sample.pdf', null).as('pdfFile');
    cy.get('input[type="file"]').selectFile('@pdfFile', { force: true });
    
    // 填寫文檔信息
    cy.get('input[placeholder="請輸入文檔標題"]').type('測試PDF文檔 - E2E');
    cy.get('textarea[placeholder="請輸入文檔描述"]').type('這是一個用於E2E測試的PDF文檔');
    
    // 選擇文檔類型
    cy.get('[data-testid="document-type-select"]').click();
    cy.contains('合同').click();
    
    // 選擇關聯案件
    cy.get('[data-testid="case-select"]').click();
    cy.get('.ant-select-dropdown .ant-select-item').first().click();
    
    // 添加標籤
    cy.get('[data-testid="tags-input"]').type('測試標籤{enter}PDF文檔{enter}');
    
    // 提交上傳
    cy.get('button').contains('上傳').click();
    
    // 驗證上傳成功
    cy.contains('文檔上傳成功').should('be.visible');
    cy.get('table').should('contain', '測試PDF文檔 - E2E');
  });

  it('6. 成功上傳文檔 - 圖片文件', () => {
    cy.contains('上傳文檔').click();
    
    // 上傳測試圖片文件
    cy.fixture('test-image.jpg', null).as('imageFile');
    cy.get('input[type="file"]').selectFile('@imageFile', { force: true });
    
    // 填寫文檔信息
    cy.get('input[placeholder="請輸入文檔標題"]').type('測試圖片文檔 - E2E');
    cy.get('textarea[placeholder="請輸入文檔描述"]').type('這是一個用於E2E測試的圖片文檔');
    
    // 選擇文檔類型
    cy.get('[data-testid="document-type-select"]').click();
    cy.contains('證據').click();
    
    // 提交上傳
    cy.get('button').contains('上傳').click();
    
    // 驗證上傳成功
    cy.contains('文檔上傳成功').should('be.visible');
    cy.get('table').should('contain', '測試圖片文檔 - E2E');
  });

  it('7. 查看文檔詳情', () => {
    // 點擊文檔查看
    cy.get('table').contains('測試PDF文檔 - E2E').parent('tr').within(() => {
      cy.contains('查看').click();
    });
    
    // 驗證文檔詳情模態框
    cy.get('.ant-modal').should('be.visible');
    cy.get('.ant-modal').should('contain', '測試PDF文檔 - E2E');
    cy.get('.ant-modal').should('contain', '合同');
    cy.get('.ant-modal').should('contain', '測試標籤');
    
    // 關閉模態框
    cy.get('.ant-modal .ant-modal-close').click();
  });

  it('8. 下載文檔功能', () => {
    // 點擊下載按鈕
    cy.get('table').contains('測試PDF文檔 - E2E').parent('tr').within(() => {
      cy.contains('下載').click();
    });
    
    // 驗證下載請求
    cy.contains('文檔下載開始').should('be.visible');
  });

  it('9. 編輯文檔信息', () => {
    // 編輯文檔
    cy.get('table').contains('測試PDF文檔 - E2E').parent('tr').within(() => {
      cy.contains('編輯').click();
    });
    
    // 修改標題
    cy.get('input[placeholder="請輸入文檔標題"]')
      .clear()
      .type('測試PDF文檔 - E2E (已修改)');
    
    // 修改描述
    cy.get('textarea[placeholder="請輸入文檔描述"]')
      .clear()
      .type('已修改的文檔描述，用於驗證編輯功能');
    
    // 更新文檔類型
    cy.get('[data-testid="document-type-select"]').click();
    cy.contains('報告').click();
    
    // 提交修改
    cy.get('button').contains('保存').click();
    
    // 驗證修改成功
    cy.contains('文檔信息更新成功').should('be.visible');
    cy.get('table').should('contain', '測試PDF文檔 - E2E (已修改)');
  });

  it('10. 文檔版本管理', () => {
    // 查看文檔版本
    cy.get('table').contains('測試PDF文檔 - E2E (已修改)').parent('tr').within(() => {
      cy.contains('版本').click();
    });
    
    // 驗證版本歷史
    cy.get('.ant-modal').should('contain', '版本歷史');
    cy.get('.ant-modal').should('contain', 'v1.0');
    
    // 關閉版本模態框
    cy.get('.ant-modal .ant-modal-close').click();
  });

  it('11. 批量操作功能', () => {
    // 選擇多個文檔
    cy.get('table tbody tr').first().find('input[type="checkbox"]').check();
    cy.get('table tbody tr').eq(1).find('input[type="checkbox"]').check();
    
    // 批量下載
    cy.contains('批量下載').click();
    cy.contains('批量下載開始').should('be.visible');
    
    // 批量刪除
    cy.contains('批量刪除').click();
    cy.get('.ant-modal').should('contain', '確認刪除');
    cy.get('.ant-modal .ant-btn-default').click(); // 取消
  });

  it('12. 文檔分享功能', () => {
    // 分享文檔
    cy.get('table').contains('測試PDF文檔 - E2E (已修改)').parent('tr').within(() => {
      cy.contains('分享').click();
    });
    
    // 設置分享權限
    cy.get('[data-testid="share-permission"]').click();
    cy.contains('只讀').click();
    
    // 設置有效期
    cy.get('[data-testid="share-expiry"]').click();
    cy.get('.ant-picker-cell-today').click();
    
    // 生成分享連結
    cy.get('button').contains('生成分享連結').click();
    
    // 驗證分享成功
    cy.contains('分享連結生成成功').should('be.visible');
    cy.get('[data-testid="share-link"]').should('exist');
  });

  it('13. 刪除文檔功能', () => {
    // 刪除測試圖片文檔
    cy.get('table').contains('測試圖片文檔 - E2E').parent('tr').within(() => {
      cy.contains('刪除').click();
    });
    
    // 確認刪除
    cy.get('.ant-modal').should('be.visible');
    cy.contains('確定刪除').click();
    
    // 驗證刪除成功
    cy.contains('文檔刪除成功').should('be.visible');
    cy.get('table').should('not.contain', '測試圖片文檔 - E2E');
  });

  it('14. 文檔回收站功能', () => {
    // 進入回收站
    cy.contains('回收站').click();
    
    // 驗證回收站頁面
    cy.contains('文檔回收站').should('be.visible');
    cy.get('table').should('contain', '測試圖片文檔 - E2E');
    
    // 恢復文檔
    cy.get('table').contains('測試圖片文檔 - E2E').parent('tr').within(() => {
      cy.contains('恢復').click();
    });
    
    // 驗證恢復成功
    cy.contains('文檔恢復成功').should('be.visible');
    
    // 返回文檔列表
    cy.contains('文檔列表').click();
    cy.get('table').should('contain', '測試圖片文檔 - E2E');
  });
});
