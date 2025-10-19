import { AuthUser } from '../AuthUser'
import { Email } from '../../value-objects/Email'
import { PhoneNumber } from '../../value-objects/PhoneNumber'
import { UserId } from '../../value-objects/UserId'
import { VerificationStatus } from '../../value-objects/VerificationStatus'

describe('AuthUser Entity', () => {
  const validProps = {
    id: UserId.generate(),
    email: Email.create('test@example.com'),
    phoneNumber: PhoneNumber.create('010-1234-5678'),
    passwordHash: 'hashedPassword123',
    verificationStatus: VerificationStatus.verified(),
    isActive: true,
    createdAt: new Date()
  }

  describe('creation', () => {
    it('should create a valid AuthUser', () => {
      const user = AuthUser.create(validProps)
      
      expect(user.getId()).toBe(validProps.id)
      expect(user.getEmail()).toBe(validProps.email)
      expect(user.getPhoneNumber()).toBe(validProps.phoneNumber)
      expect(user.getPasswordHash()).toBe(validProps.passwordHash)
      expect(user.isAccountActive()).toBe(true)
      expect(user.isVerified()).toBe(true)
    })
  })

  describe('business logic', () => {
    it('should allow login when user is active and verified', () => {
      const user = AuthUser.create(validProps)
      
      expect(user.canLogin()).toBe(true)
    })

    it('should not allow login when user is not active', () => {
      const user = AuthUser.create({
        ...validProps,
        isActive: false
      })
      
      expect(user.canLogin()).toBe(false)
    })

    it('should not allow login when user is not verified', () => {
      const user = AuthUser.create({
        ...validProps,
        verificationStatus: VerificationStatus.pending()
      })
      
      expect(user.canLogin()).toBe(false)
    })

    it('should update last login time', () => {
      const user = AuthUser.create(validProps)
      const beforeUpdate = user.getLastLoginAt()
      
      user.updateLastLogin()
      
      const afterUpdate = user.getLastLoginAt()
      expect(afterUpdate).toBeDefined()
      expect(afterUpdate).not.toBe(beforeUpdate)
    })

    it('should deactivate user', () => {
      const user = AuthUser.create(validProps)
      
      user.deactivate()
      
      expect(user.isAccountActive()).toBe(false)
      expect(user.canLogin()).toBe(false)
    })

    it('should verify user', () => {
      const user = AuthUser.create({
        ...validProps,
        verificationStatus: VerificationStatus.pending()
      })
      
      user.verify()
      
      expect(user.isVerified()).toBe(true)
    })
  })

  describe('toPlainObject', () => {
    it('should return plain object representation', () => {
      const user = AuthUser.create(validProps)
      const plainObject = user.toPlainObject()
      
      expect(plainObject).toEqual({
        id: validProps.id.getValue(),
        email: validProps.email.getValue(),
        phoneNumber: validProps.phoneNumber.getValue(),
        isVerified: true,
        isActive: true,
        lastLoginAt: undefined,
        createdAt: validProps.createdAt
      })
    })
  })
})