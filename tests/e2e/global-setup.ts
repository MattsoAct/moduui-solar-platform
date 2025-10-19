import { chromium, FullConfig } from '@playwright/test'

async function globalSetup(config: FullConfig) {
  console.log('🚀 Starting global setup for E2E tests...')
  
  // Start browser for setup
  const browser = await chromium.launch()
  const page = await browser.newPage()
  
  try {
    // Wait for the application to be ready
    console.log('⏳ Waiting for application to be ready...')
    await page.goto(config.projects[0].use.baseURL || 'http://localhost:3000')
    await page.waitForLoadState('networkidle')
    
    // Setup test data if needed
    console.log('📊 Setting up test data...')
    
    // You can add API calls here to set up test data
    // For example, create test users, projects, etc.
    
    console.log('✅ Global setup completed successfully')
  } catch (error) {
    console.error('❌ Global setup failed:', error)
    throw error
  } finally {
    await browser.close()
  }
}

export default globalSetup