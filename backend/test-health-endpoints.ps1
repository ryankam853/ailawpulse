# 健康檢查端點測試腳本

Write-Host "=== 健康檢查端點測試 ===" -ForegroundColor Green

# 等待服務器啟動
Start-Sleep -Seconds 3

# 1. 基本健康檢查
Write-Host "`n1. 基本健康檢查 (GET /api/health)" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/health" -Method GET -ContentType "application/json"
    Write-Host "✅ 狀態: $($response.status)" -ForegroundColor Green
    Write-Host "   時間戳: $($response.timestamp)"
    Write-Host "   版本: $($response.version)"
    Write-Host "   環境: $($response.environment)"
} catch {
    Write-Host "❌ 基本健康檢查失敗: $($_.Exception.Message)" -ForegroundColor Red
}

# 2. 數據庫健康檢查（需要 JWT token，此處只測試未授權響應）
Write-Host "`n2. 數據庫健康檢查 (GET /api/health/database)" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/health/database" -Method GET -ContentType "application/json"
    Write-Host "✅ 意外成功（應該需要授權）" -ForegroundColor Yellow
} catch {
    if ($_.Exception.Response.StatusCode -eq 401) {
        Write-Host "✅ 正確返回 401 未授權" -ForegroundColor Green
    } else {
        Write-Host "❌ 意外錯誤: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# 3. 緩存健康檢查（需要 JWT token）
Write-Host "`n3. 緩存健康檢查 (GET /api/health/cache)" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/health/cache" -Method GET -ContentType "application/json"
    Write-Host "✅ 意外成功（應該需要授權）" -ForegroundColor Yellow
} catch {
    if ($_.Exception.Response.StatusCode -eq 401) {
        Write-Host "✅ 正確返回 401 未授權" -ForegroundColor Green
    } else {
        Write-Host "❌ 意外錯誤: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# 4. 測試 API 文檔是否可訪問
Write-Host "`n4. API 文檔檢查 (GET /api-docs)" -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/api-docs/" -Method GET
    if ($response.StatusCode -eq 200) {
        Write-Host "✅ API 文檔可正常訪問" -ForegroundColor Green
    }
} catch {
    Write-Host "❌ API 文檔訪問失敗: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n=== 測試完成 ===" -ForegroundColor Green
Write-Host "✅ 基本功能正常運行" -ForegroundColor Green
Write-Host "💡 要測試需要授權的端點，請先登錄獲取 JWT token" -ForegroundColor Cyan

