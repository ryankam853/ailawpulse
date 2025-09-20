# PowerShell 7 便捷執行函數
# 解決 AI 助理終端命令自動偵測問題

function Invoke-PowerShell7 {
    param(
        [string]$Command,
        [switch]$ShowVersion
    )
    
    $pwsh7Path = "C:\Program Files\PowerShell\7\pwsh.exe"
    
    if (-not (Test-Path $pwsh7Path)) {
        Write-Error "PowerShell 7 未找到於: $pwsh7Path"
        return
    }
    
    if ($ShowVersion) {
        & $pwsh7Path -Version
    } elseif ($Command) {
        & $pwsh7Path -Command $Command
    } else {
        Write-Host "使用方法:" -ForegroundColor Yellow
        Write-Host "  Invoke-PowerShell7 -Command 'Get-Date'" -ForegroundColor Green
        Write-Host "  Invoke-PowerShell7 -ShowVersion" -ForegroundColor Green
    }
}

# 簡短別名
Set-Alias -Name pwsh7 -Value Invoke-PowerShell7

# 使用範例
Write-Host "PowerShell 7 便捷函數已加載!" -ForegroundColor Green
Write-Host "使用方法:" -ForegroundColor Yellow
Write-Host "  pwsh7 -Command 'Get-Date'" -ForegroundColor Cyan
Write-Host "  pwsh7 -ShowVersion" -ForegroundColor Cyan
Write-Host "  Invoke-PowerShell7 -Command '\$PSVersionTable'" -ForegroundColor Cyan 