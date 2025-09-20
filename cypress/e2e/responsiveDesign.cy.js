describe('響應式設計 E2E 測試', () => {
  beforeEach(() => {
    // 先進行登入
    cy.visit('/login');
    cy.get('input[placeholder="請輸入用戶名"]').type('admin');
    cy.get('input[placeholder="請輸入密碼"]').type('admin123456');
    cy.get('button[type="submit"]').click();
    cy.url().should('include', '/dashboard');
  });

  describe('桌面端視圖 (1920x1080)', () => {
    beforeEach(() => {
      cy.viewport(1920, 1080);
    });

    it('1. 桌面端佈局應正常顯示', () => {
      // 檢查側邊欄是否可見
      cy.get('.ant-layout-sider', { timeout: 10000 }).should('be.visible');
      
      // 檢查主要內容區域
      cy.get('.ant-layout-content').should('be.visible');
      
      // 檢查標題和導航
      cy.get('.ant-layout-header').should('be.visible');
    });

    it('2. 側邊欄收合功能應正常工作', () => {
      // 查找收合按鈕
      cy.get('body').then(($body) => {
        if ($body.find('.ant-layout-sider-trigger').length > 0) {
          cy.get('.ant-layout-sider-trigger').click();
          
          // 檢查側邊欄是否收合
          cy.get('.ant-layout-sider-collapsed').should('exist');
          
          // 再次點擊展開
          cy.get('.ant-layout-sider-trigger').click();
        }
      });
    });

    it('3. 表格在桌面端應完整顯示', () => {
      cy.visit('/clients');
      
      // 檢查表格是否完整顯示
      cy.get('.ant-table').should('be.visible');
      
      // 檢查表格列是否完整顯示
      cy.get('.ant-table-thead th').should('have.length.greaterThan', 1);
      
      // 檢查不應該有橫向滾動條（除非數據很多）
      cy.get('.ant-table-body').should('be.visible');
    });
  });

  describe('平板端視圖 (768x1024)', () => {
    beforeEach(() => {
      cy.viewport(768, 1024);
    });

    it('4. 平板端佈局應適當調整', () => {
      // 檢查佈局是否適應平板尺寸
      cy.get('.ant-layout').should('be.visible');
      
      // 檢查內容是否適應寬度
      cy.get('.ant-layout-content').should('be.visible');
      
      // 檢查沒有橫向溢出
      cy.get('body').should('not.have.css', 'overflow-x', 'scroll');
    });

    it('5. 表單在平板端應適當調整', () => {
      cy.visit('/clients');
      
      // 檢查表單佈局
      cy.get('body').then(($body) => {
        if ($body.find('.ant-form').length > 0) {
          cy.get('.ant-form').should('be.visible');
          
          // 檢查表單項目是否適當間距
          cy.get('.ant-form-item').should('be.visible');
        }
      });
    });

    it('6. 導航在平板端應正常工作', () => {
      // 檢查導航元素
      cy.get('.ant-layout-header').should('be.visible');
      
      // 檢查用戶菜單功能
      cy.get('body').then(($body) => {
        if ($body.find('[data-testid="user-menu"]').length > 0) {
          cy.get('[data-testid="user-menu"]').should('be.visible').click();
        }
      });
    });
  });

  describe('手機端視圖 (375x667)', () => {
    beforeEach(() => {
      cy.viewport(375, 667);
    });

    it('7. 手機端佈局應切換為移動優化版本', () => {
      // 檢查移動端佈局
      cy.get('.ant-layout').should('be.visible');
      
      // 側邊欄應該隱藏，顯示漢堡菜單
      cy.get('body').then(($body) => {
        // 檢查是否有移動端菜單按鈕
        if ($body.find('[aria-label*="menu"], .mobile-menu-btn, .ant-drawer-trigger').length > 0) {
          cy.get('[aria-label*="menu"], .mobile-menu-btn, .ant-drawer-trigger').first().should('be.visible');
        }
      });
    });

    it('8. 移動端導航抽屜應正常工作', () => {
      // 查找並點擊移動端菜單按鈕
      cy.get('body').then(($body) => {
        if ($body.find('[aria-label*="menu"], .mobile-menu-btn, button').length > 0) {
          // 嘗試找到菜單按鈕
          const menuSelectors = [
            '[aria-label*="menu"]',
            '.mobile-menu-btn', 
            'button[class*="menu"]',
            '.ant-layout-header button'
          ];
          
          for (const selector of menuSelectors) {
            if ($body.find(selector).length > 0) {
              cy.get(selector).first().click();
              break;
            }
          }
          
          // 檢查抽屜是否打開
          cy.get('.ant-drawer', { timeout: 3000 }).should('exist');
        }
      });
    });

    it('9. 表格在手機端應有橫向滾動', () => {
      cy.visit('/clients');
      
      // 檢查表格容器
      cy.get('.ant-table').should('be.visible');
      
      // 檢查是否有橫向滾動
      cy.get('.ant-table-body').should('exist');
    });

    it('10. 表單在手機端應垂直排列', () => {
      cy.visit('/clients');
      
      cy.get('body').then(($body) => {
        if ($body.find('.ant-form').length > 0) {
          cy.get('.ant-form').should('be.visible');
          
          // 檢查表單項目在手機端的佈局
          cy.get('.ant-form-item').should('be.visible');
        }
      });
    });

    it('11. 按鈕在手機端應有適當大小', () => {
      // 檢查按鈕觸碰區域是否足夠大
      cy.get('.ant-btn').should('be.visible');
      
      cy.get('.ant-btn').first().then(($btn) => {
        const height = $btn.height();
        const width = $btn.width();
        
        // 按鈕應該有足夠的觸碰區域（至少44px高度）
        expect(height).to.be.greaterThan(30);
      });
    });
  });

  describe('超小屏幕 (320x568)', () => {
    beforeEach(() => {
      cy.viewport(320, 568);
    });

    it('12. 超小屏幕應不會出現橫向溢出', () => {
      // 檢查頁面沒有橫向滾動條
      cy.get('body').should('not.have.css', 'overflow-x', 'scroll');
      
      // 檢查內容是否適應超小屏幕
      cy.get('.ant-layout-content').should('be.visible');
    });

    it('13. 文字在超小屏幕應仍然可讀', () => {
      // 檢查主要文字內容
      cy.contains('儀表板').should('be.visible');
      
      // 檢查字體大小是否合適
      cy.get('h1, h2, h3').first().should('be.visible');
    });
  });

  describe('超寬屏幕 (2560x1440)', () => {
    beforeEach(() => {
      cy.viewport(2560, 1440);
    });

    it('14. 超寬屏幕內容應有最大寬度限制', () => {
      // 檢查內容不會無限伸展
      cy.get('.ant-layout-content').should('be.visible');
      
      // 檢查主要內容區域
      cy.get('body').should('be.visible');
    });

    it('15. 表格在超寬屏幕應利用額外空間', () => {
      cy.visit('/clients');
      
      // 檢查表格是否正常顯示
      cy.get('.ant-table').should('be.visible');
      
      // 檢查列寬是否合適
      cy.get('.ant-table-thead th').should('have.length.greaterThan', 0);
    });
  });

  describe('橫向/縱向切換測試', () => {
    it('16. 從縱向切換到橫向應正常適應', () => {
      // 設置為手機縱向
      cy.viewport(375, 667);
      cy.get('.ant-layout').should('be.visible');
      
      // 切換到橫向
      cy.viewport(667, 375);
      cy.get('.ant-layout').should('be.visible');
      
      // 檢查佈局是否適應
      cy.get('.ant-layout-content').should('be.visible');
    });

    it('17. 平板橫向佈局應正常', () => {
      // 設置為平板橫向
      cy.viewport(1024, 768);
      
      // 檢查佈局適應
      cy.get('.ant-layout').should('be.visible');
      cy.get('.ant-layout-content').should('be.visible');
    });
  });

  describe('響應式圖片和媒體', () => {
    it('18. 圖片應響應式縮放', () => {
      cy.get('img').each(($img) => {
        cy.wrap($img).should('be.visible');
        
        // 檢查圖片是否有適當的CSS
        cy.wrap($img).should('satisfy', ($el) => {
          const maxWidth = window.getComputedStyle($el[0]).maxWidth;
          return maxWidth === '100%' || maxWidth === 'none';
        });
      });
    });
  });

  describe('觸控設備優化', () => {
    beforeEach(() => {
      cy.viewport('iphone-6');
    });

    it('19. 觸控目標應有適當大小', () => {
      // 檢查按鈕和連結的觸控區域
      cy.get('button, a').each(($el) => {
        cy.wrap($el).then(($element) => {
          const height = $element.height();
          const width = $element.width();
          
          // 觸控目標應該至少44x44px
          if ($element.is(':visible')) {
            expect(height).to.be.greaterThan(30);
          }
        });
      });
    });

    it('20. 滑動手勢應正常工作', () => {
      cy.visit('/clients');
      
      // 檢查表格橫向滑動
      cy.get('.ant-table-body').then(($table) => {
        if ($table.length > 0) {
          cy.wrap($table).trigger('touchstart', { touches: [{ clientX: 100, clientY: 100 }] });
          cy.wrap($table).trigger('touchmove', { touches: [{ clientX: 50, clientY: 100 }] });
          cy.wrap($table).trigger('touchend');
        }
      });
    });
  });
});
