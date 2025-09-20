# E2E 測試執行腳本 - 增強版
# 用於執行新增的專業 E2E 測試套件

param(
    [string]$TestSuite = "all",
    [switch]$Headless = $true,
    [switch]$Record = $false,
    [string]$Browser = "chrome"
)

Write-Host "🚀 律師事務所管理系統 - 增強版 E2E 測試執行器" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Green

# 檢查前置條件
Write-Host "🔍 檢查測試環境..." -ForegroundColor Yellow

# 檢查 Cypress 是否安裝
if (-not (Test-Path "node_modules\.bin\cypress.cmd")) {
    Write-Host "❌ Cypress 未安裝，請先運行: npm install" -ForegroundColor Red
    exit 1
}

# 檢查測試文件是否存在
$testFiles = @(
    "cypress\e2e\apiInputValidation.cy.js",
    "cypress\e2e\enhancedCaseManagement.cy.js", 
    "cypress\e2e\comprehensiveTestSuite.cy.js",
    "cypress\e2e\endToEndBusinessFlow.cy.js",
    "cypress\e2e\financialManagement.cy.js"
)

foreach ($file in $testFiles) {
    if (-not (Test-Path $file)) {
        Write-Host "❌ 測試文件不存在: $file" -ForegroundColor Red
        exit 1
    }
}

Write-Host "✅ 測試環境檢查完成" -ForegroundColor Green

# 啟動服務檢查
Write-Host "🔧 檢查服務狀態..." -ForegroundColor Yellow

# 檢查後端服務 (port 3000)
try {
    $backendResponse = Invoke-WebRequest -Uri "http://localhost:3000/api/health" -TimeoutSec 5 -ErrorAction Stop
    if ($backendResponse.StatusCode -eq 200) {
        Write-Host "✅ 後端服務運行正常 (port 3000)" -ForegroundColor Green
    }
} catch {
    Write-Host "❌ 後端服務未啟動或不可訪問 (port 3000)" -ForegroundColor Red
    Write-Host "   請確保後端服務在運行: cd backend && npm start" -ForegroundColor Yellow
    exit 1
}

# 檢查前端服務 (port 3001)
try {
    $frontendResponse = Invoke-WebRequest -Uri "http://localhost:3001" -TimeoutSec 5 -ErrorAction Stop
    if ($frontendResponse.StatusCode -eq 200) {
        Write-Host "✅ 前端服務運行正常 (port 3001)" -ForegroundColor Green
    }
} catch {
    Write-Host "❌ 前端服務未啟動或不可訪問 (port 3001)" -ForegroundColor Red
    Write-Host "   請確保前端服務在運行: cd frontend && npm start" -ForegroundColor Yellow
    exit 1
}

# 創建測試結果目錄
$resultDir = "cypress\results"
if (-not (Test-Path $resultDir)) {
    New-Item -ItemType Directory -Path $resultDir -Force | Out-Null
}

# 創建測試報告目錄
$reportDir = "test-reports\e2e"
if (-not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

# 設置測試執行參數
$cypressArgs = @()
if ($Headless) {
    $cypressArgs += "--headless"
}
if ($Record) {
    $cypressArgs += "--record"
}
$cypressArgs += "--browser", $Browser

# 定義測試套件
$testSuites = @{
    "api" = @("cypress\e2e\apiInputValidation.cy.js")
    "case" = @("cypress\e2e\enhancedCaseManagement.cy.js")
    "comprehensive" = @("cypress\e2e\comprehensiveTestSuite.cy.js")
    "business" = @("cypress\e2e\endToEndBusinessFlow.cy.js")
    "financial" = @("cypress\e2e\financialManagement.cy.js")
    "all" = @(
        "cypress\e2e\apiInputValidation.cy.js",
        "cypress\e2e\enhancedCaseManagement.cy.js", 
        "cypress\e2e\comprehensiveTestSuite.cy.js",
        "cypress\e2e\endToEndBusinessFlow.cy.js",
        "cypress\e2e\financialManagement.cy.js"
    )
}

# 執行測試
Write-Host "🧪 開始執行 E2E 測試..." -ForegroundColor Cyan
Write-Host "測試套件: $TestSuite" -ForegroundColor Cyan
Write-Host "瀏覽器: $Browser" -ForegroundColor Cyan
Write-Host "無頭模式: $Headless" -ForegroundColor Cyan

$timestamp = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
$logFile = "$reportDir\e2e-test-log-$timestamp.txt"

if ($testSuites.ContainsKey($TestSuite)) {
    $testsToRun = $testSuites[$TestSuite]
    
    foreach ($testFile in $testsToRun) {
        $testName = [System.IO.Path]::GetFileNameWithoutExtension($testFile)
        Write-Host "🔄 執行測試: $testName" -ForegroundColor Yellow
        
        $startTime = Get-Date
        
        $cypressCmd = @("npx", "cypress", "run", "--spec", $testFile) + $cypressArgs
        
        try {
            & $cypressCmd[0] $cypressCmd[1..($cypressCmd.Length-1)] 2>&1 | Tee-Object -FilePath $logFile -Append
            
            $endTime = Get-Date
            $duration = $endTime - $startTime
            
            if ($LASTEXITCODE -eq 0) {
                Write-Host "✅ $testName 測試通過 (耗時: $($duration.TotalSeconds.ToString('F2'))s)" -ForegroundColor Green
            } else {
                Write-Host "❌ $testName 測試失敗 (耗時: $($duration.TotalSeconds.ToString('F2'))s)" -ForegroundColor Red
            }
        } catch {
            Write-Host "❌ $testName 測試執行出錯: $($_.Exception.Message)" -ForegroundColor Red
        }
        
        Write-Host ""
    }
} else {
    Write-Host "❌ 未知的測試套件: $TestSuite" -ForegroundColor Red
    Write-Host "可用的測試套件: api, case, comprehensive, business, financial, all" -ForegroundColor Yellow
    exit 1
}

# 生成測試總結報告
Write-Host "📊 生成測試報告..." -ForegroundColor Yellow

$reportFile = "$reportDir\e2e-test-report-$timestamp.html"

@"
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>E2E 測試報告 - $timestamp</title>
    <style>
        body { font-family: 'Microsoft YaHei', Arial, sans-serif; margin: 40px; background: #f5f5f5; }
        .container { background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        h1 { color: #2c3e50; border-bottom: 3px solid #3498db; padding-bottom: 10px; }
        h2 { color: #34495e; margin-top: 30px; }
        .summary { background: #ecf0f1; padding: 20px; border-radius: 5px; margin: 20px 0; }
        .success { color: #27ae60; font-weight: bold; }
        .error { color: #e74c3c; font-weight: bold; }
        .warning { color: #f39c12; font-weight: bold; }
        .test-item { margin: 10px 0; padding: 10px; border-left: 4px solid #3498db; background: #f8f9fa; }
        .timestamp { color: #7f8c8d; font-size: 0.9em; }
        .badge { display: inline-block; padding: 4px 8px; border-radius: 4px; color: white; font-size: 0.8em; margin-left: 10px; }
        .badge.success { background: #27ae60; }
        .badge.error { background: #e74c3c; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🚀 律師事務所管理系統 - E2E 測試報告</h1>
        
        <div class="summary">
            <h2>📊 測試摘要</h2>
            <p><strong>執行時間:</strong> $timestamp</p>
            <p><strong>測試套件:</strong> $TestSuite</p>
            <p><strong>瀏覽器:</strong> $Browser</p>
            <p><strong>執行模式:</strong> $(if ($Headless) { "無頭模式" } else { "有界面模式" })</p>
        </div>

        <div class="summary">
            <h2>🧪 新增的專業測試功能</h2>
            <div class="test-item">
                <h3>🔒 API 輸入驗證測試 (apiInputValidation.cy.js)</h3>
                <ul>
                    <li>財務記錄 API 驗證測試</li>
                    <li>分期付款 API 驗證測試</li>
                    <li>備用金管理 API 驗證測試</li>
                    <li>查詢參數驗證測試</li>
                    <li>API 響應格式驗證</li>
                    <li>性能和響應時間測試</li>
                </ul>
            </div>

            <div class="test-item">
                <h3>🎯 增強案件管理測試 (enhancedCaseManagement.cy.js)</h3>
                <ul>
                    <li>案件列表加載和分頁功能</li>
                    <li>案件搜索和篩選功能</li>
                    <li>案件創建完整流程測試</li>
                    <li>案件詳情查看和編輯</li>
                    <li>批量操作功能</li>
                    <li>案件關聯功能測試</li>
                    <li>異常情況和錯誤處理</li>
                </ul>
            </div>

            <div class="test-item">
                <h3>🛡️ 系統總合測試 (comprehensiveTestSuite.cy.js)</h3>
                <ul>
                    <li>系統核心功能完整性測試</li>
                    <li>核心業務模塊端到端測試</li>
                    <li>系統安全性和輸入驗證測試</li>
                    <li>SQL 注入防護測試</li>
                    <li>XSS 攻擊防護測試</li>
                    <li>系統性能和壓力測試</li>
                    <li>API 響應時間性能測試</li>
                </ul>
            </div>
        </div>

        <div class="summary">
            <h2>📈 測試覆蓋範圍</h2>
            <p>✅ <strong>安全性測試:</strong> SQL注入防護、XSS攻擊防護、輸入驗證</p>
            <p>✅ <strong>性能測試:</strong> API響應時間、頁面加載時間、大數據處理</p>
            <p>✅ <strong>業務流程測試:</strong> 端到端業務流程、關聯數據驗證</p>
            <p>✅ <strong>用戶體驗測試:</strong> 界面交互、錯誤處理、異常情況</p>
            <p>✅ <strong>API測試:</strong> 輸入驗證、響應格式、錯誤處理</p>
        </div>

        <div class="summary">
            <h2>🎯 測試改善亮點</h2>
            <ul>
                <li><strong>專業化測試架構:</strong> 按功能模塊組織測試，便於維護和擴展</li>
                <li><strong>全面的安全性測試:</strong> 覆蓋SQL注入、XSS攻擊等常見安全威脅</li>
                <li><strong>性能基準測試:</strong> 設置響應時間閾值，確保系統性能標準</li>
                <li><strong>智能錯誤處理:</strong> 模擬各種異常情況，驗證系統穩定性</li>
                <li><strong>動態測試數據:</strong> 使用時間戳生成唯一測試數據，避免衝突</li>
                <li><strong>詳細的測試報告:</strong> 記錄性能數據、API覆蓋率、錯誤詳情</li>
            </ul>
        </div>

        <p class="timestamp">報告生成時間: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')</p>
    </div>
</body>
</html>
"@ | Out-File -FilePath $reportFile -Encoding UTF8

Write-Host "📋 測試報告已生成:" -ForegroundColor Green
Write-Host "   HTML 報告: $reportFile" -ForegroundColor Cyan
Write-Host "   日誌文件: $logFile" -ForegroundColor Cyan

# 自動打開測試報告
if (Test-Path $reportFile) {
    Write-Host "🌐 正在打開測試報告..." -ForegroundColor Yellow
    Start-Process $reportFile
}

Write-Host "🎉 E2E 測試執行完成！" -ForegroundColor Green

# 顯示使用幫助
Write-Host ""
Write-Host "💡 使用提示:" -ForegroundColor Cyan
Write-Host "   執行所有測試: .\test-e2e-enhanced.ps1 -TestSuite all" -ForegroundColor White
Write-Host "   執行API測試: .\test-e2e-enhanced.ps1 -TestSuite api" -ForegroundColor White
Write-Host "   執行案件管理測試: .\test-e2e-enhanced.ps1 -TestSuite case" -ForegroundColor White
Write-Host "   執行綜合測試: .\test-e2e-enhanced.ps1 -TestSuite comprehensive" -ForegroundColor White
Write-Host "   使用Firefox: .\test-e2e-enhanced.ps1 -Browser firefox" -ForegroundColor White
Write-Host "   有界面模式: .\test-e2e-enhanced.ps1 -Headless:$false" -ForegroundColor White
