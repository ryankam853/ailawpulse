# 檢查服務狀態腳本
Write-Host "Step 2: Monitoring System Status Check" -ForegroundColor Cyan
Write-Host "=======================================" -ForegroundColor Blue

Write-Host ""
Write-Host "Checking backend service..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/api/health" -Method GET -TimeoutSec 5 -UseBasicParsing
    Write-Host "✅ Backend service: RUNNING" -ForegroundColor Green
    Write-Host "   Status Code: $($response.StatusCode)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Backend service: NOT RESPONDING" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Gray
    Write-Host "   Recommendation: Please restart backend with 'npm run dev'" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Checking performance dashboard..." -ForegroundColor Yellow
try {
    $dashboard = Invoke-WebRequest -Uri "http://localhost:3000/public/performance-dashboard.html" -Method GET -TimeoutSec 5 -UseBasicParsing
    Write-Host "✅ Performance dashboard: ACCESSIBLE" -ForegroundColor Green
    Write-Host "   URL: http://localhost:3000/public/performance-dashboard.html" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Performance dashboard: NOT ACCESSIBLE" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Gray
}

Write-Host ""
Write-Host "Checking API documentation..." -ForegroundColor Yellow
try {
    $docs = Invoke-WebRequest -Uri "http://localhost:3000/api-docs" -Method GET -TimeoutSec 5 -UseBasicParsing
    Write-Host "✅ API documentation: ACCESSIBLE" -ForegroundColor Green
    Write-Host "   URL: http://localhost:3000/api-docs" -ForegroundColor Cyan
} catch {
    Write-Host "❌ API documentation: NOT ACCESSIBLE" -ForegroundColor Red
}

Write-Host ""
Write-Host "Final memory check..." -ForegroundColor Yellow
$nodeProcesses = Get-Process -Name "node" -ErrorAction SilentlyContinue
if ($nodeProcesses) {
    $totalMem = 0
    foreach ($proc in $nodeProcesses) {
        $memMB = [math]::Round($proc.WorkingSet / 1024 / 1024, 1)
        $totalMem += $memMB
    }
    
    if ($totalMem -lt 500) {
        Write-Host "✅ Node.js memory usage: $([math]::Round($totalMem, 1)) MB (NORMAL)" -ForegroundColor Green
    } elseif ($totalMem -lt 800) {
        Write-Host "⚠️ Node.js memory usage: $([math]::Round($totalMem, 1)) MB (MODERATE)" -ForegroundColor Yellow
    } else {
        Write-Host "🔴 Node.js memory usage: $([math]::Round($totalMem, 1)) MB (HIGH)" -ForegroundColor Red
    }
} else {
    Write-Host "⚠️ No Node.js processes found" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "✅ Step 2 Complete: System status checked!" -ForegroundColor Green
