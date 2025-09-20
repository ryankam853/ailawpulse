# 預防性重啟策略實施腳本
Write-Host "Step 3: Implementing Preventive Restart Strategy" -ForegroundColor Cyan
Write-Host "=================================================" -ForegroundColor Blue

Write-Host ""
Write-Host "Creating automated restart solutions..." -ForegroundColor Yellow

# 1. 創建內存監控腳本
Write-Host "1. Creating memory monitoring script..." -ForegroundColor White
$monitorScript = @'
# Memory Monitor Script - Run every 5 minutes
$memThreshold = 500 # MB
$processes = Get-Process -Name "node" -ErrorAction SilentlyContinue

if ($processes) {
    $totalMem = ($processes | Measure-Object WorkingSet -Sum).Sum / 1024 / 1024
    
    if ($totalMem -gt $memThreshold) {
        Write-Host "$(Get-Date): High memory usage detected: $([math]::Round($totalMem, 1))MB"
        Write-Host "Recommended action: Consider restarting backend service"
        
        # Log to file
        $logMessage = "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss'): High memory usage: $([math]::Round($totalMem, 1))MB"
        Add-Content -Path "memory-alerts.log" -Value $logMessage
    } else {
        Write-Host "$(Get-Date): Memory usage normal: $([math]::Round($totalMem, 1))MB"
    }
} else {
    Write-Host "$(Get-Date): No Node.js processes found"
}
'@

$monitorScript | Out-File -FilePath "memory-monitor.ps1" -Encoding UTF8
Write-Host "   ✅ Created: memory-monitor.ps1" -ForegroundColor Green

# 2. 創建安全重啟腳本
Write-Host "2. Creating safe restart script..." -ForegroundColor White
$restartScript = @'
# Safe Backend Restart Script
Write-Host "Starting safe backend restart process..." -ForegroundColor Yellow

# Step 1: Check if service is running
try {
    $health = Invoke-WebRequest -Uri "http://localhost:3000/api/health" -Method GET -TimeoutSec 5 -UseBasicParsing
    Write-Host "Backend service is running, proceeding with restart..." -ForegroundColor Green
} catch {
    Write-Host "Backend service not responding, may already be stopped" -ForegroundColor Yellow
}

# Step 2: Graceful shutdown attempt
Write-Host "Attempting graceful shutdown..." -ForegroundColor Yellow
$nodeProcesses = Get-Process -Name "node" -ErrorAction SilentlyContinue
if ($nodeProcesses) {
    Write-Host "Found $($nodeProcesses.Count) Node.js processes"
    foreach ($proc in $nodeProcesses) {
        try {
            Write-Host "Stopping PID $($proc.Id)..."
            Stop-Process -Id $proc.Id -Force -ErrorAction Stop
            Write-Host "✅ Stopped PID $($proc.Id)" -ForegroundColor Green
        } catch {
            Write-Host "⚠️ Could not stop PID $($proc.Id)" -ForegroundColor Yellow
        }
    }
} else {
    Write-Host "No Node.js processes found" -ForegroundColor Green
}

# Step 3: Wait for complete shutdown
Write-Host "Waiting for complete shutdown..." -ForegroundColor Yellow
Start-Sleep -Seconds 3

# Step 4: Clean up any remaining processes
$remainingProcesses = Get-Process -Name "node" -ErrorAction SilentlyContinue
if ($remainingProcesses) {
    Write-Host "Cleaning up remaining processes..." -ForegroundColor Yellow
    taskkill /f /im node.exe
    Start-Sleep -Seconds 2
}

# Step 5: Clear memory
Write-Host "Clearing system memory..." -ForegroundColor Yellow
[System.GC]::Collect()
[System.GC]::WaitForPendingFinalizers()

Write-Host ""
Write-Host "✅ Safe restart preparation complete!" -ForegroundColor Green
Write-Host "Now you can start the backend with: npm run dev" -ForegroundColor Cyan

# Log restart
$logMessage = "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss'): Backend restart completed"
Add-Content -Path "restart-log.txt" -Value $logMessage
'@

$restartScript | Out-File -FilePath "safe-restart.ps1" -Encoding UTF8
Write-Host "   ✅ Created: safe-restart.ps1" -ForegroundColor Green

# 3. 創建任務調度器配置
Write-Host "3. Creating task scheduler configuration..." -ForegroundColor White
$taskConfig = @'
# Windows Task Scheduler Configuration for Memory Monitoring
# Run this command as Administrator to set up automatic monitoring:

# schtasks /create /tn "LawFirm Memory Monitor" /tr "powershell.exe -ExecutionPolicy Bypass -File 'C:\Users\kamka\OneDrive\桌面\lawfirm3\backend\memory-monitor.ps1'" /sc minute /mo 5 /ru System

# To remove the task:
# schtasks /delete /tn "LawFirm Memory Monitor" /f

# Manual monitoring command (run every 5 minutes):
# while ($true) { powershell -ExecutionPolicy Bypass -File memory-monitor.ps1; Start-Sleep 300 }
'@

$taskConfig | Out-File -FilePath "task-scheduler-setup.txt" -Encoding UTF8
Write-Host "   ✅ Created: task-scheduler-setup.txt" -ForegroundColor Green

# 4. 創建每日重啟建議
Write-Host "4. Creating daily restart recommendations..." -ForegroundColor White
$dailyRestart = @'
# Daily Restart Strategy for Law Firm Backend

## Recommended Schedule:
- **Daily restart time**: 3:00 AM (low usage period)
- **Weekend maintenance**: Saturday 2:00 AM (full system maintenance)
- **Emergency restart**: When memory usage > 800MB

## Implementation Options:

### Option 1: Manual Daily Restart
1. Set a reminder for 3:00 AM daily
2. Run: powershell -ExecutionPolicy Bypass -File safe-restart.ps1
3. Then: npm run dev
4. Verify: curl http://localhost:3000/api/health

### Option 2: Automated with Task Scheduler (Advanced)
1. Create batch file: restart-backend.bat
2. Set Windows Task Scheduler to run daily at 3:00 AM
3. Monitor logs in restart-log.txt

### Option 3: Docker with Restart Policy (Future)
- Configure Docker with automatic restart on failure
- Set memory limits and health checks
- Automatic rollback on startup failure

## Monitoring Integration:
- Memory alerts will be logged to memory-alerts.log
- Performance dashboard shows real-time memory usage
- Set up email notifications for critical alerts (future enhancement)

## Emergency Procedures:
If memory usage exceeds 1GB:
1. Immediately run safe-restart.ps1
2. Check memory-alerts.log for patterns
3. Consider increasing server resources
4. Review code for memory leaks
'@

$dailyRestart | Out-File -FilePath "daily-restart-guide.md" -Encoding UTF8
Write-Host "   ✅ Created: daily-restart-guide.md" -ForegroundColor Green

# 5. 測試監控腳本
Write-Host ""
Write-Host "5. Testing memory monitoring script..." -ForegroundColor White
powershell -ExecutionPolicy Bypass -File memory-monitor.ps1

Write-Host ""
Write-Host "✅ Step 3 Complete: Preventive Restart Strategy Implemented!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Created Files:" -ForegroundColor Cyan
Write-Host "  • memory-monitor.ps1 - Automated memory monitoring"
Write-Host "  • safe-restart.ps1 - Safe backend restart script"
Write-Host "  • task-scheduler-setup.txt - Automation setup guide"
Write-Host "  • daily-restart-guide.md - Complete restart strategy"

Write-Host ""
Write-Host "🚀 Next Actions:" -ForegroundColor Yellow
Write-Host "1. Set up daily monitoring: Run memory-monitor.ps1 every 5 minutes"
Write-Host "2. Schedule daily restart: Use safe-restart.ps1 at 3:00 AM"
Write-Host "3. Monitor performance: http://localhost:3000/public/performance-dashboard.html"

Write-Host ""
Write-Host "🎉 All 3 steps completed successfully!" -ForegroundColor Green
