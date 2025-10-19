import bcrypt from 'bcryptjs'
import { Password } from '../../domain/value-objects/Password'
import { PasswordService } from '../../application/interfaces/auth-services'

export class BcryptPasswordService implements PasswordService {
  public async hash(password: Password): Promise<string> {
    return await bcrypt.hash(password.getValue(), 12)
  }

  public async verify(password: Password, hashedPassword: string): Promise<boolean> {
    return await bcrypt.compare(password.getValue(), hashedPassword)
  }
}