# Memory optimization script for lawfirm backend
Write-Host "System Memory Alert Response Script" -ForegroundColor Red
Write-Host "====================================" -ForegroundColor Blue

Write-Host ""
Write-Host "Alert Details:" -ForegroundColor Yellow
Write-Host "- Memory usage reached 92%" -ForegroundColor Red
Write-Host "- Alert ID: alert-1758339242688-hynvobxfm" -ForegroundColor Gray
Write-Host "- Alert Type: CRITICAL" -ForegroundColor Red

Write-Host ""
Write-Host "Analyzing Node.js processes..." -ForegroundColor Cyan

$nodeProcesses = Get-Process -Name "node" -ErrorAction SilentlyContinue
if ($nodeProcesses) {
    $totalMem = 0
    Write-Host "Found $($nodeProcesses.Count) Node.js processes:" -ForegroundColor Yellow
    
    foreach ($proc in $nodeProcesses) {
        $memMB = [math]::Round($proc.WorkingSet / 1024 / 1024, 1)
        $totalMem += $memMB
        
        $color = "White"
        if ($memMB -gt 500) { $color = "Red" }
        elseif ($memMB -gt 200) { $color = "Yellow" }
        
        Write-Host "  PID $($proc.Id): $memMB MB" -ForegroundColor $color
    }
    
    Write-Host ""
    Write-Host "Total Node.js memory usage: $([math]::Round($totalMem, 1)) MB" -ForegroundColor Red
    
    if ($totalMem -gt 1000) {
        Write-Host "CRITICAL: Node.js using too much memory!" -ForegroundColor Red
        
        Write-Host ""
        Write-Host "Recommended immediate actions:" -ForegroundColor Green
        Write-Host "1. Restart backend service to free memory" -ForegroundColor White
        Write-Host "2. Check for memory leaks in application" -ForegroundColor White
        Write-Host "3. Monitor memory usage trends" -ForegroundColor White
        
        Write-Host ""
        Write-Host "To restart backend service:" -ForegroundColor Cyan
        Write-Host "1. Press Ctrl+C in backend terminal" -ForegroundColor Gray
        Write-Host "2. Wait for complete shutdown" -ForegroundColor Gray
        Write-Host "3. Run: npm run dev" -ForegroundColor Gray
        Write-Host "4. Verify: http://localhost:3000/api/health" -ForegroundColor Gray
    }
    
} else {
    Write-Host "No Node.js processes found" -ForegroundColor Green
}

Write-Host ""
Write-Host "Performance monitoring system status:" -ForegroundColor Cyan

try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/api/health" -Method GET -TimeoutSec 5 -UseBasicParsing
    Write-Host "Backend service: RUNNING" -ForegroundColor Green
} catch {
    Write-Host "Backend service: NOT RESPONDING" -ForegroundColor Red
    Write-Host "Please start backend service: npm run dev" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Next steps:" -ForegroundColor Green
Write-Host "1. Check performance dashboard:" -ForegroundColor White
Write-Host "   http://localhost:3000/public/performance-dashboard.html" -ForegroundColor Cyan
Write-Host "2. Monitor system alerts in real-time" -ForegroundColor White
Write-Host "3. Consider setting up automated memory cleanup" -ForegroundColor White

Write-Host ""
Write-Host "Memory alert handling complete!" -ForegroundColor Green
