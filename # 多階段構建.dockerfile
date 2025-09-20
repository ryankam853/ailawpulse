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

# 設置環境變數
ENV NODE_ENV=production
ENV PORT=3000

# 啟動命令
CMD ["node", "backend/dist/index.js"]