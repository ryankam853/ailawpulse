# 律師事務所管理系統 - 部署指南

**版本**: v1.0.0  
**最後更新**: 2025-01-07  
**適用環境**: Windows, Linux, macOS, QNAP NAS

---

## 📋 目錄

1. [系統要求](#系統要求)
2. [本地開發環境部署](#本地開發環境部署)
3. [QNAP NAS 部署](#qnap-nas-部署)
4. [生產環境部署](#生產環境部署)
5. [Docker 容器化部署](#docker-容器化部署)
6. [環境配置](#環境配置)
7. [故障排除](#故障排除)
8. [維護指南](#維護指南)

---

## 💻 系統要求

### 最低要求
- **Node.js**: >= 18.0.0
- **npm**: >= 8.0.0
- **PostgreSQL**: >= 15.0
- **RAM**: 4GB
- **硬碟空間**: 10GB

### 推薦配置
- **Node.js**: >= 20.0.0
- **npm**: >= 10.0.0
- **PostgreSQL**: >= 16.0
- **RAM**: 8GB
- **硬碟空間**: 50GB
- **CPU**: 4核心以上

---

## 🏠 本地開發環境部署

### 1. 克隆專案
```bash
git clone <repository-url>
cd lawfirm3
```

### 2. 安裝依賴
```bash
# 安裝後端依賴
cd backend
npm install

# 安裝前端依賴
cd ../frontend
npm install
```

### 3. 配置環境變數
在 `backend` 目錄創建 `.env` 文件：
```env
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://username:password@localhost:5432/lawfirm
JWT_SECRET=your_development_jwt_secret_key
CORS_ORIGIN=http://localhost:3001
```

### 4. 設置資料庫
```bash
cd backend

# 生成 Prisma 客戶端
npx prisma generate

# 執行資料庫遷移
npx prisma migrate dev

# 可選：填充測試數據
npx prisma db seed
```

### 5. 啟動應用
```bash
# 啟動後端 (終端 1)
cd backend
npm run dev

# 啟動前端 (終端 2)
cd frontend
npm start
```

### 6. 訪問應用
- **前端應用**: http://localhost:3001
- **後端 API**: http://localhost:3000
- **API 文檔**: http://localhost:3000/api-docs

---

## 🗄️ QNAP NAS 部署

### 1. 準備工作

#### 檢查 QNAP NAS 環境
- 確保已安裝 Container Station
- 或安裝 Node.js 應用程式
- 確保有足夠的硬碟空間

#### 創建應用目錄
```bash
# 在 QNAP NAS 上創建目錄
mkdir -p /share/Container/lawfirm-app
cd /share/Container/lawfirm-app
```

### 2. 上傳專案文件

#### 方法一：使用 SCP
```bash
# 從本地電腦上傳
scp -r ./lawfirm3 admin@your-nas-ip:/share/Container/lawfirm-app/
```

#### 方法二：使用 File Station
1. 登入 QNAP NAS 管理界面
2. 打開 File Station
3. 導航到 `/share/Container/lawfirm-app/`
4. 上傳專案文件

### 3. 安裝依賴
```bash
# 在 QNAP NAS 上執行
cd /share/Container/lawfirm-app/lawfirm3

# 安裝後端依賴
cd backend
npm install --production

# 安裝前端依賴
cd ../frontend
npm install --production
```

### 4. 構建前端
```bash
cd frontend
npm run build
```

### 5. 配置生產環境
在 `backend` 目錄創建 `.env.production`：
```env
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://username:password@localhost:5432/lawfirm
JWT_SECRET=your_production_jwt_secret_key
CORS_ORIGIN=http://your-nas-ip:3001
```

### 6. 設置資料庫
```bash
cd backend

# 生成 Prisma 客戶端
npx prisma generate

# 執行生產遷移
npx prisma migrate deploy
```

### 7. 創建啟動腳本
創建 `start.sh`：
```bash
#!/bin/bash
cd /share/Container/lawfirm-app/lawfirm3/backend
npm start
```

設置執行權限：
```bash
chmod +x start.sh
```

### 8. 啟動應用
```bash
./start.sh
```

### 9. 設置開機自啟
在 QNAP NAS 的應用中心設置開機自啟動。

---

## 🌐 生產環境部署

### 1. 服務器準備

#### 系統更新
```bash
sudo apt update && sudo apt upgrade -y
```

#### 安裝 Node.js
```bash
# 使用 NodeSource 倉庫
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# 驗證安裝
node --version
npm --version
```

#### 安裝 PostgreSQL
```bash
sudo apt install postgresql postgresql-contrib -y
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### 2. 配置 PostgreSQL
```bash
# 切換到 postgres 用戶
sudo -u postgres psql

# 創建資料庫和用戶
CREATE DATABASE lawfirm;
CREATE USER lawfirm_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE lawfirm TO lawfirm_user;
\q
```

### 3. 部署應用
```bash
# 克隆專案
git clone <repository-url> /var/www/lawfirm
cd /var/www/lawfirm

# 安裝依賴
cd backend && npm install --production
cd ../frontend && npm install --production && npm run build

# 設置權限
sudo chown -R www-data:www-data /var/www/lawfirm
```

### 4. 配置環境變數
```bash
sudo nano /var/www/lawfirm/backend/.env.production
```

```env
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://lawfirm_user:your_password@localhost:5432/lawfirm
JWT_SECRET=your_very_secure_jwt_secret_key
CORS_ORIGIN=https://your-domain.com
```

### 5. 設置 Systemd 服務
創建服務文件：
```bash
sudo nano /etc/systemd/system/lawfirm.service
```

```ini
[Unit]
Description=Law Firm Management System
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/lawfirm/backend
ExecStart=/usr/bin/node dist/index.js
Restart=always
RestartSec=10
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

### 6. 啟動服務
```bash
sudo systemctl daemon-reload
sudo systemctl enable lawfirm
sudo systemctl start lawfirm
sudo systemctl status lawfirm
```

### 7. 配置 Nginx (可選)
```bash
sudo apt install nginx -y
sudo nano /etc/nginx/sites-available/lawfirm
```

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/lawfirm /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---

## 🐳 Docker 容器化部署

### 1. 創建 Dockerfile
在專案根目錄創建 `Dockerfile`：

```dockerfile
# 多階段構建
FROM node:18-alpine AS builder

# 設置工作目錄
WORKDIR /app

# 複製 package.json 文件
COPY package*.json ./
COPY backend/package*.json ./backend/
COPY frontend/package*.json ./frontend/

# 安裝依賴
RUN npm install
RUN cd backend && npm install
RUN cd frontend && npm install

# 複製源代碼
COPY . .

# 構建前端
RUN cd frontend && npm run build

# 構建後端
RUN cd backend && npm run build

# 生產環境
FROM node:18-alpine

WORKDIR /app

# 複製構建產物
COPY --from=builder /app/backend/dist ./backend/dist
COPY --from=builder /app/backend/node_modules ./backend/node_modules
COPY --from=builder /app/backend/package*.json ./backend/
COPY --from=builder /app/frontend/build ./frontend/build
COPY --from=builder /app/backend/prisma ./backend/prisma

# 創建上傳目錄
RUN mkdir -p /app/backend/uploads

# 暴露端口
EXPOSE 3000

# 啟動命令
CMD ["node", "backend/dist/index.js"]
```

### 2. 創建 docker-compose.yml
```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://lawfirm_user:password@db:5432/lawfirm
      - JWT_SECRET=your_jwt_secret
    depends_on:
      - db
    volumes:
      - ./uploads:/app/backend/uploads

  db:
    image: postgres:15
    environment:
      - POSTGRES_DB=lawfirm
      - POSTGRES_USER=lawfirm_user
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

volumes:
  postgres_data:
```

### 3. 構建和運行
```bash
# 構建鏡像
docker-compose build

# 啟動服務
docker-compose up -d

# 執行資料庫遷移
docker-compose exec app npx prisma migrate deploy

# 查看日誌
docker-compose logs -f
```

---

## ⚙️ 環境配置

### 開發環境 (.env)
```env
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://username:password@localhost:5432/lawfirm_dev
JWT_SECRET=dev_jwt_secret_key
CORS_ORIGIN=http://localhost:3001
LOG_LEVEL=debug
```

### 測試環境 (.env.test)
```env
NODE_ENV=test
PORT=3001
DATABASE_URL=postgresql://username:password@localhost:5432/lawfirm_test
JWT_SECRET=test_jwt_secret_key
CORS_ORIGIN=http://localhost:3002
LOG_LEVEL=info
```

### 生產環境 (.env.production)
```env
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://username:password@localhost:5432/lawfirm
JWT_SECRET=production_jwt_secret_key
CORS_ORIGIN=https://your-domain.com
LOG_LEVEL=warn
```

### 環境變數說明
| 變數名 | 描述 | 必需 | 默認值 |
|--------|------|------|--------|
| `NODE_ENV` | 運行環境 | 是 | development |
| `PORT` | 服務端口 | 否 | 3000 |
| `DATABASE_URL` | 資料庫連接字符串 | 是 | - |
| `JWT_SECRET` | JWT 密鑰 | 是 | - |
| `CORS_ORIGIN` | CORS 允許的源 | 否 | * |
| `LOG_LEVEL` | 日誌級別 | 否 | info |

---

## 🔧 故障排除

### 常見問題

#### 1. 資料庫連接失敗
```bash
# 檢查 PostgreSQL 服務狀態
sudo systemctl status postgresql

# 檢查連接
psql -h localhost -U username -d lawfirm

# 檢查防火牆
sudo ufw status
```

#### 2. 端口被佔用
```bash
# 檢查端口使用情況
netstat -tulpn | grep :3000

# 殺死進程
sudo kill -9 <PID>
```

#### 3. 權限問題
```bash
# 設置目錄權限
sudo chown -R $USER:$USER /var/www/lawfirm
sudo chmod -R 755 /var/www/lawfirm

# 設置上傳目錄權限
sudo chmod 777 /var/www/lawfirm/backend/uploads
```

#### 4. 內存不足
```bash
# 檢查內存使用
free -h

# 增加 swap 空間
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
```

#### 5. Node.js 版本問題
```bash
# 檢查 Node.js 版本
node --version

# 使用 nvm 管理版本
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 18
nvm use 18
```

### 日誌查看
```bash
# 查看應用日誌
tail -f /var/www/lawfirm/backend/logs/app.log

# 查看系統日誌
sudo journalctl -u lawfirm -f

# 查看 Docker 日誌
docker-compose logs -f app
```

---

## 🛠️ 維護指南

### 1. 定期備份

#### 資料庫備份
```bash
# 創建備份腳本
nano backup.sh
```

```bash
#!/bin/bash
BACKUP_DIR="/var/backups/lawfirm"
DATE=$(date +%Y%m%d_%H%M%S)

# 創建備份目錄
mkdir -p $BACKUP_DIR

# 備份資料庫
pg_dump -h localhost -U lawfirm_user lawfirm > $BACKUP_DIR/db_backup_$DATE.sql

# 備份上傳文件
tar -czf $BACKUP_DIR/uploads_backup_$DATE.tar.gz /var/www/lawfirm/backend/uploads

# 刪除舊備份 (保留30天)
find $BACKUP_DIR -name "*.sql" -mtime +30 -delete
find $BACKUP_DIR -name "*.tar.gz" -mtime +30 -delete
```

```bash
chmod +x backup.sh

# 設置定時任務
crontab -e
# 添加以下行 (每天凌晨2點備份)
0 2 * * * /var/www/lawfirm/backup.sh
```

#### 應用備份
```bash
# 備份應用代碼
tar -czf /var/backups/lawfirm/app_backup_$(date +%Y%m%d_%H%M%S).tar.gz /var/www/lawfirm
```

### 2. 性能監控

#### 系統監控
```bash
# 安裝監控工具
sudo apt install htop iotop nethogs -y

# 監控系統資源
htop
iotop
nethogs
```

#### 應用監控
```bash
# 查看應用狀態
sudo systemctl status lawfirm

# 查看資源使用
ps aux | grep node
```

### 3. 安全維護

#### 定期更新
```bash
# 更新系統
sudo apt update && sudo apt upgrade -y

# 更新 Node.js
nvm install node --latest-npm
nvm use node

# 更新依賴
cd /var/www/lawfirm/backend && npm update
cd /var/www/lawfirm/frontend && npm update
```

#### 安全檢查
```bash
# 檢查開放端口
sudo netstat -tulpn

# 檢查防火牆規則
sudo ufw status

# 檢查日誌中的異常
grep -i "error\|failed\|denied" /var/www/lawfirm/backend/logs/app.log
```

### 4. 版本更新

#### 更新流程
```bash
# 1. 備份當前版本
cp -r /var/www/lawfirm /var/www/lawfirm_backup_$(date +%Y%m%d)

# 2. 拉取最新代碼
cd /var/www/lawfirm
git pull origin main

# 3. 安裝新依賴
cd backend && npm install
cd ../frontend && npm install && npm run build

# 4. 執行資料庫遷移
npx prisma migrate deploy

# 5. 重啟服務
sudo systemctl restart lawfirm

# 6. 檢查服務狀態
sudo systemctl status lawfirm
```

#### 回滾流程
```bash
# 如果更新失敗，回滾到備份版本
sudo systemctl stop lawfirm
rm -rf /var/www/lawfirm
cp -r /var/www/lawfirm_backup_$(date +%Y%m%d) /var/www/lawfirm
sudo systemctl start lawfirm
```

---

## 📞 技術支持

### 聯繫方式
- **技術負責人**: [聯繫方式]
- **系統管理員**: [聯繫方式]
- **開發團隊**: [聯繫方式]

### 緊急聯繫
- **緊急電話**: [電話號碼]
- **緊急郵箱**: [郵箱地址]

### 文檔資源
- **技術文檔**: [文檔地址]
- **API 文檔**: [API 文檔地址]
- **用戶手冊**: [用戶手冊地址]

---

**© 2025 律師事務所管理系統開發團隊. 保留所有權利.** 