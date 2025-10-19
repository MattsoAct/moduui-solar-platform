/**
 * 종합 시스템 테스트
 * Task 20: 전체 시스템의 통합 테스트 및 사용자 시나리오 검증
 */

import { test, expect, Page } from '@playwright/test';

class SystemTestSuite {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async navigateToHome() {
    await this.page.goto('/');
    await expect(this.page).toHaveTitle(/모두의 태양광/);
  }

  async registerNewUser(userData: {
    email: string;
    password: string;
    name: string;
    phone: string;
  }) {
    await this.page.goto('/auth/register');
    await this.page.fill('[data-testid="email"]', userData.email);
    await this.page.fill('[data-testid="password"]', userData.password);
    await this.page.fill('[data-testid="name"]', userData.name);
    await this.page.fill('[data-testid="phone"]', userData.phone);
    await this.page.click('[data-testid="register-submit"]');
  }

  async loginUser(email: string, password: string) {
    await this.page.goto('/auth/login');
    await this.page.fill('[data-testid="email"]', email);
    await this.page.fill('[data-testid="password"]', password);
    await this.page.click('[data-testid="login-submit"]');
    await expect(this.page).toHaveURL('/dashboard');
  }

  async makeInvestment(projectId: string, amount: number) {
    await this.page.goto(`/projects/${projectId}`);
    await this.page.fill('[data-testid="investment-amount"]', amount.toString());
    await this.page.click('[data-testid="invest-button"]');
    await this.page.click('[data-testid="confirm-investment"]');
  }
}

test.describe('종합 시스템 테스트', () => {
  let systemTest: SystemTestSuite;

  test.beforeEach(async ({ page }) => {
    systemTest = new SystemTestSuite(page);
  });

  test('전체 사용자 여정 테스트', async ({ page }) => {
    const userData = {
      email: `test${Date.now()}@example.com`,
      password: 'TestPassword123!',
      name: '테스트사용자',
      phone: '010-1234-5678'
    };

    // 1. 홈페이지 접근
    await systemTest.navigateToHome();

    // 2. 회원가입
    await systemTest.registerNewUser(userData);
    await expect(page.locator('[data-testid="success-message"]')).toBeVisible();

    // 3. 로그인
    await systemTest.loginUser(userData.email, userData.password);

    // 4. 대시보드 확인
    await expect(page.locator('[data-testid="dashboard-title"]')).toBeVisible();

    // 5. 프로젝트 목록 확인
    await page.goto('/projects');
    await expect(page.locator('[data-testid="project-card"]').first()).toBeVisible();

    // 6. 투자 진행 (모의)
    const firstProject = page.locator('[data-testid="project-card"]').first();
    const projectId = await firstProject.getAttribute('data-project-id');
    if (projectId) {
      await systemTest.makeInvestment(projectId, 100000);
      await expect(page.locator('[data-testid="investment-success"]')).toBeVisible();
    }
  });

  test('API 엔드포인트 상태 확인', async ({ page }) => {
    const endpoints = [
      '/api/health',
      '/api/projects',
      '/api/auth/me'
    ];

    for (const endpoint of endpoints) {
      const response = await page.request.get(endpoint);
      expect(response.status()).toBeLessThan(500);
    }
  });

  test('성능 기준 검증', async ({ page }) => {
    const startTime = Date.now();
    await systemTest.navigateToHome();
    const loadTime = Date.now() - startTime;
    
    // 페이지 로드 시간이 3초 이내여야 함
    expect(loadTime).toBeLessThan(3000);
  });

  test('접근성 기본 검증', async ({ page }) => {
    await systemTest.navigateToHome();
    
    // 기본 접근성 요소 확인
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('[role="main"]')).toBeVisible();
    await expect(page.locator('[role="navigation"]')).toBeVisible();
  });
});