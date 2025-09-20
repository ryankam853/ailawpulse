# 姓名匹配組件說明文檔

## 功能說明
本組件實現了中英文姓名的智能匹配功能，支援模糊搜索和精確匹配。

## 匹配規則

### 中文姓名匹配規則
1. **基本要求**：
   - 使用模糊匹配
   - 只要輸入的字符包含在姓名中即可匹配

2. **具體邏輯**：
   ```typescript
   // 判斷是否為中文姓名（檢查是否包含中文字符）
   const isChineseName = /[\u4e00-\u9fa5]/.test(inputValue);
   
   if (isChineseName) {
     // 中文姓名匹配邏輯：直接使用 includes 進行模糊匹配
     return label.includes(inputValue);
   }
   ```

3. **匹配範例**：
   - 輸入 "王" → 匹配 "王小明"
   - 輸入 "小明" → 匹配 "王小明"
   - 輸入 "王小明" → 匹配 "王小明"

### 英文姓名匹配規則
1. **基本要求**：
   - 必須輸入到第二個空格之前
   - 第二個單字必須完全匹配
   - 最後一個單字允許部分比對

2. **具體邏輯**：
   ```typescript
   // 如果輸入不包含兩個單詞，不顯示任何結果
   if (inputWords.length < 2) {
     return false;
   }
   
   // 必須輸入到第二個空格之前
   const firstTwoWords = inputValue.split(' ').slice(0, 2).join(' ');
   const labelFirstTwoWords = labelWords.slice(0, 2).join(' ');
   
   // 第二個單字必須完全匹配
   if (inputWords[1] !== labelWords[1]) {
     return false;
   }
   
   // 最後一個單字允許部分比對
   if (inputWords.length > 2) {
     const lastInputWord = inputWords[inputWords.length - 1];
     const lastLabelWord = labelWords[labelWords.length - 1];
     return lastLabelWord.includes(lastInputWord);
   }
   
   return labelFirstTwoWords.startsWith(firstTwoWords);
   ```

3. **匹配範例**：
   - 輸入 "kam" → 不顯示結果
   - 輸入 "kam " → 不顯示結果
   - 輸入 "kam ka" → 顯示 "kam ka meng"
   - 輸入 "kam ka meng" → 顯示 "kam ka meng"
   - 輸入 "kam ka meng123" → 顯示 "kam ka meng123"

### 共同規則
1. **基本檢查**：
   - 輸入長度必須大於等於 2 個字符
   - 不區分大小寫
   - 忽略多餘的空格

2. **實現方式**：
   - 使用 `split(/\s+/)` 分割單詞，處理多個空格的情況
   - 將輸入值和標籤都轉換為小寫進行比對
   - 使用正則表達式判斷是否為中文姓名

## 完整代碼示例
```typescript
<Select
  showSearch
  placeholder="請輸入或選擇客戶"
  optionFilterProp="label"
  defaultOpen={false}
  open={clientNameInput.length >= 2}
  value={selectedClientId}
  filterOption={(input, option) => {
    if (!input || input.length < 2) return false;
    
    // 將輸入值和選項值都轉換為小寫
    const inputValue = input.toLowerCase();
    const label = String(option?.label).toLowerCase();
    
    // 分割輸入值為單詞
    const inputWords = inputValue.split(/\s+/);
    const labelWords = label.split(/\s+/);
    
    // 檢查輸入的單詞數量
    if (inputWords.length === 0) return false;
    
    // 判斷是否為中文姓名（檢查是否包含中文字符）
    const isChineseName = /[\u4e00-\u9fa5]/.test(inputValue);
    
    if (isChineseName) {
      // 中文姓名匹配邏輯：直接使用 includes 進行模糊匹配
      return label.includes(inputValue);
    } else {
      // 英文姓名匹配邏輯
      // 如果輸入不包含兩個單詞，不顯示任何結果
      if (inputWords.length < 2) {
        return false;
      }
      
      // 必須輸入到第二個空格之前
      const firstTwoWords = inputValue.split(' ').slice(0, 2).join(' ');
      const labelFirstTwoWords = labelWords.slice(0, 2).join(' ');
      
      // 第二個單字必須完全匹配
      if (inputWords[1] !== labelWords[1]) {
        return false;
      }
      
      // 最後一個單字允許部分比對
      if (inputWords.length > 2) {
        const lastInputWord = inputWords[inputWords.length - 1];
        const lastLabelWord = labelWords[labelWords.length - 1];
        return lastLabelWord.includes(lastInputWord);
      }
      
      return labelFirstTwoWords.startsWith(firstTwoWords);
    }
  }}
  onChange={(value) => {
    const selectedClient = clients.find(c => c.id === value);
    if (selectedClient) {
      setSelectedClientId(selectedClient.id);
      setClientNameInput(selectedClient.name);
      form.setFieldsValue({ clientId: selectedClient.id });
      setClientNameInput('');
    }
  }}
  onSearch={(value) => {
    setClientNameInput(value);
  }}
  onClear={() => {
    setSelectedClientId('');
    setClientNameInput('');
    form.setFieldsValue({ clientId: undefined });
  }}
  onBlur={() => {
    if (!selectedClientId) {
      setClientNameInput('');
    }
  }}
  allowClear
  notFoundContent={clientNameInput.length < 2 ? "請輸入至少2個字符" : "無匹配結果"}
>
  {clients.map(client => (
    <Select.Option key={client.id} value={client.id} label={client.name}>
      {client.name}
    </Select.Option>
  ))}
</Select>
```

## 使用說明
1. 組件使用 Ant Design 的 Select 組件
2. 支援中英文混合輸入
3. 中文姓名使用模糊匹配
4. 英文姓名使用嚴格匹配
5. 輸入長度必須大於等於 2 個字符

## 注意事項
1. 英文姓名必須輸入到第二個空格之前才會顯示結果
2. 中文姓名可以使用部分字符進行匹配
3. 不區分大小寫
4. 忽略多餘的空格 