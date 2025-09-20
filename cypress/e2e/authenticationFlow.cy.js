describe('身份認證流程 E2E 測試', () => {
  beforeEach(() => {
    // 訪問登入頁面
    cy.visit('/login');
  });

  it('1. 應能正確顯示登入頁面', () => {
    cy.contains('用戶登入').should('be.visible');
    cy.get('input[placeholder="請輸入用戶名"]').should('be.visible');
    cy.get('input[placeholder="請輸入密碼"]').should('be.visible');
    cy.get('button[type="submit"]').should('contain', '登入');
  });

  it('2. 登入驗證 - 空用戶名應顯示錯誤', () => {
    cy.get('input[placeholder="請輸入密碼"]').type('test123');
    cy.get('button[type="submit"]').click();
    cy.contains('用戶名不能少於3個字符').should('be.visible');
  });

  it('3. 登入驗證 - 空密碼應顯示錯誤', () => {
    cy.get('input[placeholder="請輸入用戶名"]').type('admin');
    cy.get('button[type="submit"]').click();
    cy.contains('密碼不能少於6個字符').should('be.visible');
  });

  it('4. 登入驗證 - 用戶名長度驗證', () => {
    cy.get('input[placeholder="請輸入用戶名"]').type('ab');
    cy.get('input[placeholder="請輸入密碼"]').type('test123456');
    cy.get('button[type="submit"]').click();
    cy.contains('用戶名不能少於3個字符').should('be.visible');
  });

  it('5. 登入驗證 - 密碼長度驗證', () => {
    cy.get('input[placeholder="請輸入用戶名"]').type('admin');
    cy.get('input[placeholder="請輸入密碼"]').type('123');
    cy.get('button[type="submit"]').click();
    cy.contains('密碼不能少於6個字符').should('be.visible');
  });

  it('6. 成功登入並導向儀表板', () => {
    cy.get('input[placeholder="請輸入用戶名"]').type('admin');
    cy.get('input[placeholder="請輸入密碼"]').type('admin123456');
    cy.get('button[type="submit"]').click();
    
    // 驗證登入成功
    cy.url().should('include', '/dashboard');
    cy.contains('歡迎').should('be.visible');
  });

  it('7. 記住我功能測試', () => {
    cy.get('input[placeholder="請輸入用戶名"]').type('admin');
    cy.get('input[placeholder="請輸入密碼"]').type('admin123456');
    cy.get('input[type="checkbox"]').check(); // 記住我
    cy.get('button[type="submit"]').click();
    
    // 驗證登入成功
    cy.url().should('include', '/dashboard');
  });

  it('8. 登出功能測試', () => {
    // 先登入
    cy.get('input[placeholder="請輸入用戶名"]').type('admin');
    cy.get('input[placeholder="請輸入密碼"]').type('admin123456');
    cy.get('button[type="submit"]').click();
    cy.url().should('include', '/dashboard');
    
    // 執行登出
    cy.get('[data-testid="user-menu"]').click();
    cy.contains('登出').click();
    
    // 驗證回到登入頁面
    cy.url().should('include', '/login');
  });
});
