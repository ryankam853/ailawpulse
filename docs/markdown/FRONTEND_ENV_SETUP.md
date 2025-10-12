# 前端環境變數設定

本專案前端以 Vite 讀取 API Base URL，請在 `frontend/.env` 中設定：

```
VITE_API_BASE_URL=http://localhost:3000
```

範例檔（請自行建立）：`frontend/.env.example`

```
VITE_API_BASE_URL=http://localhost:3000
```

注意：
- 開發環境：後端默認端口為 3000，前端為 3001。
- 佈署/測試時請將 `VITE_API_BASE_URL` 指向後端實際 URL。

