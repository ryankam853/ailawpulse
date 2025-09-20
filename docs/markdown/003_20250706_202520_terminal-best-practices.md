# AI 助理終端命令最佳實踐

## ✅ 推薦的命令模式

### 1. 快速查詢命令（is_background: false）
```powershell
# 版本檢查
$PSVersionTable
pwsh --version
node --version

# 路徑檢查
Test-Path "C:\Program Files\PowerShell\7\pwsh.exe"
Get-Location

# 簡單操作
Get-Date
Get-ChildItem
```

### 2. 安裝和長時間運行命令（is_background: true）
```powershell
# 包管理器安裝
npm install
npm run build
dotnet restore

# 檔案操作
Copy-Item -Recurse "source" "destination"
```

## ❌ 避免使用的命令

### 1. 會開啟新會話的命令
```powershell
pwsh          # 開啟新 PowerShell 會話
cmd           # 開啟新 CMD 會話
python        # 開啟 Python 解釋器
node          # 開啟 Node.js REPL
```

### 2. 等待用戶輸入的命令
```powershell
Read-Host "提示訊息"
pause
# 沒有 -Force 參數的管理命令
```

### 3. 無限輸出的命令
```powershell
tail -f logfile.txt    # 持續監控檔案
Get-Process | Watch    # 持續監控進程
```

## 🔧 改進方案

### 替代方案 1：使用非互動式參數
```powershell
# 原命令：pwsh
# 改進：pwsh -Command "Get-Date"

# 原命令：python
# 改進：python -c "print('Hello')"
```

### 替代方案 2：使用 -Force 參數
```powershell
# 原命令：Set-ExecutionPolicy RemoteSigned
# 改進：Set-ExecutionPolicy RemoteSigned -Force
```

### 替代方案 3：設置超時
```powershell
# 對於可能卡住的命令，設置超時
timeout 10 some-command
```

## 📋 檢查清單

執行命令前檢查：
- [ ] 命令是否會開啟新的互動式會話？
- [ ] 命令是否需要用戶輸入？
- [ ] 命令是否可能產生無限輸出？
- [ ] 命令執行時間是否超過 30 秒？
- [ ] 是否需要設置 is_background: true？ 