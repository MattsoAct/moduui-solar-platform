import { encrypt, decrypt, hashData, verifyHash } from '@/lib/encryption'

describe('Encryption Utils', () => {
  describe('encrypt/decrypt', () => {
    it('should encrypt and decrypt data correctly', () => {
      const originalData = 'sensitive-data-123'
      const encrypted = encrypt(originalData)
      const decrypted = decrypt(encrypted)
      
      expect(encrypted).not.toBe(originalData)
      expect(decrypted).toBe(originalData)
    })

    it('should produce different encrypted values for same input', () => {
      const data = 'test-data'
      const encrypted1 = encrypt(data)
      const encrypted2 = encrypt(data)
      
      expect(encrypted1).not.toBe(encrypted2)
      expect(decrypt(encrypted1)).toBe(data)
      expect(decrypt(encrypted2)).toBe(data)
    })

    it('should handle empty strings', () => {
      const encrypted = encrypt('')
      const decrypted = decrypt(encrypted)
      
      expect(decrypted).toBe('')
    })

    it('should handle special characters', () => {
      const specialData = '한글테스트!@#$%^&*()_+{}[]|\\:";\'<>?,./'
      const encrypted = encrypt(specialData)
      const decrypted = decrypt(encrypted)
      
      expect(decrypted).toBe(specialData)
    })

    it('should throw error for invalid encrypted data', () => {
      expect(() => decrypt('invalid-encrypted-data')).toThrow()
    })
  })

  describe('hashData/verifyHash', () => {
    it('should hash and verify data correctly', () => {
      const data = 'password123'
      const hash = hashData(data)
      
      expect(hash).not.toBe(data)
      expect(verifyHash(data, hash)).toBe(true)
      expect(verifyHash('wrongpassword', hash)).toBe(false)
    })

    it('should produce different hashes for same input', () => {
      const data = 'test-password'
      const hash1 = hashData(data)
      const hash2 = hashData(data)
      
      expect(hash1).not.toBe(hash2)
      expect(verifyHash(data, hash1)).toBe(true)
      expect(verifyHash(data, hash2)).toBe(true)
    })

    it('should handle long strings', () => {
      const longData = 'a'.repeat(1000)
      const hash = hashData(longData)
      
      expect(verifyHash(longData, hash)).toBe(true)
    })
  })
})