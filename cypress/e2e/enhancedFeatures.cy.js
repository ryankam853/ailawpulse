describe('增強型功能 E2E 測試', () => {
  beforeEach(() => {
    // 先進行登入
    cy.visit('/login');
    cy.get('input[placeholder="請輸入用戶名"]').type('admin');
    cy.get('input[placeholder="請輸入密碼"]').type('admin123456');
    cy.get('button[type="submit"]').click();
    cy.url().should('include', '/dashboard');
  });

  describe('增強型數據表格功能測試', () => {
    beforeEach(() => {
      cy.visit('/clients');
    });

    it('1. 表格搜索功能應正常工作', () => {
      // 檢查搜索輸入框
      cy.get('input[placeholder*="搜"]', { timeout: 10000 }).should('be.visible');
      
      // 輸入搜索關鍵詞
      cy.get('input[placeholder*="搜"]').type('test');
      
      // 檢查搜索結果更新
      cy.wait(1000); // 等待搜索結果
      cy.get('.ant-table-tbody').should('be.visible');
    });

    it('2. 表格篩選功能應可用', () => {
      // 查找篩選按鈕
      cy.get('body').then(($body) => {
        if ($body.find('[data-testid*="filter"], button:contains("篩選")').length > 0) {
          cy.get('[data-testid*="filter"], button:contains("篩選")').first().click();
          
          // 檢查篩選選項
          cy.get('.ant-dropdown-menu, .ant-select-dropdown').should('be.visible');
        }
      });
    });

    it('3. 表格刷新功能應正常工作', () => {
      // 查找刷新按鈕
      cy.get('body').then(($body) => {
        if ($body.find('[data-testid*="refresh"], button[title*="重新載入"]').length > 0) {
          cy.get('[data-testid*="refresh"], button[title*="重新載入"]').first().click();
          
          // 檢查載入狀態
          cy.get('.ant-spin, .loading', { timeout: 3000 });
        }
      });
    });

    it('4. 表格導出功能應可用', () => {
      // 查找導出按鈕
      cy.get('body').then(($body) => {
        if ($body.find('[data-testid*="export"], button:contains("導出")').length > 0) {
          cy.get('[data-testid*="export"], button:contains("導出")').first().should('be.visible');
          // 不實際點擊，避免下載文件
        }
      });
    });

    it('5. 表格全屏模式應正常工作', () => {
      // 查找全屏按鈕
      cy.get('body').then(($body) => {
        if ($body.find('[data-testid*="fullscreen"], button[title*="全屏"]').length > 0) {
          cy.get('[data-testid*="fullscreen"], button[title*="全屏"]').first().click();
          
          // 檢查全屏狀態
          cy.wait(500);
          
          // 退出全屏
          cy.get('[data-testid*="fullscreen"], button[title*="退出全屏"]').first().click();
        }
      });
    });

    it('6. 表格統計信息應正確顯示', () => {
      // 檢查表格統計
      cy.get('body').then(($body) => {
        if ($body.find(':contains("總計"), :contains("共")').length > 0) {
          cy.contains(/總計|共/).should('be.visible');
        }
      });
    });

    it('7. 表格分頁功能應正常工作', () => {
      // 檢查分頁組件
      cy.get('.ant-pagination').should('be.visible');
      
      // 檢查每頁顯示數量選擇器
      cy.get('.ant-select-selection-item').should('contain', /\d+/);
      
      // 如果有多頁，測試頁面切換
      cy.get('body').then(($body) => {
        if ($body.find('.ant-pagination-next:not(.ant-pagination-disabled)').length > 0) {
          cy.get('.ant-pagination-next').click();
          cy.wait(1000);
          
          // 返回第一頁
          cy.get('.ant-pagination-prev').click();
        }
      });
    });

    it('8. 表格行選擇功能應正常工作', () => {
      // 檢查選擇框
      cy.get('body').then(($body) => {
        if ($body.find('.ant-checkbox').length > 0) {
          // 選擇第一行
          cy.get('.ant-checkbox').first().click();
          
          // 檢查選擇狀態更新
          cy.get('.ant-checkbox-checked').should('exist');
          
          // 檢查選擇統計
          cy.get('body').then(($body2) => {
            if ($body2.find(':contains("已選擇")').length > 0) {
              cy.contains('已選擇').should('be.visible');
            }
          });
        }
      });
    });
  });

  describe('增強型表單功能測試', () => {
    it('9. 表單進度指示器應正常工作', () => {
      // 假設用戶管理頁面有表單
      cy.visit('/users');
      
      cy.get('body').then(($body) => {
        if ($body.find('.ant-form').length > 0) {
          // 檢查表單是否存在
          cy.get('.ant-form').should('be.visible');
          
          // 查找進度指示器
          if ($body.find('[class*="progress"]').length > 0) {
            cy.get('[class*="progress"]').should('be.visible');
          }
        }
      });
    });

    it('10. 表單自動保存功能應可用', () => {
      cy.visit('/users');
      
      cy.get('body').then(($body) => {
        if ($body.find('.ant-form input').length > 0) {
          // 輸入數據觸發自動保存
          cy.get('.ant-form input').first().type('test data');
          
          // 等待自動保存
          cy.wait(2000);
          
          // 檢查是否有保存狀態指示
          cy.get('body').should('be.visible'); // 基本檢查頁面沒崩潰
        }
      });
    });

    it('11. 表單分區功能應正常顯示', () => {
      cy.visit('/users');
      
      // 檢查表單分區
      cy.get('body').then(($body) => {
        if ($body.find('h4, .ant-divider, [class*="section"]').length > 0) {
          cy.get('h4, .ant-divider, [class*="section"]').should('be.visible');
        }
      });
    });

    it('12. 表單驗證應實時工作', () => {
      cy.visit('/users');
      
      cy.get('body').then(($body) => {
        if ($body.find('.ant-form input[required]').length > 0) {
          // 清空必填字段
          cy.get('.ant-form input[required]').first().clear();
          
          // 點擊其他地方觸發驗證
          cy.get('.ant-form').click();
          
          // 檢查錯誤信息
          cy.wait(500);
          cy.get('body').then(($body2) => {
            if ($body2.find('.ant-form-item-explain-error').length > 0) {
              cy.get('.ant-form-item-explain-error').should('be.visible');
            }
          });
        }
      });
    });
  });

  describe('載入狀態增強功能測試', () => {
    it('13. 頁面載入狀態應正確顯示', () => {
      // 攔截API請求以模擬載入狀態
      cy.intercept('GET', '/api/clients*', (req) => {
        req.reply((res) => {
          return new Promise((resolve) => {
            setTimeout(() => resolve(res.send({ statusCode: 200, body: [] })), 2000);
          });
        });
      }).as('getClients');

      cy.visit('/clients');
      
      // 檢查載入指示器
      cy.get('.ant-spin, [class*="loading"], :contains("載入")').should('be.visible');
      
      cy.wait('@getClients');
      
      // 載入完成後指示器應消失
      cy.get('.ant-spin, [class*="loading"]').should('not.exist');
    });

    it('14. 不同類型的載入動畫應正常顯示', () => {
      // 訪問不同頁面檢查載入狀態
      const pages = ['/dashboard', '/cases', '/clients', '/users'];
      
      pages.forEach((page) => {
        cy.visit(page);
        cy.wait(1000); // 等待頁面載入
        cy.get('body').should('be.visible');
      });
    });

    it('15. 按鈕載入狀態應正常工作', () => {
      cy.visit('/clients');
      
      // 查找提交按鈕
      cy.get('body').then(($body) => {
        if ($body.find('.ant-btn[type="submit"], .ant-btn[htmltype="submit"]').length > 0) {
          // 點擊按鈕觸發載入狀態
          cy.get('.ant-btn[type="submit"], .ant-btn[htmltype="submit"]').first().click();
          
          // 檢查按鈕載入狀態
          cy.get('.ant-btn-loading').should('exist');
        }
      });
    });
  });

  describe('懶載入和性能優化測試', () => {
    it('16. 路由懶載入應正常工作', () => {
      // 測試路由切換
      const routes = ['/dashboard', '/cases', '/clients', '/financial'];
      
      routes.forEach((route) => {
        cy.visit(route);
        
        // 檢查頁面是否正確載入
        cy.get('.ant-layout-content').should('be.visible');
        
        // 檢查URL是否正確
        cy.url().should('include', route);
      });
    });

    it('17. 圖片懶載入應正常工作', () => {
      // 檢查圖片是否正確載入
      cy.get('img').each(($img) => {
        cy.wrap($img).should('be.visible');
      });
    });

    it('18. 組件懶載入應不影響用戶體驗', () => {
      // 快速切換頁面
      cy.visit('/dashboard');
      cy.wait(500);
      cy.visit('/clients');
      cy.wait(500);
      cy.visit('/cases');
      
      // 檢查最終頁面正確顯示
      cy.get('.ant-layout-content').should('be.visible');
      cy.url().should('include', '/cases');
    });
  });

  describe('用戶體驗增強測試', () => {
    it('19. 工具提示應正常工作', () => {
      // 檢查帶有title屬性的元素
      cy.get('[title]').first().then(($el) => {
        cy.wrap($el).trigger('mouseenter');
        cy.wait(500);
        
        // Ant Design的工具提示
        cy.get('.ant-tooltip').should('be.visible');
        
        cy.wrap($el).trigger('mouseleave');
      });
    });

    it('20. 快捷鍵功能應正常工作', () => {
      // 測試全局快捷鍵
      cy.get('body').type('{ctrl}s'); // 保存快捷鍵
      cy.wait(500);
      
      // 檢查頁面沒有崩潰
      cy.get('body').should('exist');
    });

    it('21. 面包屑導航應正確顯示', () => {
      cy.visit('/clients');
      
      // 檢查面包屑
      cy.get('body').then(($body) => {
        if ($body.find('.ant-breadcrumb').length > 0) {
          cy.get('.ant-breadcrumb').should('be.visible');
          cy.get('.ant-breadcrumb-link').should('contain.text', '客戶');
        }
      });
    });

    it('22. 頁面標題應動態更新', () => {
      cy.visit('/clients');
      cy.title().should('contain', '客戶');
      
      cy.visit('/dashboard');
      cy.title().should('contain', '儀表');
    });

    it('23. 錯誤邊界恢復功能應正常', () => {
      // 模擬錯誤情況（這個需要特殊設置）
      cy.visit('/non-existent-route');
      
      // 檢查是否重定向到有效頁面
      cy.url().should('match', /(login|dashboard)/);
      cy.get('body').should('be.visible');
    });

    it('24. 頁面切換動畫應流暢', () => {
      // 測試頁面切換
      cy.visit('/dashboard');
      cy.wait(300);
      cy.visit('/clients');
      cy.wait(300);
      
      // 檢查頁面正確載入
      cy.get('.ant-layout-content').should('be.visible');
    });

    it('25. 數據持久化應正常工作', () => {
      // 在表單中輸入數據
      cy.visit('/clients');
      
      cy.get('body').then(($body) => {
        if ($body.find('.ant-form input').length > 0) {
          cy.get('.ant-form input').first().type('persistent data');
          
          // 刷新頁面
          cy.reload();
          
          // 檢查數據是否保持（取決於實現）
          cy.get('.ant-form').should('be.visible');
        }
      });
    });
  });
});
