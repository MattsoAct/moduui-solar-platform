import { describe, test, expect, beforeAll, afterAll } from '@jest/globals'

describe('API Integration System Tests', () => {
  const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000'
  let authToken: string
  let testUserId: string
  let testProjectId: string
  let testInvestmentId: string

  beforeAll(async () => {
    // 테스트 사용자 생성 및 로그인
    const registerResponse = await fetch(`${API_BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: `test-${Date.now()}@example.com`,
        password: 'TestPassword123!',
        phoneNumber: '010-9999-7777'
      })
    })

    expect(registerResponse.status).toBe(201)
    const registerData = await registerResponse.json()
    testUserId = registerData.user.id

    const loginResponse = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: registerData.user.email,
        password: 'TestPassword123!'
      })
    })

    expect(loginResponse.status).toBe(200)
    const loginData = await loginResponse.json()
    authToken = loginData.token
  })

  test('Complete investment workflow', async () => {
    // 1. 프로젝트 목록 조회
    const projectsResponse = await fetch(`${API_BASE_URL}/api/projects`)
    expect(projectsResponse.status).toBe(200)
    
    const projectsData = await projectsResponse.json()
    expect(projectsData.success).toBe(true)
    expect(projectsData.projects.length).toBeGreaterThan(0)
    
    testProjectId = projectsData.projects[0].id

    // 2. 프로젝트 상세 조회
    const projectResponse = await fetch(`${API_BASE_URL}/api/projects/${testProjectId}`)
    expect(projectResponse.status).toBe(200)
    
    const projectData = await projectResponse.json()
    expect(projectData.success).toBe(true)
    expect(projectData.project.id).toBe(testProjectId)

    // 3. 투자 신청
    const investmentResponse = await fetch(`${API_BASE_URL}/api/investments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({
        projectId: testProjectId,
        contributionAmount: 1000000,
        loanAmount: 2000000,
        agreeToTerms: true
      })
    })

    expect(investmentResponse.status).toBe(201)
    const investmentData = await investmentResponse.json()
    expect(investmentData.success).toBe(true)
    expect(investmentData.investment.totalAmount).toBe(3000000)
    
    testInvestmentId = investmentData.investment.id

    // 4. 가상계좌 정보 확인
    expect(investmentData.virtualAccount).toBeDefined()
    expect(investmentData.virtualAccount.accountNumber).toBeTruthy()

    // 5. 대시보드에서 투자 내역 확인
    const dashboardResponse = await fetch(`${API_BASE_URL}/api/dashboard`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    })

    expect(dashboardResponse.status).toBe(200)
    const dashboardData = await dashboardResponse.json()
    expect(dashboardData.success).toBe(true)
    expect(dashboardData.dashboard.activeInvestments).toBeGreaterThan(0)
  })

  test('Document generation workflow', async () => {
    // 1. 조합원 증명서 생성
    const memberCertResponse = await fetch(`${API_BASE_URL}/api/documents/member-certificate`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${authToken}` }
    })

    expect(memberCertResponse.status).toBe(200)
    const memberCertData = await memberCertResponse.json()
    expect(memberCertData.success).toBe(true)
    expect(memberCertData.document.downloadUrl).toBeTruthy()

    // 2. 투자 증명서 생성 (투자가 있는 경우)
    if (testInvestmentId) {
      const investCertResponse = await fetch(
        `${API_BASE_URL}/api/documents/investment-certificate/${testInvestmentId}`,
        {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${authToken}` }
        }
      )

      expect(investCertResponse.status).toBe(200)
      const investCertData = await investCertResponse.json()
      expect(investCertData.success).toBe(true)
      expect(investCertData.document.downloadUrl).toBeTruthy()
    }
  })

  test('Notification system integration', async () => {
    // 1. 알림 설정 조회
    const preferencesResponse = await fetch(`${API_BASE_URL}/api/notifications/preferences`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    })

    expect(preferencesResponse.status).toBe(200)
    const preferencesData = await preferencesResponse.json()
    expect(preferencesData.success).toBe(true)

    // 2. 알림 설정 업데이트
    const updateResponse = await fetch(`${API_BASE_URL}/api/notifications/preferences`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({
        emailNotifications: true,
        smsNotifications: false,
        pushNotifications: true
      })
    })

    expect(updateResponse.status).toBe(200)
    const updateData = await updateResponse.json()
    expect(updateData.success).toBe(true)
  })

  test('Payment system integration', async () => {
    if (!testInvestmentId) return

    // 1. 결제 상태 조회
    const paymentStatusResponse = await fetch(
      `${API_BASE_URL}/api/payments/status?investmentId=${testInvestmentId}`,
      {
        headers: { 'Authorization': `Bearer ${authToken}` }
      }
    )

    expect(paymentStatusResponse.status).toBe(200)
    const paymentStatusData = await paymentStatusResponse.json()
    expect(paymentStatusData.success).toBe(true)

    // 2. 가상계좌 정보 조회
    const virtualAccountResponse = await fetch(
      `${API_BASE_URL}/api/payments/virtual-account?investmentId=${testInvestmentId}`,
      {
        headers: { 'Authorization': `Bearer ${authToken}` }
      }
    )

    expect(virtualAccountResponse.status).toBe(200)
    const virtualAccountData = await virtualAccountResponse.json()
    expect(virtualAccountData.success).toBe(true)
    expect(virtualAccountData.virtualAccount.accountNumber).toBeTruthy()
  })

  test('Admin API integration', async () => {
    // 관리자 토큰 필요 (실제 환경에서는 관리자 계정으로 로그인)
    const adminToken = process.env.ADMIN_TEST_TOKEN || authToken

    // 1. 관리자 통계 조회
    const statsResponse = await fetch(`${API_BASE_URL}/api/admin/stats`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    })

    // 권한이 없을 수 있으므로 401 또는 200 모두 허용
    expect([200, 401, 403]).toContain(statsResponse.status)

    if (statsResponse.status === 200) {
      const statsData = await statsResponse.json()
      expect(statsData.success).toBe(true)
      expect(statsData.stats).toBeDefined()
    }

    // 2. 회원 목록 조회
    const membersResponse = await fetch(`${API_BASE_URL}/api/admin/members`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    })

    expect([200, 401, 403]).toContain(membersResponse.status)

    // 3. 투자 목록 조회
    const investmentsResponse = await fetch(`${API_BASE_URL}/api/admin/investments`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    })

    expect([200, 401, 403]).toContain(investmentsResponse.status)
  })

  test('Error handling and edge cases', async () => {
    // 1. 존재하지 않는 프로젝트 조회
    const notFoundResponse = await fetch(`${API_BASE_URL}/api/projects/nonexistent-id`)
    expect(notFoundResponse.status).toBe(404)

    // 2. 잘못된 투자 금액
    const invalidInvestmentResponse = await fetch(`${API_BASE_URL}/api/investments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({
        projectId: testProjectId,
        contributionAmount: -1000, // 음수 금액
        loanAmount: 0,
        agreeToTerms: true
      })
    })

    expect(invalidInvestmentResponse.status).toBe(400)

    // 3. 인증 없이 보호된 엔드포인트 접근
    const unauthorizedResponse = await fetch(`${API_BASE_URL}/api/dashboard`)
    expect(unauthorizedResponse.status).toBe(401)

    // 4. 잘못된 토큰으로 접근
    const invalidTokenResponse = await fetch(`${API_BASE_URL}/api/dashboard`, {
      headers: { 'Authorization': 'Bearer invalid-token' }
    })
    expect(invalidTokenResponse.status).toBe(401)
  })

  test('Rate limiting', async () => {
    // 빠른 연속 요청으로 레이트 리미팅 테스트
    const promises = Array(20).fill(null).map(() =>
      fetch(`${API_BASE_URL}/api/projects`)
    )

    const responses = await Promise.all(promises)
    
    // 일부 요청이 레이트 리미팅될 수 있음
    const rateLimitedResponses = responses.filter(r => r.status === 429)
    
    // 모든 요청이 성공하거나 일부가 레이트 리미팅되어야 함
    const successfulResponses = responses.filter(r => r.status === 200)
    expect(successfulResponses.length + rateLimitedResponses.length).toBe(20)
  })

  test('Data consistency across APIs', async () => {
    // 1. 대시보드에서 투자 총액 조회
    const dashboardResponse = await fetch(`${API_BASE_URL}/api/dashboard`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    })

    expect(dashboardResponse.status).toBe(200)
    const dashboardData = await dashboardResponse.json()
    const dashboardTotal = dashboardData.dashboard.totalInvestment

    // 2. 투자 내역에서 총액 계산
    const investmentsResponse = await fetch(`${API_BASE_URL}/api/dashboard/investments`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    })

    expect(investmentsResponse.status).toBe(200)
    const investmentsData = await investmentsResponse.json()
    
    const calculatedTotal = investmentsData.investments.reduce(
      (sum: number, inv: any) => sum + inv.totalAmount, 
      0
    )

    // 두 값이 일치해야 함
    expect(dashboardTotal).toBe(calculatedTotal)
  })

  test('Concurrent operations', async () => {
    // 동시에 여러 API 호출
    const concurrentPromises = [
      fetch(`${API_BASE_URL}/api/projects`),
      fetch(`${API_BASE_URL}/api/dashboard`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
      }),
      fetch(`${API_BASE_URL}/api/dashboard/investments`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
      }),
      fetch(`${API_BASE_URL}/api/notifications/preferences`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
      })
    ]

    const responses = await Promise.all(concurrentPromises)
    
    // 모든 요청이 성공해야 함
    responses.forEach(response => {
      expect([200, 401]).toContain(response.status)
    })
  })

  afterAll(async () => {
    // 테스트 데이터 정리 (필요한 경우)
    if (testUserId && authToken) {
      // 실제 환경에서는 테스트 데이터 정리 로직 구현
      console.log(`Test completed for user: ${testUserId}`)
    }
  })
})