describe('用戶管理模組 E2E 測試', () => {
  beforeEach(() => {
    // 假設已登入管理員帳號，或在這裡執行登入流程
    cy.visit('/users');
  });

  it('1. 應能正確顯示用戶列表與序號', () => {
    cy.get('table').should('exist');
    cy.get('table tbody tr').each(($tr, idx) => {
      cy.wrap($tr).find('td').first().should('contain', idx + 1);
    });
  });

  it('2. 搜尋功能可用', () => {
    cy.get('input[placeholder="搜索用戶名、姓名或郵件"]').type('admin');
    cy.get('button').contains('搜索').click();
    cy.get('table').should('contain', 'admin');
  });

  it('3. 角色篩選功能可用', () => {
    cy.get('span').contains('角色篩選').click();
    cy.get('div[title="管理員"]').click();
    cy.get('table').find('tr').each(($tr) => {
      cy.wrap($tr).should('contain', '管理員');
    });
  });

  it('4. 新增用戶功能', () => {
    cy.contains('新增用戶').click();
    cy.get('input[placeholder="請輸入用戶名"]').type('testuser');
    cy.get('input[placeholder="請輸入姓名"]').type('測試用戶');
    cy.get('input[placeholder="請輸入密碼"]').type('test1234');
    cy.get('input[placeholder="請輸入電子郵件（可選）"]').type('testuser@example.com');
    cy.get('span').contains('請選擇角色').click();
    cy.get('div[title="職員"]').click();
    cy.get('span').contains('是否為律師').click();
    cy.get('div[title="否"]').click();
    cy.contains('提交').click();
    cy.contains('用戶創建成功');
    cy.get('table').should('contain', 'testuser');
  });

  it('5. 編輯用戶功能', () => {
    cy.get('table').contains('testuser').parent('tr').within(() => {
      cy.contains('編輯').click();
    });
    cy.get('input[placeholder="請輸入姓名"]').clear().type('測試用戶-修改');
    cy.contains('提交').click();
    cy.contains('用戶更新成功');
    cy.get('table').should('contain', '測試用戶-修改');
  });

  it('6. 查看用戶詳情', () => {
    cy.get('table').contains('testuser').parent('tr').within(() => {
      cy.contains('查看').click();
    });
    cy.get('.ant-modal').should('contain', 'testuser');
    cy.get('.ant-modal').should('contain', '測試用戶-修改');
    cy.get('.ant-modal .ant-modal-close').click();
  });

  it('7. 刪除用戶功能（含密碼驗證）', () => {
    cy.get('table').contains('testuser').parent('tr').within(() => {
      cy.contains('刪除').click();
    });
    cy.get('input[placeholder="請輸入管理員密碼"]').type('你的管理員密碼');
    cy.contains('確認刪除').click();
    cy.contains('用戶刪除成功');
    cy.get('table').should('not.contain', 'testuser');
  });
}); 