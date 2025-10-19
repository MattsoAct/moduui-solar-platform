// Notification System Core Library

export interface NotificationTemplate {
  id: string
  name: string
  subject: string
  emailTemplate: string
  smsTemplate?: string
  variables: string[]
}

export interface NotificationData {
  userId: string
  email: string
  phone?: string
  templateId: string
  variables: Record<string, string>
  priority: 'low' | 'normal' | 'high' | 'urgent'
  channels: ('email' | 'sms')[]
  scheduledAt?: Date
}

export interface NotificationResult {
  success: boolean
  messageId?: string
  error?: string
  channel: 'email' | 'sms'
}

// Notification Templates
export const NOTIFICATION_TEMPLATES: Record<string, NotificationTemplate> = {
  WELCOME: {
    id: 'welcome',
    name: '회원가입 환영',
    subject: '모두의 태양광에 오신 것을 환영합니다!',
    emailTemplate: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #00B4D8, #06D6A0); padding: 40px 20px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px;">환영합니다!</h1>
          <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">모두의 태양광 가족이 되어주셔서 감사합니다</p>
        </div>
        <div style="padding: 40px 20px; background: white;">
          <p style="font-size: 16px; line-height: 1.6; color: #333;">안녕하세요 {{name}}님,</p>
          <p style="font-size: 16px; line-height: 1.6; color: #333;">
            모두의 태양광에 가입해주셔서 진심으로 감사드립니다. 
            이제 지속가능한 재생에너지 투자를 통해 안정적인 수익과 환경 보호를 동시에 실현할 수 있습니다.
          </p>
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #00B4D8; margin: 0 0 15px 0;">다음 단계</h3>
            <ul style="margin: 0; padding-left: 20px; color: #666;">
              <li style="margin-bottom: 8px;">본인인증을 완료하여 투자 자격을 확보하세요</li>
              <li style="margin-bottom: 8px;">다양한 태양광 프로젝트를 둘러보세요</li>
              <li style="margin-bottom: 8px;">첫 투자를 시작해보세요</li>
            </ul>
          </div>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{dashboardUrl}}" style="background: linear-gradient(135deg, #00B4D8, #06D6A0); color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold;">대시보드 바로가기</a>
          </div>
        </div>
        <div style="background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 14px;">
          <p>문의사항이 있으시면 언제든 연락주세요.</p>
          <p>이메일: support@solar-coop.kr | 전화: 1588-1234</p>
        </div>
      </div>
    `,
    smsTemplate: '[모두의 태양광] {{name}}님, 회원가입을 환영합니다! 지금 바로 태양광 투자를 시작해보세요. {{dashboardUrl}}',
    variables: ['name', 'dashboardUrl']
  },

  INVESTMENT_CONFIRMATION: {
    id: 'investment_confirmation',
    name: '투자 신청 확인',
    subject: '투자 신청이 접수되었습니다',
    emailTemplate: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #00B4D8, #06D6A0); padding: 40px 20px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px;">투자 신청 접수</h1>
          <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">투자 신청이 성공적으로 접수되었습니다</p>
        </div>
        <div style="padding: 40px 20px; background: white;">
          <p style="font-size: 16px; line-height: 1.6; color: #333;">안녕하세요 {{name}}님,</p>
          <p style="font-size: 16px; line-height: 1.6; color: #333;">
            {{projectName}} 프로젝트에 대한 투자 신청이 접수되었습니다.
          </p>
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #00B4D8; margin: 0 0 15px 0;">투자 신청 내역</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #666; width: 120px;">프로젝트명</td>
                <td style="padding: 8px 0; color: #333; font-weight: bold;">{{projectName}}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #666;">투자 금액</td>
                <td style="padding: 8px 0; color: #333; font-weight: bold;">{{amount}}원</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #666;">신청 일시</td>
                <td style="padding: 8px 0; color: #333;">{{applicationDate}}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #666;">신청 번호</td>
                <td style="padding: 8px 0; color: #333;">{{applicationId}}</td>
              </tr>
            </table>
          </div>
          <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 6px; margin: 20px 0;">
            <p style="margin: 0; color: #856404; font-size: 14px;">
              <strong>다음 단계:</strong> 가상계좌로 투자금을 입금해주시면 투자가 완료됩니다.
            </p>
          </div>
        </div>
      </div>
    `,
    smsTemplate: '[모두의 태양광] {{name}}님, {{projectName}} 투자신청이 접수되었습니다. 신청번호: {{applicationId}}',
    variables: ['name', 'projectName', 'amount', 'applicationDate', 'applicationId']
  },

  PAYMENT_RECEIVED: {
    id: 'payment_received',
    name: '입금 확인',
    subject: '투자금 입금이 확인되었습니다',
    emailTemplate: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #06D6A0, #38B000); padding: 40px 20px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px;">입금 확인 완료</h1>
          <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">투자가 성공적으로 완료되었습니다</p>
        </div>
        <div style="padding: 40px 20px; background: white;">
          <p style="font-size: 16px; line-height: 1.6; color: #333;">안녕하세요 {{name}}님,</p>
          <p style="font-size: 16px; line-height: 1.6; color: #333;">
            {{projectName}} 프로젝트에 대한 투자금 입금이 확인되어 투자가 완료되었습니다.
          </p>
          <div style="background: #d4edda; border: 1px solid #c3e6cb; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #155724; margin: 0 0 15px 0;">✅ 투자 완료</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #155724; width: 120px;">투자 금액</td>
                <td style="padding: 8px 0; color: #155724; font-weight: bold;">{{amount}}원</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #155724;">입금 일시</td>
                <td style="padding: 8px 0; color: #155724;">{{paymentDate}}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #155724;">예상 수익률</td>
                <td style="padding: 8px 0; color: #155724; font-weight: bold;">연 {{expectedReturn}}%</td>
              </tr>
            </table>
          </div>
          <p style="font-size: 16px; line-height: 1.6; color: #333;">
            투자증서는 대시보드에서 확인하실 수 있으며, 배당금은 매월 말일에 지급됩니다.
          </p>
        </div>
      </div>
    `,
    smsTemplate: '[모두의 태양광] {{name}}님, {{projectName}} 투자금 {{amount}}원 입금이 확인되어 투자가 완료되었습니다.',
    variables: ['name', 'projectName', 'amount', 'paymentDate', 'expectedReturn']
  },

  DIVIDEND_PAYMENT: {
    id: 'dividend_payment',
    name: '배당금 지급',
    subject: '{{month}}월 배당금이 지급되었습니다',
    emailTemplate: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #FFB703, #FB8500); padding: 40px 20px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px;">배당금 지급</h1>
          <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">{{month}}월 배당금이 지급되었습니다</p>
        </div>
        <div style="padding: 40px 20px; background: white;">
          <p style="font-size: 16px; line-height: 1.6; color: #333;">안녕하세요 {{name}}님,</p>
          <p style="font-size: 16px; line-height: 1.6; color: #333;">
            {{month}}월 배당금이 등록하신 계좌로 지급되었습니다.
          </p>
          <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #856404; margin: 0 0 15px 0;">💰 배당금 지급 내역</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #856404; width: 120px;">지급 금액</td>
                <td style="padding: 8px 0; color: #856404; font-weight: bold; font-size: 18px;">{{dividendAmount}}원</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #856404;">지급 일시</td>
                <td style="padding: 8px 0; color: #856404;">{{paymentDate}}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #856404;">누적 배당금</td>
                <td style="padding: 8px 0; color: #856404; font-weight: bold;">{{totalDividend}}원</td>
              </tr>
            </table>
          </div>
          <p style="font-size: 14px; color: #666; margin-top: 20px;">
            * 배당금은 세전 금액이며, 관련 세금은 자동으로 원천징수됩니다.
          </p>
        </div>
      </div>
    `,
    smsTemplate: '[모두의 태양광] {{name}}님, {{month}}월 배당금 {{dividendAmount}}원이 지급되었습니다.',
    variables: ['name', 'month', 'dividendAmount', 'paymentDate', 'totalDividend']
  },

  IDENTITY_VERIFICATION_REQUIRED: {
    id: 'identity_verification_required',
    name: '본인인증 필요',
    subject: '투자를 위한 본인인증이 필요합니다',
    emailTemplate: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #0096C7, #0077B6); padding: 40px 20px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px;">본인인증 필요</h1>
          <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">투자를 위해 본인인증을 완료해주세요</p>
        </div>
        <div style="padding: 40px 20px; background: white;">
          <p style="font-size: 16px; line-height: 1.6; color: #333;">안녕하세요 {{name}}님,</p>
          <p style="font-size: 16px; line-height: 1.6; color: #333;">
            안전한 투자를 위해 본인인증이 필요합니다. 
            금융당국의 규정에 따라 투자 전 본인인증을 완료해주셔야 합니다.
          </p>
          <div style="background: #cce5ff; border: 1px solid #99d6ff; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #0066cc; margin: 0 0 15px 0;">📋 인증 절차</h3>
            <ol style="margin: 0; padding-left: 20px; color: #0066cc;">
              <li style="margin-bottom: 8px;">휴대폰 본인인증</li>
              <li style="margin-bottom: 8px;">신분증 촬영 및 업로드</li>
              <li style="margin-bottom: 8px;">계좌 인증</li>
            </ol>
          </div>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{verificationUrl}}" style="background: linear-gradient(135deg, #0096C7, #0077B6); color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold;">본인인증 시작하기</a>
          </div>
        </div>
      </div>
    `,
    smsTemplate: '[모두의 태양광] {{name}}님, 투자를 위한 본인인증이 필요합니다. {{verificationUrl}}',
    variables: ['name', 'verificationUrl']
  }
}

// Template rendering utility
export function renderTemplate(template: string, variables: Record<string, string>): string {
  let rendered = template
  Object.entries(variables).forEach(([key, value]) => {
    const regex = new RegExp(`{{${key}}}`, 'g')
    rendered = rendered.replace(regex, value)
  })
  return rendered
}

// Notification preferences
export interface NotificationPreferences {
  userId: string
  email: boolean
  sms: boolean
  marketing: boolean
  investment: boolean
  dividend: boolean
  system: boolean
}

export const DEFAULT_NOTIFICATION_PREFERENCES: Omit<NotificationPreferences, 'userId'> = {
  email: true,
  sms: true,
  marketing: false,
  investment: true,
  dividend: true,
  system: true
}