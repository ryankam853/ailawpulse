# QNAP NAS 部署腳本
Write-Host "=== QNAP NAS 部署腳本 ===" -ForegroundColor Green
Write-Host "開始準備部署文件..." -ForegroundColor Yellow

# 檢查必要目錄
if (-not (Test-Path "backend")) {
    Write-Host "錯誤：找不到 backend 目錄" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path "frontend")) {
    Write-Host "錯誤：找不到 frontend 目錄" -ForegroundColor Red
    exit 1
}

# 1. 清理舊的部署文件
$deployDir = "qnap-deploy"
if (Test-Path $deployDir) {
    Write-Host "清理舊的部署文件..." -ForegroundColor Yellow
    Remove-Item $deployDir -Recurse -Force
}

# 2. 創建部署目錄結構
Write-Host "創建部署目錄結構..." -ForegroundColor Yellow
New-Item -ItemType Directory -Path $deployDir
New-Item -ItemType Directory -Path "$deployDir/backend"
New-Item -ItemType Directory -Path "$deployDir/frontend"

# 3. 構建前端
Write-Host "構建前端應用..." -ForegroundColor Yellow
Set-Location frontend
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "前端構建失敗！" -ForegroundColor Red
    exit 1
}
Set-Location ..

# 4. 構建後端
Write-Host "構建後端應用..." -ForegroundColor Yellow
Set-Location backend
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "後端構建失敗！" -ForegroundColor Red
    exit 1
}
Set-Location ..

# 5. 複製後端文件
Write-Host "複製後端文件..." -ForegroundColor Yellow
Copy-Item "backend/dist" "$deployDir/backend/dist" -Recurse
Copy-Item "backend/node_modules" "$deployDir/backend/node_modules" -Recurse
Copy-Item "backend/package.json" "$deployDir/backend/"
Copy-Item "backend/package-lock.json" "$deployDir/backend/"
Copy-Item "backend/prisma" "$deployDir/backend/prisma" -Recurse

# 6. 複製前端文件
Write-Host "複製前端文件..." -ForegroundColor Yellow
Copy-Item "frontend/build" "$deployDir/frontend/build" -Recurse

# 7. 創建上傳目錄
New-Item -ItemType Directory -Path "$deployDir/backend/uploads" -Force

# 8. 創建啟動腳本
Write-Host "創建啟動腳本..." -ForegroundColor Yellow
$startScript = @"
@echo off
echo 啟動律師事務所管理系統...
cd /share/Container/lawfirm-app/backend
echo 當前目錄: %CD%
echo 檢查 Node.js 版本...
node --version
echo 啟動應用...
node dist/index.js
pause
"@
$startScript | Out-File -FilePath "$deployDir/start.bat" -Encoding ASCII

# 9. 創建安裝腳本
$installScript = @"
@echo off
echo 安裝 Node.js 依賴...
cd /share/Container/lawfirm-app/backend
npm install --production
echo 生成 Prisma 客戶端...
npx prisma generate
echo 執行資料庫遷移...
npx prisma migrate deploy
echo 安裝完成！
pause
"@
$installScript | Out-File -FilePath "$deployDir/install.bat" -Encoding ASCII

# 10. 創建部署說明
$readme = @"
# QNAP NAS 部署說明

## 部署步驟：

1. 將整個 qnap-deploy 資料夾上傳到 QNAP NAS 的 /share/Container/ 目錄
2. 在 NAS 上安裝 Node.js（如果還沒安裝）
3. 執行 install.bat 安裝依賴
4. 執行 start.bat 啟動應用

## 訪問地址：
- 前端：http://your-nas-ip:3000
- API 文檔：http://your-nas-ip:3000/api-docs

## 注意事項：
- 確保 NAS 防火牆開放 3000 端口
- 首次運行會自動創建資料庫
- 上傳文件會保存在 backend/uploads 目錄
"@
$readme | Out-File -FilePath "$deployDir/README.md" -Encoding UTF8

Write-Host "=== 部署文件準備完成！ ===" -ForegroundColor Green
Write-Host "部署目錄：$deployDir" -ForegroundColor Cyan
Write-Host "請將此目錄上傳到 QNAP NAS 的 /share/Container/ 目錄" -ForegroundColor Cyan
Write-Host "然後按照 README.md 的說明進行部署" -ForegroundColor Cyan