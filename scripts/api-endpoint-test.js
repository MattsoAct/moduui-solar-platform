#!/usr/bin/env node

/**
 * API 엔드포인트 테스트 스크립트
 * 다양한 API 엔드포인트들의 상태를 확인
 */

const http = require('http');

class ApiTester {
  constructor(baseUrl = 'http://localhost:3000') {
    this.baseUrl = baseUrl;
    this.results = [];
  }

  async makeRequest(endpoint, options = {}) {
    return new Promise((resolve) => {
      const url = `${this.baseUrl}${endpoint}`;
      const requestOptions = {
        method: options.method || 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        },
        timeout: 5000
      };

      const req = http.request(url, requestOptions, (res) => {
        let data = '';
        
        res.on('data', (chunk) => {
          data += chunk;
        });
        
        res.on('end', () => {
          try {
            const parsedData = res.headers['content-type']?.includes('application/json') 
              ? JSON.parse(data) 
              : data;
              
            resolve({
              success: res.statusCode >= 200 && res.statusCode < 400,
              statusCode: res.statusCode,
              data: parsedData,
              headers: res.headers
            });
          } catch (parseError) {
            resolve({
              success: res.statusCode >= 200 && res.statusCode < 400,
              statusCode: res.statusCode,
              data: data.substring(0, 200) + (data.length > 200 ? '...' : ''),
              headers: res.headers
            });
          }
        });
      });

      req.on('error', (error) => {
        resolve({
          success: false,
          error: error.message
        });
      });

      req.setTimeout(5000, () => {
        req.destroy();
        resolve({
          success: false,
          error: 'Request timeout'
        });
      });

      if (options.body) {
        req.write(JSON.stringify(options.body));
      }

      req.end();
    });
  }

  async testEndpoint(name, endpoint, expectedStatus = 200, options = {}) {
    console.log(`Testing ${name}...`);
    
    const result = await this.makeRequest(endpoint, options);
    
    const testResult = {
      name,
      endpoint,
      success: result.success,
      statusCode: result.statusCode,
      expectedStatus,
      error: result.error,
      responseTime: Date.now()
    };

    if (result.success) {
      console.log(`✅ ${name}: ${result.statusCode}`);
      if (result.data && typeof result.data === 'object') {
        console.log(`   Response keys: ${Object.keys(result.data).join(', ')}`);
      }
    } else {
      console.log(`❌ ${name}: ${result.statusCode || 'ERROR'} - ${result.error || 'Unknown error'}`);
    }

    this.results.push(testResult);
    return testResult;
  }

  async runTests() {
    console.log('🚀 Starting API endpoint tests...\n');

    // 기본 엔드포인트들
    await this.testEndpoint('Health Check', '/api/health');
    await this.testEndpoint('Metrics', '/api/metrics');
    
    // 프로젝트 관련
    await this.testEndpoint('Projects List', '/api/projects');
    await this.testEndpoint('Project Detail', '/api/projects/1', 404); // 데이터가 없으면 404 예상
    
    // 인증 관련 (인증 없이 접근)
    await this.testEndpoint('Auth Me (No Auth)', '/api/auth/me', 401); // 인증 없으면 401 예상
    
    // 투자 관련 (인증 없이 접근)
    await this.testEndpoint('Investments (No Auth)', '/api/investments', 401); // 인증 없으면 401 예상
    
    // 대시보드 (인증 없이 접근)
    await this.testEndpoint('Dashboard (No Auth)', '/api/dashboard', 401); // 인증 없으면 401 예상
    
    // 관리자 (인증 없이 접근)
    await this.testEndpoint('Admin Stats (No Auth)', '/api/admin/stats', 401); // 인증 없으면 401 예상
    
    // 알림 관련
    await this.testEndpoint('Notification Preferences (No Auth)', '/api/notifications/preferences', 401);
    
    // 문서 관련
    await this.testEndpoint('Member Certificate (No Auth)', '/api/documents/member-certificate', 401);
    
    // 결제 관련
    await this.testEndpoint('Payment Status', '/api/payments/status', 400); // 파라미터 없으면 400 예상
    
    // 검증 관련
    await this.testEndpoint('Identity Verification', '/api/verification/identity', 405); // GET 메서드 지원 안하면 405
    
    console.log('\n📊 Test Summary:');
    this.printSummary();
  }

  printSummary() {
    const total = this.results.length;
    const passed = this.results.filter(r => r.success || r.statusCode === r.expectedStatus).length;
    const failed = total - passed;

    console.log(`Total Tests: ${total}`);
    console.log(`Passed: ${passed}`);
    console.log(`Failed: ${failed}`);
    console.log(`Success Rate: ${Math.round((passed / total) * 100)}%`);

    if (failed > 0) {
      console.log('\n❌ Failed Tests:');
      this.results
        .filter(r => !r.success && r.statusCode !== r.expectedStatus)
        .forEach(r => {
          console.log(`  - ${r.name}: ${r.statusCode || 'ERROR'} (expected ${r.expectedStatus})`);
        });
    }

    console.log('\n📋 Detailed Results:');
    console.table(this.results.map(r => ({
      Endpoint: r.name,
      Status: r.statusCode || 'ERROR',
      Expected: r.expectedStatus,
      Result: r.success || r.statusCode === r.expectedStatus ? '✅' : '❌'
    })));
  }
}

// 실행
async function main() {
  const tester = new ApiTester();
  await tester.runTests();
}

if (require.main === module) {
  main();
}

module.exports = ApiTester;