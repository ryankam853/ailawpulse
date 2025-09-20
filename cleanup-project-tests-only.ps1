# 專案測試文件清理腳本（只處理專案本身的測試文件，排除node_modules）
Write-Host "🧹 開始清理專案測試文件..." -ForegroundColor Green

# 刪除之前錯誤移動的node_modules測試文件
Write-Host "🗑️ 刪除錯誤移動的node_modules測試文件..." -ForegroundColor Yellow
if (Test-Path "tests/frontend/node_modules") {
    Remove-Item "tests/frontend/node_modules" -Recurse -Force
    Write-Host "  ✅ 刪除: tests/frontend/node_modules" -ForegroundColor Green
}

# 創建正確的測試文件整理資料夾
$testFolder = "tests"
if (Test-Path $testFolder) {
    Remove-Item $testFolder -Recurse -Force
}
New-Item -ItemType Directory -Name $testFolder | Out-Null
Write-Host "✅ 重新創建tests資料夾" -ForegroundColor Green

# 1. 刪除臨時測試腳本
Write-Host "🗑️ 刪除臨時測試腳本..." -ForegroundColor Yellow
$tempTestFiles = @(
    "backend/test-simple.js",
    "backend/test-server.js", 
    "backend/test-optimizations.ts",
    "backend/test-financial-api-validation.js",
    "backend/test-performance-monitoring.js",
    "test-knowledge-api.js"
)

foreach ($file in $tempTestFiles) {
    if (Test-Path $file) {
        Remove-Item $file -Force
        Write-Host "  ✅ 刪除: $file" -ForegroundColor Green
    }
}

# 2. 刪除測試上傳文件
Write-Host "🗑️ 刪除測試上傳文件..." -ForegroundColor Yellow
if (Test-Path "backend/uploads") {
    $uploadTestFiles = Get-ChildItem -Path "backend/uploads" -Filter "test-*" -Recurse
    foreach ($file in $uploadTestFiles) {
        Remove-Item $file.FullName -Force
        Write-Host "  ✅ 刪除: $($file.Name)" -ForegroundColor Green
    }
}

# 3. 刪除前端測試頁面
Write-Host "🗑️ 刪除前端測試頁面..." -ForegroundColor Yellow
$frontendTestFiles = @(
    "frontend/src/pages/TestLogout.tsx",
    "frontend/src/pages/HolidayTest.tsx"
)

foreach ($file in $frontendTestFiles) {
    if (Test-Path $file) {
        Remove-Item $file -Force
        Write-Host "  ✅ 刪除: $file" -ForegroundColor Green
    }
}

# 4. 移動保留的專案測試文件到tests資料夾（只處理專案本身的文件）
Write-Host "📁 整理保留的專案測試文件..." -ForegroundColor Yellow

# 移動後端測試文件（排除node_modules）
$backendTestFiles = Get-ChildItem -Path "backend" -Filter "*test*" -Recurse | 
    Where-Object { 
        $_.FullName -notlike "*node_modules*" -and 
        $_.Name -notlike "test-*" -and
        $_.DirectoryName -notlike "*node_modules*"
    }

foreach ($file in $backendTestFiles) {
    $relativePath = $file.FullName.Replace((Get-Location).Path + "\", "")
    $targetPath = Join-Path $testFolder $relativePath
    $targetDir = Split-Path $targetPath -Parent
    
    if (!(Test-Path $targetDir)) {
        New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
    }
    
    Move-Item $file.FullName $targetPath -Force
    Write-Host "  ✅ 移動: $($file.Name)" -ForegroundColor Green
}

# 移動前端測試文件（排除node_modules）
$frontendTestFiles = Get-ChildItem -Path "frontend" -Filter "*test*" -Recurse | 
    Where-Object { 
        $_.FullName -notlike "*node_modules*" -and
        $_.DirectoryName -notlike "*node_modules*"
    }

foreach ($file in $frontendTestFiles) {
    $relativePath = $file.FullName.Replace((Get-Location).Path + "\", "")
    $targetPath = Join-Path $testFolder $relativePath
    $targetDir = Split-Path $targetPath -Parent
    
    if (!(Test-Path $targetDir)) {
        New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
    }
    
    Move-Item $file.FullName $targetPath -Force
    Write-Host "  ✅ 移動: $($file.Name)" -ForegroundColor Green
}

# 5. 統計清理結果
Write-Host "📊 清理完成統計:" -ForegroundColor Cyan
$remainingTestFiles = Get-ChildItem -Path $testFolder -Recurse -Filter "*test*" | 
    Where-Object { $_.FullName -notlike "*node_modules*" }
Write-Host "  📁 保留的專案測試文件: $($remainingTestFiles.Count) 個" -ForegroundColor Green
Write-Host "  📂 統一存放位置: $testFolder 資料夾" -ForegroundColor Green

Write-Host "🎉 專案測試文件清理完成！" -ForegroundColor Green
