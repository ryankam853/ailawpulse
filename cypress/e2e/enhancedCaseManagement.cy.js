describe('增強案件管理 E2E 測試', () => {
  let testData;
  
  beforeEach(() => {
    // 動態生成測試數據，避免重複
    const timestamp = Date.now();
    testData = {
      client: {
        name: `測試客戶_${timestamp}`,
        phone: `139${String(timestamp).slice(-8)}`,
        email: `test_${timestamp}@example.com`,
        idNumber: `110101199001${String(timestamp).slice(-6)}`
      },
      case: {
        title: `測試案件_${timestamp}`,
        caseNumber: `TEST-${timestamp}`,
        description: `這是一個測試案件，創建於 ${new Date().toLocaleString()}`
      }
    };

    // 登入管理員帳號
    cy.visit('/login');
    cy.get('input[placeholder="請輸入用戶名"]').type('admin');
    cy.get('input[placeholder="請輸入密碼"]').type('admin123456');
    cy.get('button[type="submit"]').click();
    cy.url().should('include', '/dashboard');
    
    // 設置API攔截
    cy.intercept('GET', '/api/cases*').as('getCases');
    cy.intercept('POST', '/api/cases').as('createCase');
    cy.intercept('PUT', '/api/cases/*').as('updateCase');
    cy.intercept('DELETE', '/api/cases/*').as('deleteCase');
    cy.intercept('GET', '/api/clients*').as('getClients');
    cy.intercept('POST', '/api/clients').as('createClient');
  });

  describe('案件管理核心功能測試', () => {
    it('1. 案件列表加載和分頁功能', () => {
      cy.visit('/cases');
      
      // 驗證頁面基本元素
      cy.contains('案件管理').should('be.visible');
      cy.get('table').should('exist');
      cy.contains('新增案件').should('be.visible');
      
      // 等待案件列表加載
      cy.wait('@getCases').then((interception) => {
        expect(interception.response.statusCode).to.equal(200);
        expect(interception.response.body).to.have.property('data');
        
        const responseTime = interception.response.duration || 0;
        expect(responseTime).to.be.lessThan(3000); // 3秒內響應
        cy.log(`✅ 案件列表加載時間：${responseTime}ms`);
      });

      // 測試分頁功能
      cy.get('.ant-pagination').should('exist');
      cy.get('.ant-pagination-item').should('have.length.greaterThan', 0);
      
      // 測試分頁大小選擇
      if (cy.get('.ant-select-selection-item').contains('10')) {
        cy.get('.ant-select-selector').click();
        cy.contains('20').click();
        cy.wait('@getCases');
        
        // 驗證URL參數更新
        cy.url().should('include', 'limit=20');
      }
    });

    it('2. 案件搜索和篩選功能', () => {
      cy.visit('/cases');
      cy.wait('@getCases');
      
      // 測試標題搜索
      const searchTerm = '測試';
      cy.get('input[placeholder*="搜索"]').type(searchTerm);
      cy.get('button').contains('搜索').click();
      
      cy.wait('@getCases').then((interception) => {
        const url = interception.request.url;
        expect(url).to.include(`search=${encodeURIComponent(searchTerm)}`);
      });
      
      // 清除搜索
      cy.get('button').contains('重置').click();
      cy.wait('@getCases');
      
      // 測試狀態篩選
      cy.get('[data-testid="status-filter"]').click();
      cy.contains('進行中').click();
      
      cy.wait('@getCases').then((interception) => {
        const url = interception.request.url;
        expect(url).to.include('status=');
      });
      
      // 驗證篩選結果
      cy.get('table tbody tr').each(($row) => {
        cy.wrap($row).find('[data-testid="case-status"]').should('contain', '進行中');
      });
    });

    it('3. 案件創建 - 完整流程測試', () => {
      cy.visit('/cases');
      cy.contains('新增案件').click();
      
      // 驗證模態框打開
      cy.get('.ant-modal').should('be.visible');
      cy.get('.ant-modal-title').should('contain', '新增案件');
      
      // 填寫案件基本信息
      cy.get('input[placeholder="請輸入案件標題"]')
        .should('be.visible')
        .type(testData.case.title);
      
      cy.get('textarea[placeholder="請輸入案件描述"]')
        .type(testData.case.description);
      
      cy.get('input[placeholder="請輸入案件編號"]')
        .type(testData.case.caseNumber);
      
      // 選擇案件類型
      cy.get('[data-testid="case-type-select"]').click();
      cy.contains('民事').click();
      
      // 選擇案件狀態
      cy.get('[data-testid="case-status-select"]').click();
      cy.contains('進行中').click();
      
      // 選擇負責律師
      cy.get('[data-testid="lawyer-select"]').click();
      cy.get('.ant-select-dropdown .ant-select-item').first().click();
      
      // 如果需要客戶，先創建一個
      cy.get('[data-testid="client-select"]').click();
      cy.contains('+ 新增客戶').click();
      
      // 在客戶選擇模態框中創建客戶
      cy.get('.ant-modal .ant-modal:last')
        .find('input[placeholder="請輸入客戶姓名"]')
        .type(testData.client.name);
      
      cy.get('.ant-modal .ant-modal:last')
        .find('input[placeholder="請輸入聯繫電話"]')
        .type(testData.client.phone);
      
      cy.get('.ant-modal .ant-modal:last')
        .find('[data-testid="client-type-select"]')
        .click();
      cy.contains('個人').click();
      
      cy.get('.ant-modal .ant-modal:last')
        .find('button').contains('確定').click();
      
      cy.wait('@createClient');
      
      // 回到案件創建，客戶應該已經選中
      cy.get('[data-testid="client-select"] .ant-select-selection-item')
        .should('contain', testData.client.name);
      
      // 提交案件創建
      cy.get('.ant-modal')
        .find('button').contains('提交').click();
      
      cy.wait('@createCase').then((interception) => {
        expect(interception.response.statusCode).to.be.oneOf([200, 201]);
        expect(interception.response.body).to.have.property('success', true);
        
        cy.log('✅ 案件創建成功：', interception.response.body);
      });
      
      // 驗證成功消息和列表更新
      cy.contains('案件創建成功').should('be.visible');
      cy.get('table').should('contain', testData.case.title);
    });

    it('4. 案件詳情查看和編輯', () => {
      cy.visit('/cases');
      cy.wait('@getCases');
      
      // 查看第一個案件詳情
      cy.get('table tbody tr').first().within(() => {
        cy.contains('查看').click();
      });
      
      // 驗證詳情模態框
      cy.get('.ant-modal').should('be.visible');
      cy.get('.ant-modal-title').should('contain', '案件詳情');
      
      // 驗證詳情內容
      cy.get('[data-testid="case-title"]').should('exist');
      cy.get('[data-testid="case-status"]').should('exist');
      cy.get('[data-testid="case-type"]').should('exist');
      cy.get('[data-testid="case-lawyer"]').should('exist');
      
      // 測試編輯功能
      cy.contains('編輯').click();
      
      // 修改案件狀態
      cy.get('[data-testid="case-status-select"]').click();
      cy.contains('已完成').click();
      
      // 保存修改
      cy.get('button').contains('保存').click();
      
      cy.wait('@updateCase').then((interception) => {
        expect(interception.response.statusCode).to.equal(200);
        expect(interception.response.body).to.have.property('success', true);
      });
      
      cy.contains('案件更新成功').should('be.visible');
      cy.get('.ant-modal .ant-modal-close').click();
    });
  });

  describe('案件管理高級功能測試', () => {
    it('1. 批量操作功能', () => {
      cy.visit('/cases');
      cy.wait('@getCases');
      
      // 選擇多個案件
      cy.get('table tbody tr').slice(0, 2).each(($row) => {
        cy.wrap($row).find('input[type="checkbox"]').check();
      });
      
      // 驗證批量操作按鈕出現
      cy.get('[data-testid="bulk-actions"]').should('be.visible');
      
      // 測試批量狀態更新
      cy.get('[data-testid="bulk-status-update"]').click();
      cy.get('[data-testid="bulk-status-select"]').click();
      cy.contains('暫停').click();
      cy.get('button').contains('確認更新').click();
      
      // 驗證批量操作請求
      cy.get('@updateCase.all').should('have.length.greaterThan', 1);
      cy.contains('批量更新成功').should('be.visible');
    });

    it('2. 案件關聯功能測試', () => {
      cy.visit('/cases');
      cy.wait('@getCases');
      
      // 打開第一個案件詳情
      cy.get('table tbody tr').first().within(() => {
        cy.contains('查看').click();
      });
      
      // 測試關聯文檔功能
      cy.contains('相關文檔').click();
      cy.get('[data-testid="related-documents"]').should('exist');
      
      // 測試關聯財務記錄功能
      cy.contains('財務記錄').click();
      cy.get('[data-testid="case-financials"]').should('exist');
      
      // 測試案件時間線
      cy.contains('時間線').click();
      cy.get('[data-testid="case-timeline"]').should('exist');
      
      // 驗證時間線事件
      cy.get('[data-testid="timeline-item"]').should('have.length.greaterThan', 0);
      
      cy.get('.ant-modal .ant-modal-close').click();
    });

    it('3. 案件統計和報表功能', () => {
      cy.visit('/cases');
      
      // 測試統計面板
      cy.get('[data-testid="case-stats"]').should('exist');
      cy.get('[data-testid="total-cases"]').should('contain', '件');
      cy.get('[data-testid="active-cases"]').should('exist');
      cy.get('[data-testid="completed-cases"]').should('exist');
      
      // 測試案件狀態分佈圖表
      cy.get('[data-testid="status-chart"]').should('exist');
      
      // 測試案件類型分佈
      cy.get('[data-testid="type-chart"]').should('exist');
      
      // 測試導出功能
      cy.get('[data-testid="export-cases"]').click();
      cy.contains('Excel').click();
      
      // 驗證下載請求
      cy.intercept('GET', '/api/cases/export*').as('exportCases');
      cy.get('button').contains('確認導出').click();
      
      cy.wait('@exportCases').then((interception) => {
        expect(interception.response.statusCode).to.equal(200);
        expect(interception.response.headers).to.have.property('content-type');
        expect(interception.response.headers['content-type']).to.include('spreadsheet');
      });
    });
  });

  describe('案件管理異常情況測試', () => {
    it('1. 網路錯誤處理測試', () => {
      // 模擬網路錯誤
      cy.intercept('GET', '/api/cases*', { forceNetworkError: true }).as('networkError');
      
      cy.visit('/cases');
      cy.wait('@networkError');
      
      // 驗證錯誤處理
      cy.contains('網路連接錯誤').should('be.visible');
      cy.get('[data-testid="retry-button"]').should('be.visible');
      
      // 測試重試功能
      cy.intercept('GET', '/api/cases*', { fixture: 'cases.json' }).as('retrySuccess');
      cy.get('[data-testid="retry-button"]').click();
      
      cy.wait('@retrySuccess');
      cy.contains('網路連接錯誤').should('not.exist');
    });

    it('2. 權限驗證測試', () => {
      // 模擬權限不足的響應
      cy.intercept('POST', '/api/cases', {
        statusCode: 403,
        body: {
          success: false,
          error: {
            code: 'PERMISSION_DENIED',
            message: '權限不足，無法創建案件'
          }
        }
      }).as('permissionDenied');
      
      cy.visit('/cases');
      cy.contains('新增案件').click();
      
      // 填寫並提交案件
      cy.get('input[placeholder="請輸入案件標題"]').type('權限測試案件');
      cy.get('button').contains('提交').click();
      
      cy.wait('@permissionDenied');
      
      // 驗證權限錯誤消息
      cy.contains('權限不足').should('be.visible');
      cy.get('.ant-modal').should('be.visible'); // 模態框應該保持打開
    });

    it('3. 數據衝突處理測試', () => {
      // 模擬案件編號衝突
      cy.intercept('POST', '/api/cases', {
        statusCode: 409,
        body: {
          success: false,
          error: {
            code: 'CONFLICT',
            message: '案件編號已存在'
          }
        }
      }).as('caseConflict');
      
      cy.visit('/cases');
      cy.contains('新增案件').click();
      
      cy.get('input[placeholder="請輸入案件標題"]').type('衝突測試案件');
      cy.get('input[placeholder="請輸入案件編號"]').type('DUPLICATE-001');
      cy.get('button').contains('提交').click();
      
      cy.wait('@caseConflict');
      
      // 驗證衝突錯誤處理
      cy.contains('案件編號已存在').should('be.visible');
      cy.get('input[placeholder="請輸入案件編號"]').should('have.class', 'ant-input-status-error');
    });

    it('4. 大數據量性能測試', () => {
      // 模擬大量案件數據
      const largeCaseData = {
        success: true,
        data: {
          items: Array.from({ length: 100 }, (_, i) => ({
            id: `case-${i}`,
            title: `大數據測試案件 ${i + 1}`,
            status: '進行中',
            type: '民事',
            createTime: new Date().toISOString()
          })),
          total: 10000,
          page: 1,
          limit: 100
        }
      };
      
      const startTime = performance.now();
      
      cy.intercept('GET', '/api/cases*', {
        body: largeCaseData,
        delay: 100 // 模擬網路延遲
      }).as('largeCaseData');
      
      cy.visit('/cases?limit=100');
      cy.wait('@largeCaseData');
      
      const endTime = performance.now();
      const renderTime = endTime - startTime;
      
      // 驗證大數據渲染性能
      expect(renderTime).to.be.lessThan(5000); // 5秒內完成渲染
      
      // 驗證表格行數
      cy.get('table tbody tr').should('have.length', 100);
      
      // 測試虛擬滾動（如果實現）
      cy.get('table').scrollTo('bottom');
      cy.get('table tbody tr').should('be.visible');
      
      cy.log(`✅ 大數據渲染時間：${renderTime}ms`);
    });
  });

  afterEach(() => {
    // 清理測試數據
    cy.window().then((win) => {
      // 使用JavaScript清理測試數據，避免影響其他測試
      if (testData && testData.case && testData.case.title) {
        cy.log('🧹 清理測試數據...');
        
        // 可以通過API調用清理數據
        cy.request({
          method: 'DELETE',
          url: '/api/test-cleanup',
          body: {
            caseTitle: testData.case.title,
            clientName: testData.client.name
          },
          failOnStatusCode: false
        });
      }
    });
  });
});
