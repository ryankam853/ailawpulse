import puppeteer from 'puppeteer';

interface WorkLog {
  id: string;
  title: string;
  content: string;
  workDate: string;
  hours: number;
  type: string;
  user?: {
    name: string;
  };
}

interface ExpenseRecord {
  id: string;
  type: string;
  amount: number;
  description: string;
  date: string;
  isFromReserve: boolean;
  isCommission: boolean;
  case?: {
    name: string;
    caseNumber: string;
    fileNumber: string;
  } | undefined;
  client?: {
    name: string;
    memberNumber: number;
  } | undefined;
  lawyer?: {
    name: string;
  } | undefined;
  intermediary?: {
    name: string;
  } | undefined;
  reserve?: {
    description: string | null;
    currentAmount: number;
  } | undefined;
  createdBy?: {
    name: string;
  } | undefined;
}

interface CaseInfo {
  name: string;
  fileNumber: string;
  caseNumber?: string;
  clientName: string;
}

export class PDFService {
  static async generateWorkLogsPDF(workLogs: WorkLog[], caseInfo?: CaseInfo): Promise<Uint8Array> {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    try {
      const page = await browser.newPage();
      
      // 設置頁面內容
      const htmlContent = this.generateWorkLogsHTML(workLogs, caseInfo);
      
      await page.setContent(htmlContent, {
        waitUntil: 'networkidle0'
      });

      // 生成 PDF
      const pdfBuffer = await page.pdf({
        format: 'A4',
        margin: {
          top: '20mm',
          right: '15mm',
          bottom: '20mm',
          left: '15mm'
        },
        printBackground: true,
        preferCSSPageSize: true
      });

      return pdfBuffer;
    } finally {
      await browser.close();
    }
  }

  static async generateFlowChartPDF(workLogs: WorkLog[], caseInfo?: CaseInfo): Promise<Uint8Array> {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    try {
      const page = await browser.newPage();
      
      // 只選擇訴訟程序類型的工作紀錄
      const litigationLogs = workLogs.filter(log => log.type === '訴訟程序');
      
      // 按日期升序排序（從舊到新）
      litigationLogs.sort((a, b) => new Date(a.workDate).getTime() - new Date(b.workDate).getTime());
      
      // 設置頁面內容
      const htmlContent = this.generateFlowChartHTML(litigationLogs, caseInfo);
      
      await page.setContent(htmlContent, {
        waitUntil: 'networkidle0'
      });

      // 生成 PDF
      const pdfBuffer = await page.pdf({
        format: 'A4',
        margin: {
          top: '20mm',
          right: '15mm',
          bottom: '20mm',
          left: '15mm'
        },
        printBackground: true,
        preferCSSPageSize: true
      });

      return pdfBuffer;
    } finally {
      await browser.close();
    }
  }

  static async generateExpenseRecordsPDF(expenseRecords: ExpenseRecord[], caseInfo?: CaseInfo): Promise<Uint8Array> {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    try {
      const page = await browser.newPage();
      
      // 設置頁面內容
      const htmlContent = this.generateExpenseRecordsHTML(expenseRecords, caseInfo);
      
      await page.setContent(htmlContent, {
        waitUntil: 'networkidle0'
      });

      // 生成 PDF
      const pdfBuffer = await page.pdf({
        format: 'A4',
        margin: {
          top: '20mm',
          right: '15mm',
          bottom: '20mm',
          left: '15mm'
        },
        printBackground: true,
        preferCSSPageSize: true
      });

      return pdfBuffer;
    } finally {
      await browser.close();
    }
  }

  private static generateWorkLogsHTML(workLogs: WorkLog[], caseInfo?: CaseInfo): string {
    const tableRows = workLogs.map(log => {
      const workDate = log.workDate ? new Date(log.workDate).toLocaleDateString('zh-TW') : '未設定';
      const hours = log.hours?.toString() || '0';
      const content = (log.content || '無內容').replace(/\n/g, '<br>');
      const type = log.type || '一般';
      const recorder = log.user?.name || '未設定';
      
      return `
        <tr>
          <td class="date-col">${workDate}</td>
          <td class="hours-col">${hours}</td>
          <td class="content-col">${content}</td>
          <td class="type-col">${type}</td>
          <td class="recorder-col">${recorder}</td>
        </tr>
      `;
    }).join('');

    return `
      <!DOCTYPE html>
      <html lang="zh-TW">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>工作紀錄報表</title>
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;700&display=swap" rel="stylesheet">
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            font-family: 'Noto Sans TC', 'Microsoft YaHei', '微軟雅黑', SimSun, sans-serif;
            font-size: 12px;
            line-height: 1.4;
            color: #333;
            background: white;
            padding: 20px;
          }
          
          .header {
            text-align: center;
            font-size: 20px;
            font-weight: 700;
            margin-bottom: 30px;
            color: #1890ff;
            padding: 15px 0;
            border-bottom: 2px solid #f0f0f0;
          }
          
          .container {
            max-width: 100%;
            margin: 0 auto;
          }

          .case-info {
            background-color: #f8f9fa;
            border: 1px solid #e9ecef;
            border-radius: 6px;
            padding: 20px;
            margin-bottom: 20px;
          }

          .case-info-item {
            margin-bottom: 8px;
            font-size: 14px;
            line-height: 1.5;
          }

          .case-info-item:last-child {
            margin-bottom: 0;
          }
          
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
            font-size: 11px;
            background: white;
          }
          
          th, td {
            border: 1px solid #d9d9d9;
            padding: 10px 8px;
            text-align: left;
            vertical-align: top;
            word-wrap: break-word;
          }
          
          th {
            background-color: #fafafa;
            font-weight: 700;
            font-size: 12px;
            color: #262626;
            text-align: center;
          }
          
          tr:nth-child(even) {
            background-color: #f9f9f9;
          }
          
          .date-col {
            width: 12%;
            text-align: center;
          }
          
          .hours-col {
            width: 8%;
            text-align: center;
          }
          
          .content-col {
            width: 50%;
            max-width: 0;
            word-break: break-all;
          }
          
          .type-col {
            width: 15%;
            text-align: center;
          }

          .recorder-col {
            width: 15%;
            text-align: center;
          }

          .footer {
            margin-top: 30px;
            text-align: center;
            font-size: 10px;
            color: #999;
            padding: 15px 0;
            border-top: 1px solid #f0f0f0;
          }

          @media print {
            body {
              padding: 10px;
            }
            
            .header {
              font-size: 18px;
              margin-bottom: 20px;
            }
            
            table {
              font-size: 10px;
            }
            
            th {
              font-size: 11px;
            }
          }
        </style>
      </head>
      <body>
        <div class="container">
          ${caseInfo ? `
          <div class="case-info">
            <div class="case-info-item"><strong>案件名稱：</strong>${caseInfo.name}</div>
            <div class="case-info-item"><strong>檔案編號：</strong>${caseInfo.fileNumber}</div>
            <div class="case-info-item"><strong>客戶姓名：</strong>${caseInfo.clientName}</div>
          </div>
          ` : ''}
          <div class="header">工作紀錄報表</div>
          <table>
            <thead>
              <tr>
                <th class="date-col">日期</th>
                <th class="hours-col">時數</th>
                <th class="content-col">工作內容</th>
                <th class="type-col">類型</th>
                <th class="recorder-col">記錄人員</th>
              </tr>
            </thead>
            <tbody>
              ${tableRows}
            </tbody>
          </table>
          <div class="footer">
            生成時間：${new Date().toLocaleString('zh-TW')} | 總計 ${workLogs.length} 筆記錄
          </div>
        </div>
      </body>
      </html>
    `;
  }

  private static generateFlowChartHTML(workLogs: WorkLog[], caseInfo?: CaseInfo): string {
    const flowChartItems = workLogs.map((log, index) => {
      const workDate = log.workDate ? new Date(log.workDate).toLocaleDateString('zh-TW') : '未設定';
      const content = (log.content || '無內容').replace(/\n/g, '<br>');
      const recorder = log.user?.name || '未設定';
      
      return `
        <div class="timeline-item">
          <div class="timeline-left">
            <div class="timeline-date">${workDate}</div>
            <div class="timeline-number">${index + 1}</div>
          </div>
          <div class="timeline-content">
            <div class="timeline-title">${log.title}</div>
            <div class="timeline-text">${content}</div>
            <div class="timeline-recorder">記錄人：${recorder}</div>
          </div>
        </div>
      `;
    }).join('');

    return `
      <!DOCTYPE html>
      <html lang="zh-TW">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>案件進程流程圖</title>
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;600;700&display=swap" rel="stylesheet">
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            font-family: 'Noto Sans TC', 'Microsoft YaHei', '微軟雅黑', SimSun, sans-serif;
            font-size: 12px;
            line-height: 1.5;
            color: #333;
            background: white;
            padding: 30px;
          }
          
          .header {
            text-align: center;
            font-size: 24px;
            font-weight: 700;
            margin-bottom: 25px;
            color: #1890ff;
            padding-bottom: 15px;
            border-bottom: 2px solid #f0f0f0;
          }

          .case-info {
            background-color: #f8f9fa;
            border: 1px solid #e9ecef;
            border-radius: 8px;
            padding: 20px;
            margin-bottom: 25px;
            display: flex;
            justify-content: space-around;
            text-align: center;
          }

          .case-info-item {
            font-size: 14px;
            line-height: 1.6;
          }

          .case-info-item strong {
            color: #1890ff;
            display: block;
            margin-bottom: 4px;
          }

          .flow-description {
            text-align: center;
            margin: 20px 0;
            padding: 12px;
            background: #f8f9fa;
            border-radius: 6px;
            font-size: 12px;
            color: #666;
          }

          .timeline-container {
            position: relative;
            padding: 20px 0;
          }

          .timeline-item {
            display: flex;
            margin-bottom: 25px;
            page-break-inside: avoid;
          }

          .timeline-item:last-child {
            margin-bottom: 0;
          }

          .timeline-left {
            width: 120px;
            display: flex;
            flex-direction: column;
            align-items: center;
            margin-right: 20px;
            position: relative;
          }

          .timeline-date {
            font-size: 11px;
            color: #666;
            background: #f5f5f5;
            padding: 4px 8px;
            border-radius: 12px;
            border: 1px solid #e8e8e8;
            margin-bottom: 8px;
            white-space: nowrap;
          }

          .timeline-number {
            width: 28px;
            height: 28px;
            border-radius: 50%;
            background: #1890ff;
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 600;
            font-size: 12px;
            border: 2px solid white;
            box-shadow: 0 2px 4px rgba(0,0,0,0.15);
            position: relative;
            z-index: 2;
          }

          .timeline-number::after {
            content: '';
            position: absolute;
            top: 35px;
            left: 50%;
            transform: translateX(-50%);
            width: 2px;
            height: 40px;
            background: #d9d9d9;
            z-index: 1;
          }

          .timeline-item:last-child .timeline-number::after {
            display: none;
          }

          .timeline-content {
            flex: 1;
            background: white;
            border: 1px solid #e8e8e8;
            border-radius: 8px;
            padding: 16px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.08);
          }

          .timeline-title {
            font-size: 16px;
            font-weight: 600;
            color: #1890ff;
            margin-bottom: 12px;
            line-height: 1.4;
          }

          .timeline-text {
            font-size: 13px;
            color: #333;
            line-height: 1.6;
            margin-bottom: 12px;
          }

          .timeline-recorder {
            font-size: 11px;
            color: #999;
            text-align: right;
            font-style: italic;
          }

          .footer {
            margin-top: 30px;
            text-align: center;
            font-size: 10px;
            color: #999;
            padding: 15px 0;
            border-top: 1px solid #f0f0f0;
          }

          .no-data {
            text-align: center;
            color: #999;
            font-size: 14px;
            padding: 40px 0;
          }

          @media print {
            body {
              padding: 20px;
            }
            
            .header {
              font-size: 20px;
              margin-bottom: 20px;
            }
            
            .timeline-item {
              margin-bottom: 20px;
            }
            
            .timeline-content {
              padding: 12px;
            }
            
            .timeline-title {
              font-size: 14px;
            }
            
            .timeline-text {
              font-size: 12px;
            }
          }
        </style>
      </head>
      <body>
        ${caseInfo ? `
        <div class="case-info">
          <div class="case-info-item">
            <strong>案件名稱</strong>
            ${caseInfo.name}
          </div>
          <div class="case-info-item">
            <strong>檔案編號</strong>
            ${caseInfo.fileNumber}
          </div>
          <div class="case-info-item">
            <strong>客戶姓名</strong>
            ${caseInfo.clientName}
          </div>
        </div>
        ` : ''}
        
        <div class="header">訴訟程序流程圖</div>
        
        <div class="flow-description">
          <span>按時間順序顯示訴訟程序流程，序號表示執行順序</span>
        </div>
        
        ${workLogs.length > 0 ? `
        <div class="timeline-container">
          ${flowChartItems}
        </div>
        ` : '<div class="no-data">沒有訴訟程序記錄</div>'}
        
        <div class="footer">
          生成時間：${new Date().toLocaleString('zh-TW')} | 共 ${workLogs.length} 項訴訟程序記錄
        </div>
      </body>
      </html>
    `;
  }

  private static generateExpenseRecordsHTML(expenseRecords: ExpenseRecord[], caseInfo?: CaseInfo): string {
    const tableRows = expenseRecords.map(record => {
      const date = record.date ? new Date(record.date).toLocaleDateString('zh-TW') : '未設定';
      const amount = record.amount?.toString() || '0';
      const description = (record.description || '無內容').replace(/\n/g, '<br>');
      const type = record.type || '一般';
      const recorder = record.createdBy?.name || '未設定';
      
      return `
        <tr>
          <td class="date-col">${date}</td>
          <td class="amount-col">${amount}</td>
          <td class="description-col">${description}</td>
          <td class="type-col">${type}</td>
          <td class="recorder-col">${recorder}</td>
        </tr>
      `;
    }).join('');

    return `
      <!DOCTYPE html>
      <html lang="zh-TW">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>支出記錄報表</title>
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;700&display=swap" rel="stylesheet">
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            font-family: 'Noto Sans TC', 'Microsoft YaHei', '微軟雅黑', SimSun, sans-serif;
            font-size: 12px;
            line-height: 1.4;
            color: #333;
            background: white;
            padding: 20px;
          }
          
          .header {
            text-align: center;
            font-size: 20px;
            font-weight: 700;
            margin-bottom: 30px;
            color: #1890ff;
            padding: 15px 0;
            border-bottom: 2px solid #f0f0f0;
          }
          
          .container {
            max-width: 100%;
            margin: 0 auto;
          }

          .case-info {
            background-color: #f8f9fa;
            border: 1px solid #e9ecef;
            border-radius: 6px;
            padding: 20px;
            margin-bottom: 20px;
          }

          .case-info-item {
            margin-bottom: 8px;
            font-size: 14px;
            line-height: 1.5;
          }

          .case-info-item:last-child {
            margin-bottom: 0;
          }
          
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
            font-size: 11px;
            background: white;
          }
          
          th, td {
            border: 1px solid #d9d9d9;
            padding: 10px 8px;
            text-align: left;
            vertical-align: top;
            word-wrap: break-word;
          }
          
          th {
            background-color: #fafafa;
            font-weight: 700;
            font-size: 12px;
            color: #262626;
            text-align: center;
          }
          
          tr:nth-child(even) {
            background-color: #f9f9f9;
          }
          
          .date-col {
            width: 12%;
            text-align: center;
          }
          
          .amount-col {
            width: 8%;
            text-align: center;
          }
          
          .description-col {
            width: 50%;
            max-width: 0;
            word-break: break-all;
          }
          
          .type-col {
            width: 15%;
            text-align: center;
          }

          .recorder-col {
            width: 15%;
            text-align: center;
          }

          .footer {
            margin-top: 30px;
            text-align: center;
            font-size: 10px;
            color: #999;
            padding: 15px 0;
            border-top: 1px solid #f0f0f0;
          }

          @media print {
            body {
              padding: 10px;
            }
            
            .header {
              font-size: 18px;
              margin-bottom: 20px;
            }
            
            table {
              font-size: 10px;
            }
            
            th {
              font-size: 11px;
            }
          }
        </style>
      </head>
      <body>
        <div class="container">
          ${caseInfo ? `
          <div class="case-info">
            <div class="case-info-item"><strong>案件名稱：</strong>${caseInfo.name}</div>
            <div class="case-info-item"><strong>檔案編號：</strong>${caseInfo.fileNumber}</div>
            <div class="case-info-item"><strong>客戶姓名：</strong>${caseInfo.clientName}</div>
          </div>
          ` : ''}
          <div class="header">支出記錄報表</div>
          <table>
            <thead>
              <tr>
                <th class="date-col">日期</th>
                <th class="amount-col">金額</th>
                <th class="description-col">描述</th>
                <th class="type-col">類型</th>
                <th class="recorder-col">記錄人員</th>
              </tr>
            </thead>
            <tbody>
              ${tableRows}
            </tbody>
          </table>
          <div class="footer">
            生成時間：${new Date().toLocaleString('zh-TW')} | 總計 ${expenseRecords.length} 筆記錄
          </div>
        </div>
      </body>
      </html>
    `;
  }
} 