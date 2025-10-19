import { test, expect } from '@playwright/test'

test.describe('Investment Flow', () => {
  // Login before each test
  test.beforeEach(async ({ page }) => {
    await page.goto('/auth/login')
    await page.fill('input[name=\"email\"]', 'test@example.com')
    await page.fill('input[name=\"password\"]', 'Password123!')
    await page.click('button[type=\"submit\"]')
    await expect(page).toHaveURL('/dashboard')
  })

  test('should display projects list', async ({ page }) => {
    await page.goto('/projects')
    
    // Check if projects are displayed
    await expect(page.locator('h1')).toContainText('투자 프로젝트')
    await expect(page.locator('[data-testid=\"project-card\"]')).toBeVisible()
  })

  test('should filter projects by status', async ({ page }) => {
    await page.goto('/projects')
    
    // Click on recruiting filter
    await page.click('button:has-text(\"모집중\")')
    
    // Wait for filtered results
    await page.waitForLoadState('networkidle')
    
    // All visible projects should be recruiting
    const projectCards = page.locator('[data-testid=\"project-card\"]')
    const count = await projectCards.count()
    
    for (let i = 0; i < count; i++) {
      await expect(projectCards.nth(i).locator('text=모집중')).toBeVisible()
    }
  })

  test('should search projects by name', async ({ page }) => {
    await page.goto('/projects')
    
    // Search for specific project
    await page.fill('input[placeholder*=\"검색\"]', '태양광')
    await page.press('input[placeholder*=\"검색\"]', 'Enter')
    
    // Wait for search results
    await page.waitForLoadState('networkidle')
    
    // Results should contain search term
    const projectCards = page.locator('[data-testid=\"project-card\"]')
    const firstCard = projectCards.first()
    await expect(firstCard.locator('text=태양광')).toBeVisible()
  })

  test('should view project details', async ({ page }) => {
    await page.goto('/projects')
    
    // Click on first project
    await page.click('[data-testid=\"project-card\"]')
    
    // Should navigate to project detail page
    await expect(page).toHaveURL(/\/projects\/[^\/]+$/)
    
    // Check if project details are displayed
    await expect(page.locator('h1')).toBeVisible()
    await expect(page.locator('text=투자하기')).toBeVisible()
    await expect(page.locator('text=예상 수익률')).toBeVisible()
  })

  test('should calculate investment returns', async ({ page }) => {
    await page.goto('/projects')
    await page.click('[data-testid=\"project-card\"]')
    
    // Find investment calculator
    const calculator = page.locator('[data-testid=\"investment-calculator\"]')
    await expect(calculator).toBeVisible()
    
    // Enter investment amount
    await page.fill('input[name=\"investmentAmount\"]', '2000000')
    
    // Check if returns are calculated
    await expect(page.locator('text=예상 연간 수익')).toBeVisible()
    await expect(page.locator('[data-testid=\"calculated-return\"]')).toBeVisible()
  })

  test('should complete investment application', async ({ page }) => {
    await page.goto('/projects')
    await page.click('[data-testid=\"project-card\"]')
    
    // Click invest button
    await page.click('button:has-text(\"투자하기\")')
    
    // Should navigate to investment form
    await expect(page).toHaveURL(/\/projects\/[^\/]+\/invest$/)
    
    // Fill investment form
    await page.fill('input[name=\"contributionAmount\"]', '1000000')
    await page.fill('input[name=\"loanAmount\"]', '1000000')
    
    // Select bank account
    await page.selectOption('select[name=\"bankAccount\"]', '0')
    
    // Agree to terms
    await page.check('input[name=\"agreeToInvestment\"]')
    
    // Submit application
    await page.click('button[type=\"submit\"]')
    
    // Should show success page
    await expect(page).toHaveURL(/\/projects\/[^\/]+\/invest\/success$/)
    await expect(page.locator('text=투자 신청이 완료되었습니다')).toBeVisible()
  })

  test('should validate investment amounts', async ({ page }) => {
    await page.goto('/projects')
    await page.click('[data-testid=\"project-card\"]')
    await page.click('button:has-text(\"투자하기\")')
    
    // Try to invest below minimum
    await page.fill('input[name=\"contributionAmount\"]', '100000') // Below minimum
    await page.fill('input[name=\"loanAmount\"]', '0')
    
    await page.click('button[type=\"submit\"]')
    
    // Should show validation error
    await expect(page.locator('text=최소 투자금액')).toBeVisible()
  })

  test('should show investment status in dashboard', async ({ page }) => {
    // Complete an investment first (assuming previous test passed)
    await page.goto('/dashboard')
    
    // Check investments tab
    await page.click('button:has-text(\"투자 내역\")')
    
    // Should show investment history
    await expect(page.locator('[data-testid=\"investment-item\"]')).toBeVisible()
    await expect(page.locator('text=신청 완료')).toBeVisible()
  })

  test('should handle payment process', async ({ page }) => {
    // Navigate to a completed investment
    await page.goto('/dashboard')
    await page.click('button:has-text(\"투자 내역\")')
    
    // Click on investment with payment pending
    await page.click('[data-testid=\"investment-item\"]:has-text(\"결제 대기\")')
    
    // Should show payment information
    await expect(page.locator('text=가상계좌')).toBeVisible()
    await expect(page.locator('[data-testid=\"virtual-account-number\"]')).toBeVisible()
    
    // Copy account number
    await page.click('button:has-text(\"복사\")')
    
    // Should show success message
    await expect(page.locator('text=복사되었습니다')).toBeVisible()
  })

  test('should be accessible with keyboard navigation', async ({ page }) => {
    await page.goto('/projects')
    
    // Navigate using Tab key
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    
    // Should be able to activate project card with Enter
    await page.keyboard.press('Enter')
    
    // Should navigate to project details
    await expect(page).toHaveURL(/\/projects\/[^\/]+$/)
  })

  test('should work on mobile devices', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })
    
    await page.goto('/projects')
    
    // Check if mobile layout is working
    await expect(page.locator('[data-testid=\"project-card\"]')).toBeVisible()
    
    // Test mobile navigation
    await page.click('[data-testid=\"mobile-menu-button\"]')
    await expect(page.locator('[data-testid=\"mobile-menu\"]')).toBeVisible()
  })
})