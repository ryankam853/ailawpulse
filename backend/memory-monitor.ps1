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
