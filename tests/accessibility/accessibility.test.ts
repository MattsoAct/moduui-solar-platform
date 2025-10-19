import { test, expect } from '@playwright/test'
import { injectAxe, checkA11y } from 'axe-playwright'

test.describe('Accessibility Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Inject axe-core into the page
    await injectAxe(page)
  })

  test('Home page should be accessible', async ({ page }) => {
    await page.goto('/')
    
    // Check for accessibility violations
    await checkA11y(page, null, {
      detailedReport: true,
      detailedReportOptions: { html: true }
    })
  })

  test('Login page should be accessible', async ({ page }) => {
    await page.goto('/auth/login')
    
    await checkA11y(page, null, {
      rules: {
        // Custom rules for login form
        'color-contrast': { enabled: true },
        'keyboard-navigation': { enabled: true },
        'focus-management': { enabled: true }
      }
    })
  })

  test('Registration page should be accessible', async ({ page }) => {
    await page.goto('/auth/register')
    
    // Check form accessibility
    await checkA11y(page, 'form', {
      tags: ['wcag2a', 'wcag2aa', 'wcag21aa']
    })
    
    // Test keyboard navigation
    await page.keyboard.press('Tab')
    const focusedElement = await page.evaluate(() => document.activeElement?.tagName)
    expect(['INPUT', 'BUTTON']).toContain(focusedElement)
  })

  test('Projects page should be accessible', async ({ page }) => {
    await page.goto('/projects')
    
    // Check main content accessibility
    await checkA11y(page, 'main')
    
    // Test that all images have alt text
    const images = await page.locator('img').all()
    for (const img of images) {
      const alt = await img.getAttribute('alt')
      expect(alt).toBeTruthy()
    }
  })

  test('Dashboard should be accessible after login', async ({ page }) => {
    // Mock login
    await page.goto('/auth/login')
    await page.fill('input[name="email"]', 'test@example.com')
    await page.fill('input[name="password"]', 'password123')
    await page.click('button[type="submit"]')
    
    // Assuming successful login redirects to dashboard
    await page.waitForURL('/dashboard')
    
    await checkA11y(page, null, {
      tags: ['wcag2a', 'wcag2aa']
    })
  })

  test('Navigation should be keyboard accessible', async ({ page }) => {
    await page.goto('/')
    
    // Test keyboard navigation through main navigation
    const navLinks = await page.locator('nav a').all()
    
    for (let i = 0; i < navLinks.length; i++) {
      await page.keyboard.press('Tab')
      const focusedElement = await page.evaluate(() => document.activeElement)
      expect(focusedElement).toBeTruthy()
    }
  })

  test('Forms should have proper labels and error messages', async ({ page }) => {
    await page.goto('/auth/register')
    
    // Check that all form inputs have labels
    const inputs = await page.locator('input[type="text"], input[type="email"], input[type="password"], input[type="tel"]').all()
    
    for (const input of inputs) {
      const id = await input.getAttribute('id')
      const name = await input.getAttribute('name')
      
      if (id) {
        const label = await page.locator(`label[for="${id}"]`).count()
        expect(label).toBeGreaterThan(0)
      } else if (name) {
        const label = await page.locator(`label[for="${name}"]`).count()
        expect(label).toBeGreaterThan(0)
      }
    }
    
    // Test error message accessibility
    await page.click('button[type="submit"]') // Submit empty form
    
    const errorMessages = await page.locator('[role="alert"], .error-message').all()
    for (const error of errorMessages) {
      const text = await error.textContent()
      expect(text?.trim()).toBeTruthy()
    }
  })

  test('Color contrast should meet WCAG standards', async ({ page }) => {
    await page.goto('/')
    
    await checkA11y(page, null, {
      rules: {
        'color-contrast': { enabled: true }
      }
    })
  })

  test('Focus indicators should be visible', async ({ page }) => {
    await page.goto('/')
    
    // Test focus on interactive elements
    const interactiveElements = await page.locator('button, a, input, select, textarea').all()
    
    for (const element of interactiveElements.slice(0, 5)) { // Test first 5 elements
      await element.focus()
      
      // Check if element has visible focus indicator
      const focusStyles = await element.evaluate((el) => {
        const styles = window.getComputedStyle(el, ':focus')
        return {
          outline: styles.outline,
          outlineWidth: styles.outlineWidth,
          outlineStyle: styles.outlineStyle,
          boxShadow: styles.boxShadow
        }
      })
      
      const hasFocusIndicator = 
        focusStyles.outline !== 'none' ||
        focusStyles.outlineWidth !== '0px' ||
        focusStyles.boxShadow !== 'none'
      
      expect(hasFocusIndicator).toBe(true)
    }
  })

  test('Screen reader compatibility', async ({ page }) => {
    await page.goto('/')
    
    // Check for proper heading hierarchy
    const headings = await page.locator('h1, h2, h3, h4, h5, h6').all()
    let previousLevel = 0
    
    for (const heading of headings) {
      const tagName = await heading.evaluate(el => el.tagName)
      const currentLevel = parseInt(tagName.charAt(1))
      
      // Heading levels should not skip (e.g., h1 -> h3)
      if (previousLevel > 0) {
        expect(currentLevel - previousLevel).toBeLessThanOrEqual(1)
      }
      
      previousLevel = currentLevel
    }
    
    // Check for landmark roles
    const landmarks = await page.locator('[role="main"], [role="navigation"], [role="banner"], [role="contentinfo"], main, nav, header, footer').count()
    expect(landmarks).toBeGreaterThan(0)
  })

  test('Skip links should be present and functional', async ({ page }) => {
    await page.goto('/')
    
    // Press Tab to focus on skip link (usually first focusable element)
    await page.keyboard.press('Tab')
    
    const skipLink = await page.locator('a[href="#main"], a[href="#content"]').first()
    if (await skipLink.count() > 0) {
      await skipLink.click()
      
      // Check that focus moved to main content
      const focusedElement = await page.evaluate(() => document.activeElement?.id)
      expect(['main', 'content']).toContain(focusedElement)
    }
  })

  test('Tables should have proper headers', async ({ page }) => {
    // Navigate to a page with tables (e.g., dashboard with investment history)
    await page.goto('/dashboard')
    
    const tables = await page.locator('table').all()
    
    for (const table of tables) {
      // Check for table headers
      const headers = await table.locator('th').count()
      if (headers > 0) {
        // Check that headers have scope attribute or are properly associated
        const headerElements = await table.locator('th').all()
        for (const header of headerElements) {
          const scope = await header.getAttribute('scope')
          const id = await header.getAttribute('id')
          expect(scope || id).toBeTruthy()
        }
      }
      
      // Check for table caption or aria-label
      const caption = await table.locator('caption').count()
      const ariaLabel = await table.getAttribute('aria-label')
      const ariaLabelledby = await table.getAttribute('aria-labelledby')
      
      expect(caption > 0 || ariaLabel || ariaLabelledby).toBeTruthy()
    }
  })

  test('Modal dialogs should be accessible', async ({ page }) => {
    await page.goto('/')
    
    // Look for modal triggers
    const modalTriggers = await page.locator('[data-modal], [aria-haspopup="dialog"]').all()
    
    for (const trigger of modalTriggers.slice(0, 2)) { // Test first 2 modals
      await trigger.click()
      
      // Wait for modal to appear
      await page.waitForSelector('[role="dialog"], .modal', { timeout: 5000 })
      
      const modal = page.locator('[role="dialog"], .modal').first()
      
      // Check modal accessibility
      await checkA11y(page, '[role="dialog"], .modal')
      
      // Check focus management
      const focusedElement = await page.evaluate(() => document.activeElement)
      expect(focusedElement).toBeTruthy()
      
      // Test Escape key closes modal
      await page.keyboard.press('Escape')
      await page.waitForSelector('[role="dialog"], .modal', { state: 'hidden', timeout: 5000 })
    }
  })

  test('Form validation messages should be accessible', async ({ page }) => {
    await page.goto('/auth/register')
    
    // Submit form with invalid data
    await page.fill('input[name="email"]', 'invalid-email')
    await page.fill('input[name="password"]', '123') // Too short
    await page.click('button[type="submit"]')
    
    // Check that error messages are properly associated with inputs
    const errorMessages = await page.locator('[role="alert"], .error-message, [aria-invalid="true"] + *').all()
    
    for (const error of errorMessages) {
      const text = await error.textContent()
      expect(text?.trim()).toBeTruthy()
      
      // Check if error is associated with an input
      const ariaDescribedby = await error.getAttribute('aria-describedby')
      const id = await error.getAttribute('id')
      
      if (id) {
        const associatedInput = await page.locator(`[aria-describedby*="${id}"]`).count()
        expect(associatedInput).toBeGreaterThan(0)
      }
    }
  })

  test('Dynamic content updates should be announced', async ({ page }) => {
    await page.goto('/dashboard')
    
    // Look for live regions
    const liveRegions = await page.locator('[aria-live], [role="status"], [role="alert"]').count()
    expect(liveRegions).toBeGreaterThan(0)
    
    // Test that loading states are announced
    const loadingIndicators = await page.locator('[aria-label*="loading"], [aria-label*="로딩"]').count()
    // Loading indicators should exist or be properly managed
  })
})