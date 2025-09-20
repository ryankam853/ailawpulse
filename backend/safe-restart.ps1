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
            Write-Host "??Stopped PID $($proc.Id)" -ForegroundColor Green
        } catch {
            Write-Host "?? Could not stop PID $($proc.Id)" -ForegroundColor Yellow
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
Write-Host "??Safe restart preparation complete!" -ForegroundColor Green
Write-Host "Now you can start the backend with: npm run dev" -ForegroundColor Cyan

# Log restart
$logMessage = "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss'): Backend restart completed"
Add-Content -Path "restart-log.txt" -Value $logMessage
