import { test, expect } from '@playwright/test'

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('should display landing page correctly', async ({ page }) => {
    // Check if main elements are visible
    await expect(page.locator('h1')).toContainText('모두의 태양광')
    await expect(page.locator('text=회원가입')).toBeVisible()
    await expect(page.locator('text=로그인')).toBeVisible()
  })

  test('should navigate to registration page', async ({ page }) => {
    await page.click('text=회원가입')
    await expect(page).toHaveURL('/auth/register')
    await expect(page.locator('h1')).toContainText('회원가입')
  })

  test('should register new user successfully', async ({ page }) => {
    await page.goto('/auth/register')
    
    // Fill registration form
    await page.fill('input[name=\"email\"]', 'test@example.com')
    await page.fill('input[name=\"password\"]', 'Password123!')
    await page.fill('input[name=\"confirmPassword\"]', 'Password123!')
    await page.fill('input[name=\"phoneNumber\"]', '010-1234-5678')
    
    // Accept terms
    await page.check('input[name=\"agreeToTerms\"]')
    await page.check('input[name=\"agreeToPrivacy\"]')
    
    // Submit form
    await page.click('button[type=\"submit\"]')
    
    // Should redirect to verification page or dashboard
    await expect(page).toHaveURL(/\/(verification|dashboard)/)
  })

  test('should show validation errors for invalid input', async ({ page }) => {
    await page.goto('/auth/register')
    
    // Fill with invalid data
    await page.fill('input[name=\"email\"]', 'invalid-email')
    await page.fill('input[name=\"password\"]', '123') // Too short
    await page.fill('input[name=\"phoneNumber\"]', 'invalid-phone')
    
    await page.click('button[type=\"submit\"]')
    
    // Should show validation errors
    await expect(page.locator('text=유효한 이메일')).toBeVisible()
    await expect(page.locator('text=8자 이상')).toBeVisible()
  })

  test('should login with valid credentials', async ({ page }) => {
    await page.goto('/auth/login')
    
    // Fill login form
    await page.fill('input[name=\"email\"]', 'test@example.com')
    await page.fill('input[name=\"password\"]', 'Password123!')
    
    // Submit form
    await page.click('button[type=\"submit\"]')
    
    // Should redirect to dashboard
    await expect(page).toHaveURL('/dashboard')
    await expect(page.locator('text=대시보드')).toBeVisible()
  })

  test('should show error for invalid login credentials', async ({ page }) => {
    await page.goto('/auth/login')
    
    // Fill with wrong credentials
    await page.fill('input[name=\"email\"]', 'wrong@example.com')
    await page.fill('input[name=\"password\"]', 'wrongpassword')
    
    await page.click('button[type=\"submit\"]')
    
    // Should show error message
    await expect(page.locator('text=이메일 또는 비밀번호가 올바르지 않습니다')).toBeVisible()
  })

  test('should logout successfully', async ({ page }) => {
    // First login
    await page.goto('/auth/login')
    await page.fill('input[name=\"email\"]', 'test@example.com')
    await page.fill('input[name=\"password\"]', 'Password123!')
    await page.click('button[type=\"submit\"]')
    
    await expect(page).toHaveURL('/dashboard')
    
    // Then logout
    await page.click('button:has-text(\"로그아웃\")')
    
    // Should redirect to home page
    await expect(page).toHaveURL('/')
    await expect(page.locator('text=로그인')).toBeVisible()
  })

  test('should handle referral code in registration', async ({ page }) => {
    // Navigate with referral code
    await page.goto('/auth/register?ref=TEST123')
    
    // Referral code should be pre-filled
    await expect(page.locator('input[name=\"referralCode\"]')).toHaveValue('TEST123')
    
    // Should show referrer info if valid
    await page.click('button:has-text(\"확인\")')
    
    // Wait for referrer check (this would need a valid referral code in real test)
    await page.waitForTimeout(1000)
  })

  test('should be responsive on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })
    
    await page.goto('/auth/register')
    
    // Check if form is properly displayed on mobile
    await expect(page.locator('form')).toBeVisible()
    await expect(page.locator('input[name=\"email\"]')).toBeVisible()
    
    // Check if buttons are accessible
    await expect(page.locator('button[type=\"submit\"]')).toBeVisible()
  })
})