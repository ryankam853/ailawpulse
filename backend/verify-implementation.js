const fs = require('fs');
const path = require('path');

// 驗證實施的文件和配置
function verifyImplementation() {
    console.log('🔍 驗證性能監控系統實施...\n');
    
    const checks = [
        // 檢查新增的文件
        {
            name: '增強的日誌系統',
            path: 'src/utils/logger.ts',
            required: true
        },
        {
            name: '警報服務',
            path: 'src/services/alertService.ts',
            required: true
        },
        {
            name: '數據庫監控服務',
            path: 'src/services/databaseMonitorService.ts',
            required: true
        },
        {
            name: '性能監控儀表板',
            path: 'src/public/performance-dashboard.html',
            required: true
        },
        {
            name: '測試腳本',
            path: 'test-performance-monitoring.js',
            required: true
        },
        {
            name: 'PowerShell測試腳本',
            path: 'run-performance-test.ps1',
            required: true
        },
        
        // 檢查修改的文件
        {
            name: '性能控制器',
            path: 'src/controllers/systemPerformanceController.ts',
            required: true,
            contains: ['getSystemAlerts', 'getDatabaseStats', 'getEnhancedSlowQueryReport']
        },
        {
            name: '性能路由',
            path: 'src/routes/systemPerformanceRoutes.ts',
            required: true,
            contains: ['AlertType', 'AlertLevel', '/alerts', '/database']
        },
        {
            name: '性能服務',
            path: 'src/services/performanceService.ts',
            required: true,
            contains: ['enhancedLogger', 'databaseMonitor']
        },
        {
            name: '主應用配置',
            path: 'src/index.ts',
            required: true,
            contains: ['/public', 'express.static']
        }
    ];
    
    let passedChecks = 0;
    let totalChecks = checks.length;
    
    checks.forEach((check, index) => {
        const filePath = path.join(__dirname, check.path);
        const exists = fs.existsSync(filePath);
        
        let status = '❌';
        let message = `檔案不存在: ${check.path}`;
        
        if (exists) {
            if (check.contains) {
                try {
                    const content = fs.readFileSync(filePath, 'utf8');
                    const hasAllContent = check.contains.every(text => content.includes(text));
                    
                    if (hasAllContent) {
                        status = '✅';
                        message = `包含必要內容`;
                        passedChecks++;
                    } else {
                        status = '⚠️';
                        message = `檔案存在但缺少部分內容`;
                    }
                } catch (error) {
                    status = '❌';
                    message = `無法讀取檔案內容`;
                }
            } else {
                status = '✅';
                message = '檔案存在';
                passedChecks++;
            }
        }
        
        console.log(`${index + 1}. ${status} ${check.name}`);
        if (message !== '檔案存在') {
            console.log(`   ${message}`);
        }
    });
    
    console.log('\n' + '='.repeat(50));
    console.log(`驗證完成: ${passedChecks}/${totalChecks} 項檢查通過`);
    
    if (passedChecks === totalChecks) {
        console.log('🎉 所有檢查通過！性能監控系統實施完成。');
        console.log('\n📋 下一步操作：');
        console.log('1. 啟動後端服務器：npm run dev');
        console.log('2. 運行測試：.\\run-performance-test.ps1');
        console.log('3. 訪問儀表板：http://localhost:3000/public/performance-dashboard.html');
    } else {
        console.log('⚠️ 部分檢查未通過，請檢查上述問題。');
    }
    
    // 檢查日誌目錄
    const logDir = path.join(__dirname, 'logs');
    if (!fs.existsSync(logDir)) {
        console.log('\n📁 創建日誌目錄...');
        fs.mkdirSync(logDir, { recursive: true });
        console.log('✅ 日誌目錄已創建');
    }
    
    console.log('\n📊 系統監控功能概覽：');
    console.log('• 實時性能指標監控');
    console.log('• 數據庫查詢優化分析'); 
    console.log('• API響應時間實時監控');
    console.log('• 智能警報系統');
    console.log('• 可視化監控儀表板');
    console.log('• 增強的日誌系統');
    
    return passedChecks === totalChecks;
}

if (require.main === module) {
    const success = verifyImplementation();
    process.exit(success ? 0 : 1);
}

module.exports = { verifyImplementation };
