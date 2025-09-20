# 檢查系統內存使用情況
Write-Host "🚨 收到系統內存警報，正在分析..." -ForegroundColor Red
Write-Host "警報詳情: 內存使用率達到 92%" -ForegroundColor Yellow
Write-Host ""

Write-Host "📊 系統內存分析:" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Blue

try {
    # 獲取系統內存信息
    $os = Get-WmiObject -Class Win32_OperatingSystem
    $totalMemKB = $os.TotalVisibleMemorySize
    $freeMemKB = $os.FreePhysicalMemory
    $usedMemKB = $totalMemKB - $freeMemKB
    
    $totalMemGB = [math]::Round($totalMemKB / 1024 / 1024, 2)
    $freeMemGB = [math]::Round($freeMemKB / 1024 / 1024, 2)
    $usedMemGB = [math]::Round($usedMemKB / 1024 / 1024, 2)
    $usagePercent = [math]::Round(($usedMemKB / $totalMemKB) * 100, 1)
    
    Write-Host "總內存: $totalMemGB GB" -ForegroundColor White
    Write-Host "已使用: $usedMemGB GB" -ForegroundColor Yellow
    Write-Host "可用內存: $freeMemGB GB" -ForegroundColor Green
    Write-Host "使用率: $usagePercent%" -ForegroundColor $(if($usagePercent -gt 90){'Red'}elseif($usagePercent -gt 70){'Yellow'}else{'Green'})
    
    Write-Host ""
    Write-Host "🔍 Node.js 進程分析:" -ForegroundColor Cyan
    
    # 查找Node.js進程
    $nodeProcesses = Get-Process -Name "node" -ErrorAction SilentlyContinue
    if ($nodeProcesses) {
        foreach ($proc in $nodeProcesses) {
            $memMB = [math]::Round($proc.WorkingSet / 1024 / 1024, 1)
            Write-Host "Node.js PID $($proc.Id): $memMB MB" -ForegroundColor Yellow
        }
        
        $totalNodeMem = ($nodeProcesses | Measure-Object WorkingSet -Sum).Sum / 1024 / 1024
        Write-Host "Node.js 總內存使用: $([math]::Round($totalNodeMem, 1)) MB" -ForegroundColor Red
    } else {
        Write-Host "未找到運行中的 Node.js 進程" -ForegroundColor Green
    }
    
} catch {
    Write-Host "無法獲取內存信息: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "💡 建議的解決方案:" -ForegroundColor Green
Write-Host "1. 重啟後端服務以釋放內存" -ForegroundColor White
Write-Host "2. 檢查是否有內存洩漏" -ForegroundColor White
Write-Host "3. 調整Node.js內存限制" -ForegroundColor White
Write-Host "4. 監控內存使用趨勢" -ForegroundColor White

Write-Host ""
Write-Host "🔧 立即執行的步驟:" -ForegroundColor Yellow
Write-Host "1. 關閉後端服務: Ctrl+C" -ForegroundColor Gray
Write-Host "2. 清理進程: taskkill /f /im node.exe" -ForegroundColor Gray
Write-Host "3. 重新啟動: npm run dev" -ForegroundColor Gray
