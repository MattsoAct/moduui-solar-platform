import crypto from 'crypto'

const ALGORITHM = 'aes-256-gcm'
const KEY_LENGTH = 32 // 256 bits
const IV_LENGTH = 16 // 128 bits
const TAG_LENGTH = 16 // 128 bits

// Get encryption key from environment variable
function getEncryptionKey(): Buffer {
  const key = process.env.ENCRYPTION_KEY
  if (!key) {
    throw new Error('ENCRYPTION_KEY environment variable is required')
  }
  
  // If key is hex string, convert to buffer
  if (key.length === 64) {
    return Buffer.from(key, 'hex')
  }
  
  // Otherwise, hash the key to get consistent 32-byte key
  return crypto.createHash('sha256').update(key).digest()
}

export interface EncryptedData {
  encrypted: string
  iv: string
  tag: string
}

/**
 * Encrypt sensitive data using AES-256-GCM
 */
export function encrypt(text: string): EncryptedData {
  try {
    const key = getEncryptionKey()
    const iv = crypto.randomBytes(IV_LENGTH)
    
    const cipher = crypto.createCipher(ALGORITHM, key)
    cipher.setAAD(Buffer.from('citizen-solar-investment', 'utf8'))
    
    let encrypted = cipher.update(text, 'utf8', 'hex')
    encrypted += cipher.final('hex')
    
    const tag = cipher.getAuthTag()
    
    return {
      encrypted,
      iv: iv.toString('hex'),
      tag: tag.toString('hex')
    }
  } catch (error) {
    console.error('Encryption error:', error)
    throw new Error('Failed to encrypt data')
  }
}

/**
 * Decrypt sensitive data using AES-256-GCM
 */
export function decrypt(encryptedData: EncryptedData): string {
  try {
    const key = getEncryptionKey()
    const iv = Buffer.from(encryptedData.iv, 'hex')
    const tag = Buffer.from(encryptedData.tag, 'hex')
    
    const decipher = crypto.createDecipher(ALGORITHM, key)
    decipher.setAAD(Buffer.from('citizen-solar-investment', 'utf8'))
    decipher.setAuthTag(tag)
    
    let decrypted = decipher.update(encryptedData.encrypted, 'hex', 'utf8')
    decrypted += decipher.final('utf8')
    
    return decrypted
  } catch (error) {
    console.error('Decryption error:', error)
    throw new Error('Failed to decrypt data')
  }
}

/**
 * Encrypt resident registration number
 */
export function encryptResidentNumber(residentNumber: string): string {
  const encrypted = encrypt(residentNumber)
  return JSON.stringify(encrypted)
}

/**
 * Decrypt resident registration number
 */
export function decryptResidentNumber(encryptedData: string): string {
  try {
    const parsed = JSON.parse(encryptedData) as EncryptedData
    return decrypt(parsed)
  } catch (error) {
    console.error('Failed to decrypt resident number:', error)
    throw new Error('Invalid encrypted resident number format')
  }
}

/**
 * Encrypt bank account information
 */
export function encryptBankAccount(accountInfo: {
  bankCode: string
  accountNumber: string
  accountHolder: string
}): string {
  const encrypted = encrypt(JSON.stringify(accountInfo))
  return JSON.stringify(encrypted)
}

/**
 * Decrypt bank account information
 */
export function decryptBankAccount(encryptedData: string): {
  bankCode: string
  accountNumber: string
  accountHolder: string
} {
  try {
    const parsed = JSON.parse(encryptedData) as EncryptedData
    const decrypted = decrypt(parsed)
    return JSON.parse(decrypted)
  } catch (error) {
    console.error('Failed to decrypt bank account:', error)
    throw new Error('Invalid encrypted bank account format')
  }
}

/**
 * Hash sensitive data for comparison (one-way)
 */
export function hashSensitiveData(data: string, salt?: string): string {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex')
  const hash = crypto.pbkdf2Sync(data, actualSalt, 100000, 64, 'sha512')
  return `${actualSalt}:${hash.toString('hex')}`
}

/**
 * Verify hashed sensitive data
 */
export function verifySensitiveData(data: string, hashedData: string): boolean {
  try {
    const [salt, hash] = hashedData.split(':')
    const verifyHash = crypto.pbkdf2Sync(data, salt, 100000, 64, 'sha512')
    return hash === verifyHash.toString('hex')
  } catch (error) {
    return false
  }
}

/**
 * Generate secure random token
 */
export function generateSecureToken(length: number = 32): string {
  return crypto.randomBytes(length).toString('hex')
}

/**
 * Mask sensitive data for display
 */
export function maskResidentNumber(residentNumber: string): string {
  if (residentNumber.length !== 13) return '***-***'
  return `${residentNumber.substring(0, 6)}-*******`
}

export function maskAccountNumber(accountNumber: string): string {
  if (accountNumber.length < 4) return '****'
  const visiblePart = accountNumber.slice(-4)
  const maskedPart = '*'.repeat(accountNumber.length - 4)
  return `${maskedPart}${visiblePart}`
}

export function maskEmail(email: string): string {
  const [localPart, domain] = email.split('@')
  if (localPart.length <= 2) return `**@${domain}`
  
  const visibleStart = localPart.substring(0, 2)
  const maskedPart = '*'.repeat(localPart.length - 2)
  return `${visibleStart}${maskedPart}@${domain}`
}

export function maskPhoneNumber(phoneNumber: string): string {
  // Remove all non-digit characters
  const digits = phoneNumber.replace(/\D/g, '')
  
  if (digits.length === 11) {
    return `${digits.substring(0, 3)}-****-${digits.substring(7)}`
  } else if (digits.length === 10) {
    return `${digits.substring(0, 3)}-***-${digits.substring(6)}`
  }
  
  return '***-****-****'
}