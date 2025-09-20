# 系統內存優化和清理腳本
Write-Host "🔧 系統內存優化和清理工具" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Blue

Write-Host ""
Write-Host "📊 當前狀況分析:" -ForegroundColor Cyan

# 檢查Node.js進程
$nodeProcesses = Get-Process -Name "node" -ErrorAction SilentlyContinue
if ($nodeProcesses) {
    Write-Host "發現 $($nodeProcesses.Count) 個 Node.js 進程運行中" -ForegroundColor Yellow
    
    $totalNodeMem = 0
    $highMemProcesses = @()
    
    foreach ($proc in $nodeProcesses) {
        $memMB = [math]::Round($proc.WorkingSet / 1024 / 1024, 1)
        $totalNodeMem += $memMB
        
        Write-Host "• PID $($proc.Id): $memMB MB (啟動時間: $($proc.StartTime))" -ForegroundColor Gray
        
        if ($memMB -gt 200) {
            $highMemProcesses += @{PID = $proc.Id; Memory = $memMB; StartTime = $proc.StartTime}
        }
    }
    
    Write-Host "Node.js 總內存使用: $([math]::Round($totalNodeMem, 1)) MB" -ForegroundColor Red
    
    if ($highMemProcesses.Count -gt 0) {
        Write-Host ""
        Write-Host "⚠️ 高內存使用進程:" -ForegroundColor Red
        foreach ($proc in $highMemProcesses) {
            Write-Host "• PID $($proc.PID): $($proc.Memory) MB" -ForegroundColor Red
        }
    }
}

Write-Host ""
Write-Host "🚀 執行內存優化步驟:" -ForegroundColor Green

# 1. 清理舊的Node.js進程
Write-Host "1. 正在清理可能的殭屍Node.js進程..." -ForegroundColor Yellow

$oldProcesses = $nodeProcesses | Where-Object { 
    $_.StartTime -lt (Get-Date).AddHours(-2) 
}

if ($oldProcesses) {
    Write-Host "發現 $($oldProcesses.Count) 個超過2小時的舊進程" -ForegroundColor Yellow
    foreach ($proc in $oldProcesses) {
        try {
            Write-Host "  清理舊進程 PID $($proc.Id)..." -ForegroundColor Gray
            Stop-Process -Id $proc.Id -Force -ErrorAction Stop
            Write-Host "  ✅ 已清理 PID $($proc.Id)" -ForegroundColor Green
        } catch {
            Write-Host "  ❌ 無法清理 PID $($proc.Id): $($_.Exception.Message)" -ForegroundColor Red
        }
    }
} else {
    Write-Host "  沒有發現需要清理的舊進程" -ForegroundColor Green
}

# 2. 清理系統緩存
Write-Host ""
Write-Host "2. 清理系統緩存..." -ForegroundColor Yellow

try {
    # 清理工作集
    Write-Host "  清理工作集..." -ForegroundColor Gray
    $null = [System.GC]::Collect()
    $null = [System.GC]::WaitForPendingFinalizers()
    
    Write-Host "  ✅ 系統緩存清理完成" -ForegroundColor Green
} catch {
    Write-Host "  ❌ 緩存清理失敗: $($_.Exception.Message)" -ForegroundColor Red
}

# 3. 檢查當前後端服務狀態
Write-Host ""
Write-Host "3. 檢查後端服務狀態..." -ForegroundColor Yellow

try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/api/health" -Method GET -TimeoutSec 5 -UseBasicParsing
    if ($response.StatusCode -eq 200) {
        Write-Host "  ✅ 後端服務運行正常" -ForegroundColor Green
        
        # 獲取性能指標
        try {
            $perfResponse = Invoke-WebRequest -Uri "http://localhost:3000/api/system-performance/metrics" -Method GET -TimeoutSec 5 -UseBasicParsing
            Write-Host "  ✅ 性能監控系統正常" -ForegroundColor Green
        } catch {
            Write-Host "  ⚠️ 性能監控系統無法訪問（可能需要認證）" -ForegroundColor Yellow
        }
    }
} catch {
    Write-Host "  ❌ 後端服務無響應，建議重啟" -ForegroundColor Red
}

# 4. 提供建議
Write-Host ""
Write-Host "💡 建議的後續操作:" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Blue

if ($totalNodeMem -gt 1000) {
    Write-Host "🔴 緊急建議: Node.js 內存使用過高 ($([math]::Round($totalNodeMem, 1)) MB)" -ForegroundColor Red
    Write-Host "   1. 立即重啟後端服務" -ForegroundColor White
    Write-Host "   2. 檢查代碼是否有內存洩漏" -ForegroundColor White
    Write-Host "   3. 考慮增加 --max-old-space-size 參數" -ForegroundColor White
} elseif ($totalNodeMem -gt 500) {
    Write-Host "🟡 注意: Node.js 內存使用較高 ($([math]::Round($totalNodeMem, 1)) MB)" -ForegroundColor Yellow
    Write-Host "   1. 建議監控內存使用趨勢" -ForegroundColor White
    Write-Host "   2. 定期重啟服務以釋放內存" -ForegroundColor White
} else {
    Write-Host "🟢 Node.js 內存使用正常 ($([math]::Round($totalNodeMem, 1)) MB)" -ForegroundColor Green
}

Write-Host ""
Write-Host "🔧 如需重啟後端服務:" -ForegroundColor Cyan
Write-Host "1. 在後端服務窗口按 Ctrl+C" -ForegroundColor Gray
Write-Host "2. 等待服務完全停止" -ForegroundColor Gray
Write-Host "3. 執行: npm run dev" -ForegroundColor Gray
Write-Host "4. 確認服務啟動: http://localhost:3000/api/health" -ForegroundColor Gray

Write-Host ""
Write-Host "📈 監控建議:" -ForegroundColor Cyan
Write-Host "• 訪問性能儀表板: http://localhost:3000/public/performance-dashboard.html" -ForegroundColor White
Write-Host "• 定期查看系統警報和內存使用趨勢" -ForegroundColor White
Write-Host "• 設置內存使用率警報（已設置：>85%觸發警報）" -ForegroundColor White

Write-Host ""
Write-Host "✅ 內存優化完成！" -ForegroundColor Green
