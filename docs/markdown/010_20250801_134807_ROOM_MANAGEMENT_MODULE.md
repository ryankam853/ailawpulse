# 會議室管理模組 - 完整實現文檔

## 📋 模組概覽

會議室管理模組是一個完整的會議室資源管理系統，提供會議室管理、預約管理、維護管理等功能。該模組與現有的律師事務所管理系統完美整合，支持案件和客戶關聯。

## 🏗️ 系統架構

### 數據庫模型

#### 1. 會議室模型 (Room)
```sql
model Room {
  id                String           @id @default(uuid())
  name              String           @unique
  description       String?
  capacity          Int
  roomType          RoomType         @default(CONFERENCE)
  status            RoomStatus       @default(ACTIVE)
  location          String?
  floor             String?
  building          String?
  equipment         String[]         // 設備列表
  amenities         String[]         // 設施列表
  hourlyRate        Float?           // 每小時費用
  isBookable        Boolean          @default(true)
  isActive          Boolean          @default(true)
  createdById       String?
  updatedById       String?
  createdAt         DateTime         @default(now())
  updatedAt         DateTime         @updatedAt
  bookings          RoomBooking[]
  maintenance       RoomMaintenance[]
  createdBy         User?            @relation("RoomCreatedBy", fields: [createdById], references: [id])
  updatedBy         User?            @relation("RoomUpdatedBy", fields: [updatedById], references: [id])
}
```

#### 2. 會議室預約模型 (RoomBooking)
```sql
model RoomBooking {
  id                String           @id @default(uuid())
  roomId            String
  title             String
  description       String?
  startTime         DateTime
  endTime           DateTime
  bookingType       BookingType      @default(MEETING)
  status            BookingStatus    @default(CONFIRMED)
  priority          BookingPriority  @default(MEDIUM)
  attendees         Int?
  externalAttendees String[]         // 外部參與者
  notes             String?
  caseId            String?
  clientId          String?
  createdById       String
  updatedById       String?
  createdAt         DateTime         @default(now())
  updatedAt         DateTime         @updatedAt
  room              Room             @relation(fields: [roomId], references: [id])
  case              Case?            @relation(fields: [caseId], references: [id])
  client            Client?          @relation(fields: [clientId], references: [id])
  createdBy         User             @relation("BookingCreatedBy", fields: [createdById], references: [id])
  updatedBy         User?            @relation("BookingUpdatedBy", fields: [updatedById], references: [id])
  participants      User[]           @relation("BookingParticipants")
}
```

#### 3. 會議室維護模型 (RoomMaintenance)
```sql
model RoomMaintenance {
  id                String              @id @default(uuid())
  roomId            String
  maintenanceType   MaintenanceType     @default(ROUTINE)
  title             String
  description       String?
  startDate         DateTime
  endDate           DateTime
  status            MaintenanceStatus   @default(SCHEDULED)
  cost              Float?
  contractor        String?
  contactInfo       String?
  notes             String?
  createdById       String?
  updatedById       String?
  createdAt         DateTime            @default(now())
  updatedAt         DateTime            @updatedAt
  room              Room                @relation(fields: [roomId], references: [id])
  createdBy         User?               @relation("MaintenanceCreatedBy", fields: [createdById], references: [id])
  updatedBy         User?               @relation("MaintenanceUpdatedBy", fields: [updatedById], references: [id])
}
```

### 枚舉類型

#### 會議室類型 (RoomType)
- `CONFERENCE` - 會議室
- `INTERVIEW` - 面談室
- `TRAINING` - 培訓室
- `COURT_ROOM` - 模擬法庭
- `MEDIATION` - 調解室
- `LIBRARY` - 圖書室
- `LOUNGE` - 休息室
- `OTHER` - 其他

#### 會議室狀態 (RoomStatus)
- `ACTIVE` - 可用
- `INACTIVE` - 停用
- `MAINTENANCE` - 維護中
- `RESERVED` - 預留

#### 預約類型 (BookingType)
- `MEETING` - 會議
- `INTERVIEW` - 面談
- `TRAINING` - 培訓
- `COURT_HEARING` - 法庭聽證
- `CLIENT_CONSULTATION` - 客戶諮詢
- `MEDIATION` - 調解
- `OTHER` - 其他

#### 預約狀態 (BookingStatus)
- `PENDING` - 待確認
- `CONFIRMED` - 已確認
- `CANCELLED` - 已取消
- `COMPLETED` - 已完成
- `NO_SHOW` - 未出席

#### 維護類型 (MaintenanceType)
- `ROUTINE` - 例行維護
- `REPAIR` - 維修
- `UPGRADE` - 升級
- `CLEANING` - 清潔
- `INSPECTION` - 檢查
- `EMERGENCY` - 緊急

## 🔧 後端實現

### 控制器層

#### 1. 會議室控制器 (roomController.ts)
- `createRoom` - 創建會議室
- `getRooms` - 獲取會議室列表
- `getRoomById` - 獲取會議室詳情
- `updateRoom` - 更新會議室
- `deleteRoom` - 刪除會議室
- `getAvailableRooms` - 獲取可用會議室

#### 2. 會議室預約控制器 (roomBookingController.ts)
- `createRoomBooking` - 創建預約
- `getRoomBookings` - 獲取預約列表
- `getRoomBookingById` - 獲取預約詳情
- `updateRoomBooking` - 更新預約
- `deleteRoomBooking` - 刪除預約
- `getRoomBookingCalendar` - 獲取日曆視圖

#### 3. 會議室維護控制器 (roomMaintenanceController.ts)
- `createRoomMaintenance` - 創建維護記錄
- `getRoomMaintenance` - 獲取維護列表
- `getRoomMaintenanceById` - 獲取維護詳情
- `updateRoomMaintenance` - 更新維護記錄
- `deleteRoomMaintenance` - 刪除維護記錄
- `getRoomMaintenanceStats` - 獲取維護統計

### 路由層

#### 會議室管理路由
```
POST   /api/rooms              # 創建會議室
GET    /api/rooms              # 獲取會議室列表
GET    /api/rooms/available    # 獲取可用會議室
GET    /api/rooms/:id          # 獲取會議室詳情
PUT    /api/rooms/:id          # 更新會議室
DELETE /api/rooms/:id          # 刪除會議室
```

#### 會議室預約路由
```
POST   /api/room-bookings              # 創建預約
GET    /api/room-bookings              # 獲取預約列表
GET    /api/room-bookings/calendar     # 獲取日曆視圖
GET    /api/room-bookings/:id          # 獲取預約詳情
PUT    /api/room-bookings/:id          # 更新預約
DELETE /api/room-bookings/:id          # 刪除預約
```

#### 會議室維護路由
```
POST   /api/room-maintenance           # 創建維護記錄
GET    /api/room-maintenance           # 獲取維護列表
GET    /api/room-maintenance/stats     # 獲取維護統計
GET    /api/room-maintenance/:id       # 獲取維護詳情
PUT    /api/room-maintenance/:id       # 更新維護記錄
DELETE /api/room-maintenance/:id       # 刪除維護記錄
```

## 🎨 前端實現

### 頁面組件

#### 1. 會議室管理頁面 (RoomManagement.tsx)
- **功能**: 會議室 CRUD 操作
- **特色**: 
  - 統計信息展示
  - 高級搜索和篩選
  - 會議室狀態管理
  - 設備和設施管理

#### 2. 會議室預約頁面 (RoomBooking.tsx)
- **功能**: 預約 CRUD 操作
- **特色**:
  - 時間衝突檢查
  - 預約狀態管理
  - 參與者管理
  - 日曆視圖支持

### 核心功能

#### 1. 會議室管理
- ✅ 會議室創建、編輯、刪除
- ✅ 會議室狀態管理（可用、停用、維護中）
- ✅ 設備和設施配置
- ✅ 容量和費用設置
- ✅ 會議室類型分類

#### 2. 預約管理
- ✅ 預約創建和編輯
- ✅ 時間衝突自動檢查
- ✅ 預約狀態管理
- ✅ 參與者管理
- ✅ 外部參與者支持
- ✅ 案件和客戶關聯

#### 3. 維護管理
- ✅ 維護記錄創建
- ✅ 維護時間衝突檢查
- ✅ 維護狀態管理
- ✅ 承包商信息管理
- ✅ 維護成本追蹤

#### 4. 智能功能
- ✅ 可用會議室查詢
- ✅ 預約衝突檢測
- ✅ 維護時間衝突檢測
- ✅ 會議室狀態自動更新
- ✅ 統計信息展示

## 🔐 安全與權限

### 權限控制
- 所有會議室管理功能需要用戶認證
- 支持基於角色的訪問控制
- 操作日誌完整記錄

### 數據驗證
- 會議室名稱唯一性檢查
- 時間衝突驗證
- 必填字段驗證
- 數據完整性檢查

## 📊 統計與分析

### 會議室統計
- 總會議室數量
- 可用會議室數量
- 維護中會議室數量
- 可預約會議室數量

### 預約統計
- 總預約數量
- 已確認預約數量
- 待確認預約數量
- 已完成預約數量

### 維護統計
- 總維護記錄數量
- 已完成維護數量
- 進行中維護數量
- 維護成本統計

## 🔄 業務流程

### 會議室預約流程
1. **查詢可用會議室** - 根據時間和需求查詢
2. **創建預約** - 填寫預約信息
3. **衝突檢查** - 自動檢查時間衝突
4. **確認預約** - 確認預約狀態
5. **通知參與者** - 發送預約通知

### 維護管理流程
1. **安排維護** - 創建維護記錄
2. **衝突檢查** - 檢查與預約的衝突
3. **更新狀態** - 自動更新會議室狀態
4. **完成維護** - 更新維護狀態
5. **恢復可用** - 自動恢復會議室可用狀態

## 🚀 部署與使用

### 安裝步驟
1. **數據庫遷移**
   ```bash
   cd backend
   npx prisma migrate dev --name add_room_management
   ```

2. **生成 Prisma 客戶端**
   ```bash
   npx prisma generate
   ```

3. **重啟後端服務**
   ```bash
   npm run dev
   ```

### 使用指南
1. **會議室管理**
   - 訪問 `/rooms` 頁面
   - 創建和管理會議室
   - 配置設備和設施

2. **預約管理**
   - 訪問 `/room-bookings` 頁面
   - 創建和管理預約
   - 查看日曆視圖

3. **維護管理**
   - 通過 API 管理維護記錄
   - 查看維護統計

## 🧪 測試

### 測試腳本
- 位置: `backend/src/scripts/testRoomManagement.ts`
- 功能: 測試會議室管理的核心功能
- 執行: `npx ts-node src/scripts/testRoomManagement.ts`

### 測試覆蓋
- ✅ 會議室 CRUD 操作
- ✅ 預約 CRUD 操作
- ✅ 維護 CRUD 操作
- ✅ 衝突檢查功能
- ✅ 統計查詢功能

## 📈 未來擴展

### 計劃功能
- [ ] 日曆視圖界面
- [ ] 預約通知系統
- [ ] 會議室使用率分析
- [ ] 移動端支持
- [ ] 第三方日曆集成
- [ ] 自動化維護提醒

### 技術優化
- [ ] 緩存優化
- [ ] 查詢性能優化
- [ ] 實時通知
- [ ] 批量操作支持

## 📝 更新日誌

### v1.0.0 (2025-01-07)
- ✅ 完整的會議室管理功能
- ✅ 預約管理系統
- ✅ 維護管理系統
- ✅ 衝突檢查機制
- ✅ 統計信息展示
- ✅ 前端用戶界面
- ✅ API 接口實現

---

**© 2025 律師事務所管理系統開發團隊. 保留所有權利.** 