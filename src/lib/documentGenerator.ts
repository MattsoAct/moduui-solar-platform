// Document Generation Service
// This service generates PDF documents like investment certificates, member certificates, etc.

import { formatCurrency, formatDate } from '@/utils/format'

export interface MemberCertificateData {
  memberNumber: string
  name: string
  joinDate: Date
  issuedDate: Date
  cooperativeName: string
}

export interface InvestmentCertificateData {
  certificateNumber: string
  memberName: string
  memberNumber: string
  projectName: string
  projectLocation: string
  investmentAmount: number
  investmentDate: Date
  expectedReturnRate: number
  investmentPeriod: number
  issuedDate: Date
}

export interface DividendStatementData {
  memberName: string
  memberNumber: string
  period: string
  dividendAmount: number
  taxAmount: number
  netAmount: number
  paymentDate: Date
  investments: {
    projectName: string
    investmentAmount: number
    dividendAmount: number
  }[]
}

class DocumentGenerator {
  // Generate Member Certificate HTML
  generateMemberCertificateHTML(data: MemberCertificateData): string {
    return `
<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>조합원증</title>
    <style>
        @page {
            size: A4;
            margin: 2cm;
        }
        
        body {
            font-family: 'Noto Sans KR', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            margin: 0;
            padding: 0;
        }
        
        .certificate {
            max-width: 800px;
            margin: 0 auto;
            padding: 40px;
            border: 3px solid #00B4D8;
            border-radius: 10px;
            background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
            position: relative;
        }
        
        .certificate::before {
            content: '';
            position: absolute;
            top: 20px;
            left: 20px;
            right: 20px;
            bottom: 20px;
            border: 1px solid #00B4D8;
            border-radius: 5px;
            pointer-events: none;
        }
        
        .header {
            text-align: center;
            margin-bottom: 40px;
            position: relative;
            z-index: 1;
        }
        
        .logo {
            width: 80px;
            height: 80px;
            background: linear-gradient(135deg, #00B4D8, #06D6A0);
            border-radius: 50%;
            margin: 0 auto 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 24px;
            font-weight: bold;
        }
        
        .title {
            font-size: 36px;
            font-weight: bold;
            color: #00B4D8;
            margin-bottom: 10px;
            letter-spacing: 2px;
        }
        
        .subtitle {
            font-size: 18px;
            color: #666;
            margin-bottom: 20px;
        }
        
        .content {
            background: white;
            padding: 30px;
            border-radius: 8px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            margin-bottom: 30px;
        }
        
        .field-group {
            display: flex;
            justify-content: space-between;
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 1px solid #eee;
        }
        
        .field-group:last-child {
            border-bottom: none;
            margin-bottom: 0;
        }
        
        .field-label {
            font-weight: bold;
            color: #555;
            width: 150px;
        }
        
        .field-value {
            flex: 1;
            color: #333;
            font-weight: 500;
        }
        
        .footer {
            text-align: center;
            margin-top: 40px;
        }
        
        .issue-date {
            font-size: 16px;
            color: #666;
            margin-bottom: 20px;
        }
        
        .signature-area {
            margin-top: 30px;
        }
        
        .signature-line {
            border-bottom: 2px solid #333;
            width: 200px;
            margin: 0 auto 10px;
            height: 40px;
        }
        
        .signature-label {
            font-size: 14px;
            color: #666;
        }
        
        .watermark {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) rotate(-45deg);
            font-size: 120px;
            color: rgba(0, 180, 216, 0.05);
            font-weight: bold;
            pointer-events: none;
            z-index: 0;
        }
    </style>
</head>
<body>
    <div class="certificate">
        <div class="watermark">모두의 태양광</div>
        
        <div class="header">
            <div class="logo">⚡</div>
            <h1 class="title">조합원증</h1>
            <p class="subtitle">${data.cooperativeName}</p>
        </div>
        
        <div class="content">
            <div class="field-group">
                <span class="field-label">조합원 번호</span>
                <span class="field-value">${data.memberNumber}</span>
            </div>
            
            <div class="field-group">
                <span class="field-label">성명</span>
                <span class="field-value">${data.name}</span>
            </div>
            
            <div class="field-group">
                <span class="field-label">가입일</span>
                <span class="field-value">${formatDate(data.joinDate)}</span>
            </div>
            
            <div class="field-group">
                <span class="field-label">발급일</span>
                <span class="field-value">${formatDate(data.issuedDate)}</span>
            </div>
        </div>
        
        <div class="footer">
            <p class="issue-date">${formatDate(data.issuedDate)}</p>
            
            <div class="signature-area">
                <div class="signature-line"></div>
                <p class="signature-label">${data.cooperativeName} 이사장</p>
            </div>
        </div>
    </div>
</body>
</html>
    `
  }

  // Generate Investment Certificate HTML
  generateInvestmentCertificateHTML(data: InvestmentCertificateData): string {
    return `
<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>투자증서</title>
    <style>
        @page {
            size: A4;
            margin: 2cm;
        }
        
        body {
            font-family: 'Noto Sans KR', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            margin: 0;
            padding: 0;
        }
        
        .certificate {
            max-width: 800px;
            margin: 0 auto;
            padding: 40px;
            border: 3px solid #06D6A0;
            border-radius: 10px;
            background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
            position: relative;
        }
        
        .certificate::before {
            content: '';
            position: absolute;
            top: 20px;
            left: 20px;
            right: 20px;
            bottom: 20px;
            border: 1px solid #06D6A0;
            border-radius: 5px;
            pointer-events: none;
        }
        
        .header {
            text-align: center;
            margin-bottom: 40px;
            position: relative;
            z-index: 1;
        }
        
        .logo {
            width: 80px;
            height: 80px;
            background: linear-gradient(135deg, #06D6A0, #38B000);
            border-radius: 50%;
            margin: 0 auto 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 24px;
            font-weight: bold;
        }
        
        .title {
            font-size: 36px;
            font-weight: bold;
            color: #06D6A0;
            margin-bottom: 10px;
            letter-spacing: 2px;
        }
        
        .subtitle {
            font-size: 18px;
            color: #666;
            margin-bottom: 20px;
        }
        
        .certificate-number {
            font-size: 14px;
            color: #999;
            margin-bottom: 20px;
        }
        
        .content {
            background: white;
            padding: 30px;
            border-radius: 8px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            margin-bottom: 30px;
        }
        
        .field-group {
            display: flex;
            justify-content: space-between;
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 1px solid #eee;
        }
        
        .field-group:last-child {
            border-bottom: none;
            margin-bottom: 0;
        }
        
        .field-label {
            font-weight: bold;
            color: #555;
            width: 150px;
        }
        
        .field-value {
            flex: 1;
            color: #333;
            font-weight: 500;
        }
        
        .amount-highlight {
            color: #06D6A0;
            font-size: 18px;
            font-weight: bold;
        }
        
        .footer {
            text-align: center;
            margin-top: 40px;
        }
        
        .issue-date {
            font-size: 16px;
            color: #666;
            margin-bottom: 20px;
        }
        
        .signature-area {
            margin-top: 30px;
        }
        
        .signature-line {
            border-bottom: 2px solid #333;
            width: 200px;
            margin: 0 auto 10px;
            height: 40px;
        }
        
        .signature-label {
            font-size: 14px;
            color: #666;
        }
        
        .watermark {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) rotate(-45deg);
            font-size: 120px;
            color: rgba(6, 214, 160, 0.05);
            font-weight: bold;
            pointer-events: none;
            z-index: 0;
        }
        
        .disclaimer {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            margin-top: 20px;
            font-size: 12px;
            color: #666;
            line-height: 1.4;
        }
    </style>
</head>
<body>
    <div class="certificate">
        <div class="watermark">INVESTMENT</div>
        
        <div class="header">
            <div class="logo">💰</div>
            <h1 class="title">투자증서</h1>
            <p class="subtitle">재생에너지 협동조합 투자증서</p>
            <p class="certificate-number">증서번호: ${data.certificateNumber}</p>
        </div>
        
        <div class="content">
            <div class="field-group">
                <span class="field-label">투자자명</span>
                <span class="field-value">${data.memberName} (${data.memberNumber})</span>
            </div>
            
            <div class="field-group">
                <span class="field-label">프로젝트명</span>
                <span class="field-value">${data.projectName}</span>
            </div>
            
            <div class="field-group">
                <span class="field-label">프로젝트 위치</span>
                <span class="field-value">${data.projectLocation}</span>
            </div>
            
            <div class="field-group">
                <span class="field-label">투자금액</span>
                <span class="field-value amount-highlight">${formatCurrency(data.investmentAmount)}</span>
            </div>
            
            <div class="field-group">
                <span class="field-label">투자일</span>
                <span class="field-value">${formatDate(data.investmentDate)}</span>
            </div>
            
            <div class="field-group">
                <span class="field-label">예상 수익률</span>
                <span class="field-value">연 ${data.expectedReturnRate}%</span>
            </div>
            
            <div class="field-group">
                <span class="field-label">투자 기간</span>
                <span class="field-value">${data.investmentPeriod}개월</span>
            </div>
        </div>
        
        <div class="disclaimer">
            <p><strong>투자 안내사항</strong></p>
            <p>• 본 투자는 원금 손실의 위험이 있으며, 예상 수익률은 보장되지 않습니다.</p>
            <p>• 투자 수익은 프로젝트 운영 성과에 따라 변동될 수 있습니다.</p>
            <p>• 중도 해지 시 별도의 수수료가 발생할 수 있습니다.</p>
            <p>• 투자와 관련된 세금은 투자자 부담입니다.</p>
        </div>
        
        <div class="footer">
            <p class="issue-date">${formatDate(data.issuedDate)}</p>
            
            <div class="signature-area">
                <div class="signature-line"></div>
                <p class="signature-label">모두의 태양광 협동조합 이사장</p>
            </div>
        </div>
    </div>
</body>
</html>
    `
  }

  // Generate Dividend Statement HTML
  generateDividendStatementHTML(data: DividendStatementData): string {
    const totalInvestment = data.investments.reduce((sum, inv) => sum + inv.investmentAmount, 0)
    
    return `
<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>배당금 지급 명세서</title>
    <style>
        @page {
            size: A4;
            margin: 2cm;
        }
        
        body {
            font-family: 'Noto Sans KR', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            margin: 0;
            padding: 0;
        }
        
        .statement {
            max-width: 800px;
            margin: 0 auto;
            padding: 40px;
        }
        
        .header {
            text-align: center;
            margin-bottom: 40px;
            border-bottom: 2px solid #FFB703;
            padding-bottom: 20px;
        }
        
        .logo {
            width: 60px;
            height: 60px;
            background: linear-gradient(135deg, #FFB703, #FB8500);
            border-radius: 50%;
            margin: 0 auto 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 20px;
            font-weight: bold;
        }
        
        .title {
            font-size: 28px;
            font-weight: bold;
            color: #FFB703;
            margin-bottom: 10px;
        }
        
        .period {
            font-size: 18px;
            color: #666;
        }
        
        .member-info {
            background: #fff3cd;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 30px;
            border-left: 4px solid #FFB703;
        }
        
        .member-info h3 {
            margin: 0 0 15px 0;
            color: #856404;
        }
        
        .info-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
        }
        
        .info-row:last-child {
            margin-bottom: 0;
        }
        
        .summary {
            background: white;
            border: 1px solid #ddd;
            border-radius: 8px;
            overflow: hidden;
            margin-bottom: 30px;
        }
        
        .summary-header {
            background: #FFB703;
            color: white;
            padding: 15px 20px;
            font-weight: bold;
        }
        
        .summary-content {
            padding: 20px;
        }
        
        .summary-row {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            border-bottom: 1px solid #eee;
        }
        
        .summary-row:last-child {
            border-bottom: none;
            font-weight: bold;
            font-size: 18px;
            color: #FFB703;
        }
        
        .investments-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
        }
        
        .investments-table th,
        .investments-table td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #ddd;
        }
        
        .investments-table th {
            background: #f8f9fa;
            font-weight: bold;
            color: #555;
        }
        
        .investments-table tr:hover {
            background: #f8f9fa;
        }
        
        .amount {
            text-align: right;
            font-weight: 500;
        }
        
        .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
            color: #666;
            font-size: 12px;
        }
    </style>
</head>
<body>
    <div class="statement">
        <div class="header">
            <div class="logo">💰</div>
            <h1 class="title">배당금 지급 명세서</h1>
            <p class="period">${data.period}</p>
        </div>
        
        <div class="member-info">
            <h3>조합원 정보</h3>
            <div class="info-row">
                <span>조합원명:</span>
                <span><strong>${data.memberName}</strong></span>
            </div>
            <div class="info-row">
                <span>조합원번호:</span>
                <span>${data.memberNumber}</span>
            </div>
            <div class="info-row">
                <span>지급일:</span>
                <span>${formatDate(data.paymentDate)}</span>
            </div>
        </div>
        
        <div class="summary">
            <div class="summary-header">배당금 요약</div>
            <div class="summary-content">
                <div class="summary-row">
                    <span>총 투자금액</span>
                    <span>${formatCurrency(totalInvestment)}</span>
                </div>
                <div class="summary-row">
                    <span>배당금 (세전)</span>
                    <span>${formatCurrency(data.dividendAmount)}</span>
                </div>
                <div class="summary-row">
                    <span>원천징수세액</span>
                    <span>${formatCurrency(data.taxAmount)}</span>
                </div>
                <div class="summary-row">
                    <span>실수령액</span>
                    <span>${formatCurrency(data.netAmount)}</span>
                </div>
            </div>
        </div>
        
        <h3>투자별 배당금 내역</h3>
        <table class="investments-table">
            <thead>
                <tr>
                    <th>프로젝트명</th>
                    <th class="amount">투자금액</th>
                    <th class="amount">배당금</th>
                </tr>
            </thead>
            <tbody>
                ${data.investments.map(inv => `
                    <tr>
                        <td>${inv.projectName}</td>
                        <td class="amount">${formatCurrency(inv.investmentAmount)}</td>
                        <td class="amount">${formatCurrency(inv.dividendAmount)}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
        
        <div class="footer">
            <p>본 명세서는 전자문서로 발급되었으며, 법적 효력을 가집니다.</p>
            <p>문의사항: support@solar-coop.kr | 1588-1234</p>
            <p>모두의 태양광 협동조합</p>
        </div>
    </div>
</body>
</html>
    `
  }

  // Convert HTML to PDF (mock implementation)
  async generatePDF(html: string, filename: string): Promise<Buffer> {
    // In production, you would use libraries like:
    // - Puppeteer
    // - Playwright
    // - PDFKit
    // - jsPDF
    
    console.log(`Generating PDF: ${filename}`)
    console.log('HTML content length:', html.length)
    
    // Mock PDF generation - return empty buffer
    // In production, this would return actual PDF buffer
    return Buffer.from('Mock PDF content for: ' + filename)
  }
}

// Export singleton instance
export const documentGenerator = new DocumentGenerator()

// Convenience functions
export const generateMemberCertificate = async (data: MemberCertificateData): Promise<Buffer> => {
  const html = documentGenerator.generateMemberCertificateHTML(data)
  return documentGenerator.generatePDF(html, `member-certificate-${data.memberNumber}.pdf`)
}

export const generateInvestmentCertificate = async (data: InvestmentCertificateData): Promise<Buffer> => {
  const html = documentGenerator.generateInvestmentCertificateHTML(data)
  return documentGenerator.generatePDF(html, `investment-certificate-${data.certificateNumber}.pdf`)
}

export const generateDividendStatement = async (data: DividendStatementData): Promise<Buffer> => {
  const html = documentGenerator.generateDividendStatementHTML(data)
  return documentGenerator.generatePDF(html, `dividend-statement-${data.memberNumber}-${data.period}.pdf`)
}