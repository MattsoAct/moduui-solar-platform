import { UserId } from '../../domain/value-objects/UserId'
import { Email } from '../../domain/value-objects/Email'
import { NotificationService } from '../../application/interfaces/auth-services'

export class AuthNotificationService implements NotificationService {
  public async sendWelcomeNotification(
    userId: UserId,
    email: Email,
    name: string,
    phoneNumber: string
  ): Promise<void> {
    try {
      // 실제 구현에서는 이메일/SMS 서비스를 호출
      console.log(`Sending welcome notification to ${email.getValue()} for user ${name}`)
      
      // 이메일 발송 로직
      // await this.emailService.send({
      //   to: email.getValue(),
      //   subject: '모두의 태양광에 오신 것을 환영합니다!',
      //   template: 'welcome',
      //   data: { name }
      // })

      // SMS 발송 로직
      // await this.smsService.send({
      //   to: phoneNumber,
      //   message: `${name}님, 모두의 태양광 가입을 환영합니다!`
      // })
      
    } catch (error) {
      console.error('Failed to send welcome notification:', error)
      throw error
    }
  }
}