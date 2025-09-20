# 請假審批管理模組 - 歷史記錄功能

## 📋 功能概述

為請假審批管理模組新增了查看過去全部已批或拒絕的申請記錄功能，提供完整的請假申請歷史追蹤和管理能力。

## 🎯 新增功能

### 1. 標籤頁分離
- **待審批申請**：顯示當前待審批的請假申請
- **歷史記錄**：顯示所有歷史請假申請記錄

### 2. 歷史記錄篩選功能
- **請假狀態篩選**：待審批、已批准、已拒絕、已取消
- **請假類型篩選**：年假、病假、事假、產假、陪產假、喪假、其他
- **日期範圍篩選**：按申請時間範圍篩選
- **即時搜尋**：支持多條件組合篩選

### 3. 歷史記錄表格
- **申請人信息**：姓名和用戶名
- **請假類型**：帶顏色標籤的請假類型
- **請假時間**：開始日期、結束日期、總天數
- **申請狀態**：帶顏色標籤的狀態顯示
- **審批人**：顯示審批人員姓名
- **審批意見**：顯示審批意見或備註
- **申請時間**：顯示申請提交時間

### 4. 分頁功能
- 支持分頁瀏覽歷史記錄
- 可調整每頁顯示數量
- 顯示總記錄數和當前頁範圍

## 🔧 技術實現

### 前端實現

#### 狀態管理
```typescript
// 歷史記錄相關狀態
const [historyLoading, setHistoryLoading] = useState(false);
const [historyRequests, setHistoryRequests] = useState<LeaveRequest[]>([]);
const [historyPagination, setHistoryPagination] = useState({
  current: 1,
  pageSize: 10,
  total: 0
});
const [historyFilters, setHistoryFilters] = useState({
  status: '',
  leaveType: '',
  dateRange: null as any,
  searchText: ''
});
```

#### API 調用
```typescript
// 載入歷史記錄
const loadHistoryRequests = async (page = 1, filters = historyFilters) => {
  const params: any = {
    page,
    limit: historyPagination.pageSize
  };

  if (filters.status) {
    params.status = filters.status;
  }

  if (filters.leaveType) {
    params.leaveType = filters.leaveType;
  }

  if (filters.dateRange && filters.dateRange.length === 2) {
    params.startDate = filters.dateRange[0].format('YYYY-MM-DD');
    params.endDate = filters.dateRange[1].format('YYYY-MM-DD');
  }

  const response = await api.get('/leave-requests', { params });
  setHistoryRequests(response.data.leaveRequests);
  setHistoryPagination(prev => ({
    ...prev,
    current: page,
    total: response.data.total
  }));
};
```

#### 界面組件
```typescript
// 標籤頁結構
<Tabs defaultActiveKey="pending" onChange={(key) => {
  if (key === 'history') {
    loadHistoryRequests();
  }
}}>
  <TabPane tab="待審批申請" key="pending">
    {/* 待審批表格 */}
  </TabPane>
  <TabPane tab="歷史記錄" key="history">
    {/* 篩選器和歷史記錄表格 */}
  </TabPane>
</Tabs>
```

### 後端支持

#### 現有 API 端點
```
GET /api/leave-requests?page=1&limit=10&status=APPROVED&leaveType=ANNUAL_LEAVE&startDate=2025-01-01&endDate=2025-01-31
```

#### 支持的查詢參數
- `page`: 頁碼
- `limit`: 每頁記錄數
- `status`: 請假狀態篩選
- `leaveType`: 請假類型篩選
- `startDate`: 開始日期篩選
- `endDate`: 結束日期篩選
- `userId`: 用戶ID篩選

## 🎨 界面設計

### 1. 統計卡片
- 待審批申請數量
- 已批准申請數量
- 已拒絕申請數量
- 總申請數量

### 2. 標籤頁設計
- **待審批申請**：顯示待處理的申請，帶數量標記
- **歷史記錄**：顯示所有歷史記錄，支持篩選

### 3. 篩選器設計
- 灰色背景的篩選區域
- 並排的篩選控件
- 即時搜尋按鈕

### 4. 表格設計
- 清晰的列標題
- 顏色標籤顯示狀態和類型
- 響應式列寬
- 分頁控件

## 📊 功能特點

### 1. 完整的歷史追蹤
- 查看所有請假申請記錄
- 包含申請詳情和審批信息
- 支持按時間範圍篩選

### 2. 靈活的篩選功能
- 多條件組合篩選
- 即時篩選結果
- 支持清空篩選條件

### 3. 用戶友好的界面
- 直觀的標籤頁設計
- 清晰的數據展示
- 便捷的操作控件

### 4. 性能優化
- 分頁加載數據
- 按需載入歷史記錄
- 避免不必要的 API 調用

## 🔄 使用流程

### 1. 查看待審批申請
1. 進入請假審批管理頁面
2. 默認顯示「待審批申請」標籤
3. 查看待處理的請假申請
4. 點擊「審批」按鈕進行審批

### 2. 查看歷史記錄
1. 點擊「歷史記錄」標籤
2. 系統自動載入歷史記錄
3. 使用篩選器進行篩選
4. 瀏覽篩選結果

### 3. 篩選歷史記錄
1. 選擇請假狀態（可選）
2. 選擇請假類型（可選）
3. 選擇日期範圍（可選）
4. 點擊「搜尋」按鈕
5. 查看篩選結果

## ⚠️ 注意事項

### 1. 權限控制
- 只有管理員可以查看歷史記錄
- 普通用戶無法訪問此功能

### 2. 數據加載
- 歷史記錄按需載入
- 切換到歷史記錄標籤時自動載入
- 支持分頁瀏覽大量數據

### 3. 篩選性能
- 篩選條件會影響查詢性能
- 建議合理使用篩選條件
- 支持清空篩選條件重新載入

## 🎯 總結

新增的歷史記錄功能為請假審批管理模組提供了完整的數據追蹤能力，管理員可以：

1. **全面了解**：查看所有請假申請的歷史記錄
2. **靈活篩選**：根據多種條件篩選歷史記錄
3. **高效管理**：快速找到特定的請假申請記錄
4. **數據分析**：通過歷史記錄進行請假模式分析

這個功能大大提升了請假管理的效率和透明度，為管理員提供了更好的決策支持。 