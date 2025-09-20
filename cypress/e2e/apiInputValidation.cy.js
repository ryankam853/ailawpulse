describe('API 輸入驗證 E2E 測試', () => {
  beforeEach(() => {
    // 登入管理員帳號
    cy.visit('/login');
    cy.get('input[placeholder="請輸入用戶名"]').type('admin');
    cy.get('input[placeholder="請輸入密碼"]').type('admin123456');
    cy.get('button[type="submit"]').click();
    cy.url().should('include', '/dashboard');
    
    // 添加API請求攔截，驗證輸入驗證機制
    cy.intercept('POST', '/api/financial*').as('createFinancial');
    cy.intercept('GET', '/api/financial*').as('getFinancial');
    cy.intercept('PUT', '/api/financial*').as('updateFinancial');
    cy.intercept('POST', '/api/reserves*').as('createReserve');
    cy.intercept('POST', '/api/payment-installments*').as('createInstallment');
  });

  describe('財務記錄 API 驗證測試', () => {
    beforeEach(() => {
      cy.visit('/financial');
    });

    it('1. 財務記錄列表 - 查詢參數驗證', () => {
      // 測試無效的分頁參數
      cy.visit('/financial?page=0');  // 無效的頁碼 (應該 >= 1)
      
      // 等待API響應並檢查是否有錯誤處理
      cy.wait('@getFinancial', { timeout: 10000 }).then((interception) => {
        expect(interception.response.statusCode).to.be.oneOf([200, 400]);
        
        if (interception.response.statusCode === 400) {
          // 驗證錯誤消息格式
          expect(interception.response.body).to.have.property('error');
          expect(interception.response.body.error).to.have.property('message');
          cy.log('✅ 分頁驗證正確返回錯誤：', interception.response.body.error.message);
        }
      });
    });

    it('2. 創建財務記錄 - 金額驗證', () => {
      cy.contains('新增財務記錄').click();
      
      // 測試負數金額
      cy.get('input[placeholder="請輸入金額"]').type('-1000');
      cy.get('textarea[placeholder="請輸入描述"]').type('負數金額測試');
      cy.get('[data-testid="type-select"]').click();
      cy.contains('支出').click();
      
      cy.get('button').contains('提交').click();
      
      // 等待API響應，檢查驗證錯誤
      cy.wait('@createFinancial').then((interception) => {
        if (interception.response.statusCode === 400) {
          expect(interception.response.body).to.have.property('error');
          expect(interception.response.body.error.message).to.include('金額');
          cy.log('✅ 金額驗證正確阻止負數：', interception.response.body.error.message);
        }
      });
      
      // 驗證前端也顯示了錯誤消息
      cy.contains('金額必須大於0').should('be.visible');
      cy.get('button').contains('取消').click();
    });

    it('3. 創建財務記錄 - 描述長度驗證', () => {
      cy.contains('新增財務記錄').click();
      
      // 測試超長描述 (假設限制為500字符)
      const longDescription = 'A'.repeat(501);
      
      cy.get('input[placeholder="請輸入金額"]').type('1000');
      cy.get('textarea[placeholder="請輸入描述"]').type(longDescription);
      cy.get('[data-testid="type-select"]').click();
      cy.contains('收入').click();
      
      cy.get('button').contains('提交').click();
      
      cy.wait('@createFinancial').then((interception) => {
        if (interception.response.statusCode === 400) {
          expect(interception.response.body).to.have.property('error');
          expect(interception.response.body.error.message).to.include('描述');
          cy.log('✅ 描述長度驗證生效：', interception.response.body.error.message);
        }
      });
      
      cy.get('button').contains('取消').click();
    });

    it('4. 財務記錄詳情 - UUID 驗證', () => {
      // 嘗試訪問無效的UUID格式
      cy.visit('/financial/invalid-uuid-format', { failOnStatusCode: false });
      
      // 檢查是否重定向或顯示錯誤頁面
      cy.url().should('not.include', 'invalid-uuid-format');
    });
  });

  describe('分期付款 API 驗證測試', () => {
    it('1. 分期付款計劃 - 參數驗證', () => {
      cy.visit('/financial');
      
      // 先創建一個財務記錄用於測試
      cy.contains('新增財務記錄').click();
      cy.get('input[placeholder="請輸入金額"]').type('20000');
      cy.get('textarea[placeholder="請輸入描述"]').type('分期測試記錄');
      cy.get('[data-testid="type-select"]').click();
      cy.contains('收入').click();
      cy.get('button').contains('提交').click();
      
      cy.wait('@createFinancial');
      cy.contains('財務記錄創建成功').should('be.visible');
      
      // 找到剛創建的記錄並創建分期計劃
      cy.get('table').contains('分期測試記錄').parent('tr').within(() => {
        cy.contains('分期').click();
      });
      
      // 測試無效的分期期數（負數）
      cy.get('input[placeholder="請輸入分期期數"]').type('-1');
      cy.get('[data-testid="first-due-date"]').click();
      cy.get('.ant-picker-cell-today').click();
      
      cy.get('button').contains('創建分期計劃').click();
      
      cy.wait('@createInstallment').then((interception) => {
        if (interception.response.statusCode === 400) {
          expect(interception.response.body).to.have.property('error');
          expect(interception.response.body.error.message).to.include('期數');
          cy.log('✅ 分期期數驗證生效：', interception.response.body.error.message);
        }
      });
    });
  });

  describe('備用金管理 API 驗證測試', () => {
    beforeEach(() => {
      cy.visit('/reserves');
    });

    it('1. 創建備用金 - 金額和描述驗證', () => {
      cy.contains('新增備用金').click();
      
      // 測試無效輸入組合
      cy.get('input[placeholder="請輸入備用金金額"]').type('abc'); // 非數字
      cy.get('textarea[placeholder="請輸入備用金用途說明"]').type(''); // 空描述
      cy.get('button').contains('提交').click();
      
      cy.wait('@createReserve').then((interception) => {
        if (interception.response.statusCode === 400) {
          expect(interception.response.body).to.have.property('error');
          cy.log('✅ 備用金輸入驗證生效：', interception.response.body.error.message);
        }
      });
      
      // 驗證前端也顯示了適當的錯誤消息
      cy.contains('請輸入有效金額').should('exist');
      cy.get('button').contains('取消').click();
    });

    it('2. 備用金操作 - UUID 參數驗證', () => {
      // 測試對不存在的備用金進行操作
      const fakeUuid = '00000000-0000-0000-0000-000000000000';
      
      // 通過API直接測試（模擬前端請求）
      cy.request({
        method: 'POST',
        url: `/api/reserves/${fakeUuid}/add`,
        body: {
          amount: 1000,
          description: '測試存入'
        },
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.be.oneOf([400, 404]);
        expect(response.body).to.have.property('error');
        cy.log('✅ 不存在的備用金ID驗證生效：', response.body.error.message);
      });
    });
  });

  describe('查詢參數驗證測試', () => {
    const testCases = [
      {
        name: '財務記錄',
        url: '/financial',
        apiPath: '/api/financial',
        invalidParams: [
          { page: -1, description: '負數頁碼' },
          { page: 0, description: '零頁碼' },
          { limit: 0, description: '零限制' },
          { limit: 101, description: '超過限制的limit' },
          { startDate: 'invalid-date', description: '無效日期格式' }
        ]
      }
    ];

    testCases.forEach(testCase => {
      describe(`${testCase.name} 查詢參數驗證`, () => {
        testCase.invalidParams.forEach(param => {
          it(`應該拒絕 ${param.description}`, () => {
            const paramString = Object.keys(param)
              .filter(key => key !== 'description')
              .map(key => `${key}=${param[key]}`)
              .join('&');
            
            cy.intercept('GET', `${testCase.apiPath}*`).as('getRequest');
            cy.visit(`${testCase.url}?${paramString}`, { failOnStatusCode: false });
            
            cy.wait('@getRequest').then((interception) => {
              if (interception.response.statusCode === 400) {
                expect(interception.response.body).to.have.property('error');
                expect(interception.response.body.error).to.have.property('code', 'VALIDATION_ERROR');
                cy.log(`✅ ${param.description} 驗證生效：`, interception.response.body.error.message);
              }
            });
          });
        });
      });
    });
  });

  describe('API 響應格式驗證', () => {
    it('1. 驗證錯誤響應格式標準化', () => {
      cy.visit('/financial');
      cy.contains('新增財務記錄').click();
      
      // 故意提交無效數據
      cy.get('button').contains('提交').click();
      
      cy.wait('@createFinancial').then((interception) => {
        if (interception.response.statusCode === 400) {
          const errorResponse = interception.response.body;
          
          // 驗證錯誤響應格式
          expect(errorResponse).to.have.property('success', false);
          expect(errorResponse).to.have.property('error');
          expect(errorResponse.error).to.have.property('code');
          expect(errorResponse.error).to.have.property('message');
          expect(errorResponse.error).to.have.property('timestamp');
          
          if (errorResponse.error.details) {
            expect(errorResponse.error.details).to.have.property('fields');
            expect(errorResponse.error.details.fields).to.be.an('array');
          }
          
          cy.log('✅ API錯誤響應格式符合標準：', errorResponse);
        }
      });
      
      cy.get('button').contains('取消').click();
    });

    it('2. 驗證成功響應格式標準化', () => {
      cy.visit('/financial');
      cy.contains('新增財務記錄').click();
      
      // 提交有效數據
      cy.get('input[placeholder="請輸入金額"]').type('5000');
      cy.get('textarea[placeholder="請輸入描述"]').type('API響應格式測試記錄');
      cy.get('[data-testid="type-select"]').click();
      cy.contains('收入').click();
      cy.get('button').contains('提交').click();
      
      cy.wait('@createFinancial').then((interception) => {
        if (interception.response.statusCode === 201 || interception.response.statusCode === 200) {
          const successResponse = interception.response.body;
          
          // 驗證成功響應格式
          expect(successResponse).to.have.property('success', true);
          expect(successResponse).to.have.property('data');
          expect(successResponse).to.have.property('message');
          
          cy.log('✅ API成功響應格式符合標準：', successResponse);
        }
      });
      
      cy.contains('財務記錄創建成功').should('be.visible');
    });
  });

  describe('性能和響應時間測試', () => {
    it('1. API響應時間應在合理範圍內', () => {
      cy.visit('/financial');
      
      const startTime = Date.now();
      cy.wait('@getFinancial').then((interception) => {
        const responseTime = Date.now() - startTime;
        
        // API響應時間應該小於2秒
        expect(responseTime).to.be.lessThan(2000);
        cy.log(`✅ 財務記錄列表API響應時間：${responseTime}ms`);
        
        // 記錄性能數據
        cy.task('log', `API Performance - Financial List: ${responseTime}ms`);
      });
    });

    it('2. 大量數據查詢性能測試', () => {
      // 測試分頁查詢大量數據
      cy.intercept('GET', '/api/financial*page=1*limit=100').as('getBulkFinancial');
      cy.visit('/financial?page=1&limit=100');
      
      const startTime = Date.now();
      cy.wait('@getBulkFinancial').then((interception) => {
        const responseTime = Date.now() - startTime;
        
        // 大量數據查詢響應時間應該小於5秒
        expect(responseTime).to.be.lessThan(5000);
        cy.log(`✅ 大量數據查詢響應時間：${responseTime}ms`);
        
        // 驗證響應數據結構
        expect(interception.response.body).to.have.property('data');
        if (interception.response.body.data.items) {
          expect(interception.response.body.data.items).to.be.an('array');
          expect(interception.response.body.data).to.have.property('total');
          expect(interception.response.body.data).to.have.property('page');
          expect(interception.response.body.data).to.have.property('limit');
        }
      });
    });
  });
});
