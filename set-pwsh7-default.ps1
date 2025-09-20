# 設置 PowerShell 7 為預設 PowerShell
# 需要管理員權限執行

Write-Host "設置 PowerShell 7 為系統預設..." -ForegroundColor Green

# 設置註冊表項目
$pwsh7Path = "C:\Program Files\PowerShell\7\pwsh.exe"

# 檢查 PowerShell 7 是否存在
if (Test-Path $pwsh7Path) {
    Write-Host "找到 PowerShell 7: $pwsh7Path" -ForegroundColor Yellow
    
    # 設置檔案關聯
    try {
        # 設置 .ps1 檔案預設開啟程式
        $regPath = "HKLM:\SOFTWARE\Classes\Microsoft.PowerShellScript.1\Shell\open\command"
        if (!(Test-Path $regPath)) {
            New-Item -Path $regPath -Force | Out-Null
        }
        Set-ItemProperty -Path $regPath -Name "(default)" -Value "`"$pwsh7Path`" -File `"%1`""
        
        Write-Host "✅ PowerShell 7 設置完成！" -ForegroundColor Green
        Write-Host "現在 .ps1 檔案會用 PowerShell 7 開啟" -ForegroundColor Cyan
        
    } catch {
        Write-Host "❌ 設置失敗：$($_.Exception.Message)" -ForegroundColor Red
        Write-Host "請以管理員身份執行此腳本" -ForegroundColor Yellow
    }
} else {
    Write-Host "❌ 找不到 PowerShell 7，請確認已正確安裝" -ForegroundColor Red
}

Read-Host "按任意鍵繼續..." 