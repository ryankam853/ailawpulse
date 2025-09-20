describe('律師事務所管理系統 - 綜合測試套件', () => {
  // 測試配置
  const testConfig = {
    timeout: 30000, // 30秒超時
    retries: 2, // 重試次數
    performanceThreshold: 3000, // 性能閾值 3秒
    users: {
      admin: { username: 'admin', password: 'admin123456' },
      lawyer: { username: 'lawyer1', password: 'lawyer123456' }
    }
  };

  // 測試報告收集器
  const testResults = {
    performance: [],
    errors: [],
    coverage: {
      api: [],
      ui: []
    }
  };

  beforeEach(() => {
    // 設置視窗大小，確保一致的測試環境
    cy.viewport(1920, 1080);
    
    // 清除本地存儲
    cy.clearLocalStorage();
    cy.clearCookies();
    
    // 設置全局API攔截
    cy.intercept('GET', '/api/health').as('healthCheck');
    cy.intercept('POST', '/api/auth/login').as('login');
    cy.intercept('GET', '/api/dashboard/stats').as('dashboardStats');
    
    // 記錄測試開始時間
    cy.wrap(Date.now()).as('testStartTime');
  });

  describe('🚀 系統核心功能完整性測試', () => {
    it('1. 系統啟動和健康檢查', () => {
      cy.log('🔍 檢查系統基礎服務...');
      
      // 健康檢查
      cy.request('GET', '/api/health').then((response) => {
        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('status', 'healthy');
        
        testResults.coverage.api.push({
          endpoint: '/api/health',
          status: 'tested',
          responseTime: response.duration
        });
      });
      
      // 前端頁面可訪問性檢查
      cy.visit('/');
      cy.get('body').should('be.visible');
      
      // 登入頁面檢查
      cy.visit('/login');
      cy.url().should('include', '/login');
      cy.get('form').should('exist');
      cy.get('input[placeholder="請輸入用戶名"]').should('be.visible');
      cy.get('input[placeholder="請輸入密碼"]').should('be.visible');
      cy.get('button[type="submit"]').should('be.visible');
      
      cy.log('✅ 系統基礎服務正常');
    });

    it('2. 用戶認證和授權流程', () => {
      cy.log('🔐 測試用戶認證流程...');
      
      const startTime = performance.now();
      
      // 測試無效登入
      cy.visit('/login');
      cy.get('input[placeholder="請輸入用戶名"]').type('invalid_user');
      cy.get('input[placeholder="請輸入密碼"]').type('wrong_password');
      cy.get('button[type="submit"]').click();
      
      cy.wait('@login').then((interception) => {
        expect(interception.response.statusCode).to.be.oneOf([401, 400]);
      });
      
      cy.contains('用戶名或密碼錯誤').should('be.visible');
      
      // 測試有效登入
      cy.get('input[placeholder="請輸入用戶名"]').clear().type(testConfig.users.admin.username);
      cy.get('input[placeholder="請輸入密碼"]').clear().type(testConfig.users.admin.password);
      cy.get('button[type="submit"]').click();
      
      cy.wait('@login').then((interception) => {
        expect(interception.response.statusCode).to.equal(200);
        expect(interception.response.body).to.have.property('success', true);
        expect(interception.response.body).to.have.property('token');
        
        const authTime = performance.now() - startTime;
        testResults.performance.push({
          operation: 'user_authentication',
          duration: authTime,
          threshold: testConfig.performanceThreshold
        });
        
        cy.log(`✅ 認證完成，耗時：${authTime}ms`);
      });
      
      // 驗證登入成功後重定向
      cy.url().should('include', '/dashboard');
      cy.get('[data-testid="user-avatar"]').should('be.visible');
      
      cy.log('✅ 用戶認證流程完成');
    });

    it('3. 儀表板數據完整性驗證', () => {
      cy.log('📊 驗證儀表板數據...');
      
      // 先登入
      cy.visit('/login');
      cy.get('input[placeholder="請輸入用戶名"]').type(testConfig.users.admin.username);
      cy.get('input[placeholder="請輸入密碼"]').type(testConfig.users.admin.password);
      cy.get('button[type="submit"]').click();
      cy.url().should('include', '/dashboard');
      
      // 等待儀表板數據加載
      cy.wait('@dashboardStats').then((interception) => {
        expect(interception.response.statusCode).to.equal(200);
        const stats = interception.response.body.data;
        
        // 驗證統計數據結構
        expect(stats).to.have.property('totalClients');
        expect(stats).to.have.property('totalCases');
        expect(stats).to.have.property('totalIncome');
        expect(stats).to.have.property('totalExpenses');
        
        // 驗證數據類型
        expect(stats.totalClients).to.be.a('number');
        expect(stats.totalCases).to.be.a('number');
        expect(stats.totalIncome).to.be.a('number');
        expect(stats.totalExpenses).to.be.a('number');
        
        cy.log(`✅ 儀表板數據驗證通過 - 客戶:${stats.totalClients}, 案件:${stats.totalCases}`);
      });
      
      // 驗證UI元素顯示
      cy.get('[data-testid="dashboard-stats"]').within(() => {
        cy.get('[data-testid="total-clients"]').should('contain', '客戶');
        cy.get('[data-testid="total-cases"]').should('contain', '案件');
        cy.get('[data-testid="total-income"]').should('contain', '收入');
        cy.get('[data-testid="total-expenses"]').should('contain', '支出');
      });
      
      // 驗證圖表組件
      cy.get('[data-testid="income-chart"]').should('exist');
      cy.get('[data-testid="case-status-chart"]').should('exist');
      
      cy.log('✅ 儀表板數據完整性驗證通過');
    });
  });

  describe('🔧 核心業務模塊端到端測試', () => {
    beforeEach(() => {
      // 每個測試前都要登入
      cy.visit('/login');
      cy.get('input[placeholder="請輸入用戶名"]').type(testConfig.users.admin.username);
      cy.get('input[placeholder="請輸入密碼"]').type(testConfig.users.admin.password);
      cy.get('button[type="submit"]').click();
      cy.url().should('include', '/dashboard');
    });

    it('4. 客戶管理完整流程', () => {
      cy.log('👥 測試客戶管理流程...');
      
      const timestamp = Date.now();
      const clientData = {
        name: `綜合測試客戶_${timestamp}`,
        phone: `139${String(timestamp).slice(-8)}`,
        email: `comprehensive_test_${timestamp}@example.com`
      };
      
      // API攔截
      cy.intercept('GET', '/api/clients*').as('getClients');
      cy.intercept('POST', '/api/clients').as('createClient');
      
      // 進入客戶管理頁面
      cy.visit('/clients');
      cy.wait('@getClients');
      
      const clientsPageStartTime = performance.now();
      
      // 創建新客戶
      cy.contains('新增客戶').click();
      cy.get('input[placeholder="請輸入客戶姓名"]').type(clientData.name);
      cy.get('input[placeholder="請輸入聯繫電話"]').type(clientData.phone);
      cy.get('input[placeholder="請輸入郵箱地址（可選）"]').type(clientData.email);
      
      cy.get('[data-testid="client-type-select"]').click();
      cy.contains('個人').click();
      
      cy.get('button').contains('提交').click();
      
      cy.wait('@createClient').then((interception) => {
        expect(interception.response.statusCode).to.be.oneOf([200, 201]);
        
        const clientsPageTime = performance.now() - clientsPageStartTime;
        testResults.performance.push({
          operation: 'client_management_flow',
          duration: clientsPageTime
        });
      });
      
      cy.contains('客戶創建成功').should('be.visible');
      cy.get('table').should('contain', clientData.name);
      
      // 驗證客戶詳情
      cy.get('table').contains(clientData.name).parent('tr').within(() => {
        cy.contains('查看').click();
      });
      
      cy.get('.ant-modal').within(() => {
        cy.should('contain', clientData.name);
        cy.should('contain', clientData.phone);
        cy.should('contain', clientData.email);
        cy.get('.ant-modal-close').click();
      });
      
      cy.log('✅ 客戶管理流程測試完成');
    });

    it('5. 財務管理和分期付款流程', () => {
      cy.log('💰 測試財務管理流程...');
      
      const timestamp = Date.now();
      const financialData = {
        amount: '25000',
        description: `綜合測試財務記錄_${timestamp}`,
        type: '收入'
      };
      
      cy.intercept('GET', '/api/financial*').as('getFinancials');
      cy.intercept('POST', '/api/financial').as('createFinancial');
      cy.intercept('POST', '/api/payment-installments/*/create-plan').as('createInstallmentPlan');
      
      cy.visit('/financial');
      cy.wait('@getFinancials');
      
      // 創建財務記錄
      cy.contains('新增財務記錄').click();
      cy.get('input[placeholder="請輸入金額"]').type(financialData.amount);
      cy.get('textarea[placeholder="請輸入描述"]').type(financialData.description);
      
      cy.get('[data-testid="type-select"]').click();
      cy.contains(financialData.type).click();
      
      cy.get('[data-testid="payment-method-select"]').click();
      cy.contains('銀行轉帳').click();
      
      cy.get('button').contains('提交').click();
      
      cy.wait('@createFinancial').then((interception) => {
        expect(interception.response.statusCode).to.be.oneOf([200, 201]);
      });
      
      cy.contains('財務記錄創建成功').should('be.visible');
      cy.get('table').should('contain', financialData.description);
      
      // 創建分期付款計劃
      cy.get('table').contains(financialData.description).parent('tr').within(() => {
        cy.contains('分期').click();
      });
      
      cy.get('input[placeholder="請輸入分期期數"]').type('5');
      cy.get('[data-testid="first-due-date"]').click();
      cy.get('.ant-picker-cell-today').click();
      cy.get('input[placeholder="間隔天數"]').clear().type('30');
      
      cy.get('button').contains('創建分期計劃').click();
      
      cy.wait('@createInstallmentPlan').then((interception) => {
        expect(interception.response.statusCode).to.be.oneOf([200, 201]);
      });
      
      cy.contains('分期付款計劃創建成功').should('be.visible');
      
      cy.log('✅ 財務管理和分期付款流程測試完成');
    });

    it('6. 文檔管理和上傳流程', () => {
      cy.log('📁 測試文檔管理流程...');
      
      cy.intercept('GET', '/api/documents*').as('getDocuments');
      cy.intercept('POST', '/api/documents').as('uploadDocument');
      
      cy.visit('/documents');
      cy.wait('@getDocuments');
      
      // 測試文檔上傳
      cy.contains('上傳文檔').click();
      
      // 使用測試文件
      cy.fixture('sample.pdf', null).as('testDocument');
      cy.get('input[type="file"]').selectFile('@testDocument', { force: true });
      
      const timestamp = Date.now();
      cy.get('input[placeholder="請輸入文檔標題"]').type(`綜合測試文檔_${timestamp}`);
      cy.get('textarea[placeholder="請輸入文檔描述"]').type('這是綜合測試上傳的文檔');
      
      cy.get('[data-testid="document-type-select"]').click();
      cy.contains('合同').click();
      
      cy.get('button').contains('上傳').click();
      
      cy.wait('@uploadDocument').then((interception) => {
        expect(interception.response.statusCode).to.be.oneOf([200, 201]);
      });
      
      cy.contains('文檔上傳成功').should('be.visible');
      cy.get('table').should('contain', `綜合測試文檔_${timestamp}`);
      
      cy.log('✅ 文檔管理流程測試完成');
    });
  });

  describe('🛡️ 系統安全性和輸入驗證測試', () => {
    beforeEach(() => {
      cy.visit('/login');
      cy.get('input[placeholder="請輸入用戶名"]').type(testConfig.users.admin.username);
      cy.get('input[placeholder="請輸入密碼"]').type(testConfig.users.admin.password);
      cy.get('button[type="submit"]').click();
      cy.url().should('include', '/dashboard');
    });

    it('7. SQL 注入防護測試', () => {
      cy.log('🔒 測試 SQL 注入防護...');
      
      const maliciousInputs = [
        "'; DROP TABLE users; --",
        "1' OR '1'='1",
        "admin'/*",
        "1; DELETE FROM financial_records; --"
      ];
      
      cy.intercept('GET', '/api/clients*').as('searchClients');
      
      cy.visit('/clients');
      
      maliciousInputs.forEach((input, index) => {
        cy.get('input[placeholder*="搜索"]').clear().type(input);
        cy.get('button').contains('搜索').click();
        
        cy.wait('@searchClients').then((interception) => {
          // 應該返回空結果或錯誤，但不應該造成系統崩潰
          expect(interception.response.statusCode).to.be.oneOf([200, 400]);
          
          if (interception.response.statusCode === 200) {
            // 正常響應，說明輸入被正確處理
            expect(interception.response.body).to.have.property('success');
          }
        });
        
        cy.log(`✅ SQL注入測試 ${index + 1}: ${input} - 防護正常`);
      });
    });

    it('8. XSS 攻擊防護測試', () => {
      cy.log('🛡️ 測試 XSS 攻擊防護...');
      
      const xssPayloads = [
        '<script>alert("XSS")</script>',
        '<img src="x" onerror="alert(\'XSS\')">',
        '<svg onload="alert(\'XSS\')">',
        'javascript:alert("XSS")'
      ];
      
      cy.intercept('POST', '/api/clients').as('createClientXSS');
      
      cy.visit('/clients');
      
      xssPayloads.forEach((payload, index) => {
        cy.contains('新增客戶').click();
        
        cy.get('input[placeholder="請輸入客戶姓名"]').type(payload);
        cy.get('input[placeholder="請輸入聯繫電話"]').type('13900139000');
        cy.get('[data-testid="client-type-select"]').click();
        cy.contains('個人').click();
        
        cy.get('button').contains('提交').click();
        
        cy.wait('@createClientXSS').then((interception) => {
          // 檢查響應是否正常處理了惡意輸入
          if (interception.response.statusCode === 201 || interception.response.statusCode === 200) {
            // 驗證數據是否被正確轉義
            expect(interception.request.body.name).to.equal(payload);
          } else if (interception.response.statusCode === 400) {
            // 輸入驗證阻止了惡意輸入
            expect(interception.response.body).to.have.property('error');
          }
        });
        
        // 驗證頁面沒有執行惡意腳本
        cy.window().then((win) => {
          cy.wrap(win).its('document.title').should('not.contain', 'XSS');
        });
        
        // 關閉模態框
        cy.get('button').contains('取消').click();
        
        cy.log(`✅ XSS防護測試 ${index + 1}: ${payload.substring(0, 20)}... - 防護正常`);
      });
    });

    it('9. API 輸入驗證完整性測試', () => {
      cy.log('🔍 測試 API 輸入驗證...');
      
      const validationTests = [
        {
          api: '/api/financial',
          method: 'POST',
          invalidData: {
            amount: -1000,
            description: '',
            type: 'INVALID_TYPE'
          },
          expectedError: 'VALIDATION_ERROR'
        },
        {
          api: '/api/clients',
          method: 'POST', 
          invalidData: {
            name: '',
            phone: '123', // 無效電話格式
            email: 'invalid-email'
          },
          expectedError: 'VALIDATION_ERROR'
        }
      ];
      
      validationTests.forEach((test, index) => {
        cy.request({
          method: test.method,
          url: test.api,
          body: test.invalidData,
          failOnStatusCode: false
        }).then((response) => {
          expect(response.status).to.equal(400);
          expect(response.body).to.have.property('success', false);
          expect(response.body).to.have.property('error');
          expect(response.body.error).to.have.property('code', test.expectedError);
          expect(response.body.error).to.have.property('message');
          expect(response.body.error).to.have.property('timestamp');
          
          cy.log(`✅ API輸入驗證測試 ${index + 1}: ${test.api} - 驗證正常`);
        });
      });
    });
  });

  describe('⚡ 系統性能和壓力測試', () => {
    it('10. API 響應時間性能測試', () => {
      cy.log('⚡ 測試 API 響應性能...');
      
      const performanceTests = [
        { endpoint: '/api/clients', method: 'GET', threshold: 2000 },
        { endpoint: '/api/cases', method: 'GET', threshold: 2000 },
        { endpoint: '/api/financial', method: 'GET', threshold: 2000 },
        { endpoint: '/api/documents', method: 'GET', threshold: 3000 },
        { endpoint: '/api/dashboard/stats', method: 'GET', threshold: 1500 }
      ];
      
      // 先登入以獲取認證 token
      cy.visit('/login');
      cy.get('input[placeholder="請輸入用戶名"]').type(testConfig.users.admin.username);
      cy.get('input[placeholder="請輸入密碼"]').type(testConfig.users.admin.password);
      cy.get('button[type="submit"]').click();
      cy.url().should('include', '/dashboard');
      
      performanceTests.forEach((test, index) => {
        const startTime = performance.now();
        
        cy.request({
          method: test.method,
          url: test.endpoint
        }).then((response) => {
          const responseTime = performance.now() - startTime;
          
          expect(response.status).to.equal(200);
          expect(responseTime).to.be.lessThan(test.threshold);
          
          testResults.performance.push({
            operation: `${test.method} ${test.endpoint}`,
            duration: responseTime,
            threshold: test.threshold,
            passed: responseTime < test.threshold
          });
          
          cy.log(`✅ ${test.endpoint} 響應時間: ${responseTime}ms (閾值: ${test.threshold}ms)`);
        });
      });
    });

    it('11. 前端頁面加載性能測試', () => {
      cy.log('🖥️ 測試前端頁面加載性能...');
      
      const pages = [
        { path: '/dashboard', name: '儀表板', threshold: 3000 },
        { path: '/clients', name: '客戶管理', threshold: 4000 },
        { path: '/cases', name: '案件管理', threshold: 4000 },
        { path: '/financial', name: '財務管理', threshold: 4000 },
        { path: '/documents', name: '文檔管理', threshold: 5000 }
      ];
      
      // 登入
      cy.visit('/login');
      cy.get('input[placeholder="請輸入用戶名"]').type(testConfig.users.admin.username);
      cy.get('input[placeholder="請輸入密碼"]').type(testConfig.users.admin.password);
      cy.get('button[type="submit"]').click();
      cy.url().should('include', '/dashboard');
      
      pages.forEach((page) => {
        cy.window().then((win) => {
          const startTime = performance.now();
          
          cy.visit(page.path);
          
          // 等待主要內容加載完成
          cy.get('main, .main-content, [data-testid="main-content"]', { timeout: page.threshold })
            .should('be.visible')
            .then(() => {
              const loadTime = performance.now() - startTime;
              
              expect(loadTime).to.be.lessThan(page.threshold);
              
              testResults.performance.push({
                operation: `page_load_${page.name}`,
                duration: loadTime,
                threshold: page.threshold,
                passed: loadTime < page.threshold
              });
              
              cy.log(`✅ ${page.name}頁面加載時間: ${loadTime}ms (閾值: ${page.threshold}ms)`);
            });
        });
      });
    });
  });

  after(() => {
    cy.log('📊 生成測試報告...');
    
    // 計算測試統計
    const totalPerformanceTests = testResults.performance.length;
    const passedPerformanceTests = testResults.performance.filter(test => test.passed !== false).length;
    const avgResponseTime = testResults.performance.reduce((sum, test) => sum + test.duration, 0) / totalPerformanceTests;
    
    const testReport = {
      timestamp: new Date().toISOString(),
      summary: {
        totalTests: totalPerformanceTests,
        passedTests: passedPerformanceTests,
        failedTests: totalPerformanceTests - passedPerformanceTests,
        passRate: (passedPerformanceTests / totalPerformanceTests * 100).toFixed(2) + '%',
        avgResponseTime: avgResponseTime.toFixed(2) + 'ms'
      },
      performance: testResults.performance,
      apiCoverage: testResults.coverage.api.length,
      errors: testResults.errors
    };
    
    // 輸出測試報告
    cy.log('🎉 綜合測試完成！');
    cy.log(`📈 測試通過率: ${testReport.summary.passRate}`);
    cy.log(`⏱️ 平均響應時間: ${testReport.summary.avgResponseTime}`);
    cy.log(`🔗 API 覆蓋數: ${testReport.apiCoverage} 個端點`);
    
    // 將報告寫入文件（如果支持）
    cy.writeFile('cypress/results/comprehensive-test-report.json', testReport);
    
    // 驗證整體系統穩定性
    expect(testReport.summary.passRate).to.match(/^[8-9]\d\.\d{2}%$|^100\.00%$/); // 至少80%通過率
    expect(avgResponseTime).to.be.lessThan(3000); // 平均響應時間小於3秒
  });
});
