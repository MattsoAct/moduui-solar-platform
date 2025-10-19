import { performance } from 'perf_hooks'

describe('API Performance Tests', () => {
  const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000/api'
  const PERFORMANCE_THRESHOLD = 1000 // 1 second

  const measureApiPerformance = async (url: string, options?: RequestInit) => {
    const start = performance.now()
    const response = await fetch(`${API_BASE_URL}${url}`, options)
    const end = performance.now()
    
    return {
      response,
      duration: end - start,
      status: response.status
    }
  }

  describe('Authentication APIs', () => {
    it('should respond to login within performance threshold', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'Password123!'
      }

      const result = await measureApiPerformance('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData)
      })

      expect(result.duration).toBeLessThan(PERFORMANCE_THRESHOLD)
      expect(result.status).toBe(200)
    })

    it('should respond to registration within performance threshold', async () => {
      const registerData = {
        email: `test${Date.now()}@example.com`,
        password: 'Password123!',
        phoneNumber: '010-1234-5678'
      }

      const result = await measureApiPerformance('/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registerData)
      })

      expect(result.duration).toBeLessThan(PERFORMANCE_THRESHOLD)
    })
  })

  describe('Projects APIs', () => {
    it('should load projects list within performance threshold', async () => {
      const result = await measureApiPerformance('/projects')

      expect(result.duration).toBeLessThan(PERFORMANCE_THRESHOLD)
      expect(result.status).toBe(200)
    })

    it('should handle projects pagination efficiently', async () => {
      const result = await measureApiPerformance('/projects?page=1&limit=20')

      expect(result.duration).toBeLessThan(PERFORMANCE_THRESHOLD)
      expect(result.status).toBe(200)
    })

    it('should search projects efficiently', async () => {
      const result = await measureApiPerformance('/projects?search=태양광')

      expect(result.duration).toBeLessThan(PERFORMANCE_THRESHOLD)
      expect(result.status).toBe(200)
    })
  })

  describe('Dashboard APIs', () => {
    let authToken: string

    beforeAll(async () => {
      // Get auth token for authenticated requests
      const loginResult = await measureApiPerformance('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'Password123!'
        })
      })

      const loginData = await loginResult.response.json()
      authToken = loginData.token
    })

    it('should load dashboard data within performance threshold', async () => {
      const result = await measureApiPerformance('/dashboard', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      })

      expect(result.duration).toBeLessThan(PERFORMANCE_THRESHOLD)
      expect(result.status).toBe(200)
    })

    it('should load investment history efficiently', async () => {
      const result = await measureApiPerformance('/dashboard/investments', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      })

      expect(result.duration).toBeLessThan(PERFORMANCE_THRESHOLD)
      expect(result.status).toBe(200)
    })

    it('should load dividend history efficiently', async () => {
      const result = await measureApiPerformance('/dashboard/dividends', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      })

      expect(result.duration).toBeLessThan(PERFORMANCE_THRESHOLD)
      expect(result.status).toBe(200)
    })
  })

  describe('Load Testing', () => {
    it('should handle concurrent requests to projects API', async () => {
      const concurrentRequests = 10
      const promises = Array(concurrentRequests).fill(null).map(() => 
        measureApiPerformance('/projects')
      )

      const results = await Promise.all(promises)

      // All requests should complete within threshold
      results.forEach(result => {
        expect(result.duration).toBeLessThan(PERFORMANCE_THRESHOLD * 2) // Allow 2x threshold for concurrent load
        expect(result.status).toBe(200)
      })

      // Average response time should be reasonable
      const averageTime = results.reduce((sum, result) => sum + result.duration, 0) / results.length
      expect(averageTime).toBeLessThan(PERFORMANCE_THRESHOLD)
    })

    it('should handle burst requests without significant degradation', async () => {
      const burstSize = 20
      const maxDegradation = 3 // Allow 3x slower under load

      // Measure baseline performance
      const baseline = await measureApiPerformance('/projects')

      // Create burst of requests
      const burstPromises = Array(burstSize).fill(null).map(() => 
        measureApiPerformance('/projects')
      )

      const burstResults = await Promise.all(burstPromises)

      // Check that performance doesn't degrade too much
      const maxBurstTime = Math.max(...burstResults.map(r => r.duration))
      expect(maxBurstTime).toBeLessThan(baseline.duration * maxDegradation)
    })
  })

  describe('Memory and Resource Usage', () => {
    it('should not cause memory leaks in repeated requests', async () => {
      const iterations = 50
      const memoryUsageBefore = process.memoryUsage()

      // Make repeated requests
      for (let i = 0; i < iterations; i++) {
        await measureApiPerformance('/projects')
      }

      const memoryUsageAfter = process.memoryUsage()
      
      // Memory usage should not increase dramatically
      const memoryIncrease = memoryUsageAfter.heapUsed - memoryUsageBefore.heapUsed
      const memoryIncreasePercent = (memoryIncrease / memoryUsageBefore.heapUsed) * 100

      expect(memoryIncreasePercent).toBeLessThan(50) // Less than 50% increase
    })
  })

  describe('Database Query Performance', () => {
    it('should execute complex queries within threshold', async () => {
      // Test complex query with joins and aggregations
      const result = await measureApiPerformance('/admin/stats', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      })

      expect(result.duration).toBeLessThan(PERFORMANCE_THRESHOLD * 2) // Allow 2x for complex queries
    })

    it('should handle large dataset queries efficiently', async () => {
      // Test query with large result set
      const result = await measureApiPerformance('/projects?limit=100')

      expect(result.duration).toBeLessThan(PERFORMANCE_THRESHOLD * 1.5)
      expect(result.status).toBe(200)
    })
  })
})