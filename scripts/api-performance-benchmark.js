#!/usr/bin/env node

/**
 * API Performance Benchmarking Script
 * 
 * Tests API response times, use case performance, and caching effectiveness
 */

const { performance } = require('perf_hooks');
const fs = require('fs');
const path = require('path');

class APIPerformanceBenchmark {
  constructor() {
    this.results = [];
    this.baseURL = process.env.API_BASE_URL || 'http://localhost:3000';
  }

  async runBenchmark() {
    console.log('🚀 Starting API Performance Benchmark...\n');

    // Test scenarios
    await this.testDashboardAPI();
    await this.testInvestmentAPI();
    await this.testProjectAPI();
    await this.testAuthAPI();
    await this.testCachingEffectiveness();
    await this.testConcurrentRequests();

    // Generate report
    this.generateReport();
  }

  async testDashboardAPI() {
    console.log('📊 Testing Dashboard API Performance...');

    // Test dashboard summary endpoint
    await this.runAPITest('Dashboard Summary', async () => {
      const response = await fetch(`${this.baseURL}/api/dashboard`, {
        headers: {
          'x-user-id': 'test-user-id',
          'Authorization': 'Bearer test-token'
        }
      });
      return response.json();
    });

    // Test dashboard with different user IDs
    await this.runAPITest('Dashboard Multiple Users', async () => {
      const userIds = ['user1', 'user2', 'user3', 'user4', 'user5'];
      const promises = userIds.map(userId => 
        fetch(`${this.baseURL}/api/dashboard`, {
          headers: {
            'x-user-id': userId,
            'Authorization': 'Bearer test-token'
          }
        })
      );
      
      const responses = await Promise.all(promises);
      return Promise.all(responses.map(r => r.json()));
    });
  }

  async testInvestmentAPI() {
    console.log('💰 Testing Investment API Performance...');

    await this.runAPITest('Investment List', async () => {
      const response = await fetch(`${this.baseURL}/api/investments`, {
        headers: {
          'x-user-id': 'test-user-id',
          'Authorization': 'Bearer test-token'
        }
      });
      return response.json();
    });

    await this.runAPITest('Investment Creation', async () => {
      const response = await fetch(`${this.baseURL}/api/investments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': 'test-user-id',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify({
          projectId: 'test-project-id',
          amount: 1000000,
          type: 'CONTRIBUTION'
        })
      });
      return response.json();
    });
  }

  async testProjectAPI() {
    console.log('🏗️ Testing Project API Performance...');

    await this.runAPITest('Project List', async () => {
      const response = await fetch(`${this.baseURL}/api/projects`);
      return response.json();
    });

    await this.runAPITest('Project Search', async () => {
      const response = await fetch(`${this.baseURL}/api/projects?search=solar&location=seoul`);
      return response.json();
    });

    await this.runAPITest('Project Details', async () => {
      const response = await fetch(`${this.baseURL}/api/projects/test-project-id`);
      return response.json();
    });
  }

  async testAuthAPI() {
    console.log('🔐 Testing Authentication API Performance...');

    await this.runAPITest('Login', async () => {
      const response = await fetch(`${this.baseURL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'testpassword'
        })
      });
      return response.json();
    });

    await this.runAPITest('Token Validation', async () => {
      const response = await fetch(`${this.baseURL}/api/auth/me`, {
        headers: {
          'Authorization': 'Bearer test-token'
        }
      });
      return response.json();
    });
  }

  async testCachingEffectiveness() {
    console.log('🗄️ Testing Caching Effectiveness...');

    // Test cache hit vs miss performance
    const endpoint = `${this.baseURL}/api/dashboard`;
    const headers = {
      'x-user-id': 'cache-test-user',
      'Authorization': 'Bearer test-token'
    };

    // First request (cache miss)
    const missStart = performance.now();
    const missResponse = await fetch(endpoint, { headers });
    const missTime = performance.now() - missStart;
    const missData = await missResponse.json();

    // Second request (cache hit)
    const hitStart = performance.now();
    const hitResponse = await fetch(endpoint, { headers });
    const hitTime = performance.now() - hitStart;
    const hitData = await hitResponse.json();

    const improvement = ((missTime - hitTime) / missTime * 100).toFixed(2);

    this.results.push({
      testName: 'Cache Effectiveness',
      cacheMissTime: Math.round(missTime * 100) / 100,
      cacheHitTime: Math.round(hitTime * 100) / 100,
      improvement: `${improvement}%`,
      cacheStatus: {
        miss: missResponse.headers.get('x-cache'),
        hit: hitResponse.headers.get('x-cache')
      }
    });

    console.log(`  Cache Miss: ${missTime.toFixed(2)}ms`);
    console.log(`  Cache Hit: ${hitTime.toFixed(2)}ms`);
    console.log(`  Improvement: ${improvement}%`);
  }

  async testConcurrentRequests() {
    console.log('⚡ Testing Concurrent Request Performance...');

    const concurrencyLevels = [1, 5, 10, 20, 50];
    
    for (const concurrency of concurrencyLevels) {
      await this.runConcurrencyTest(concurrency);
    }
  }

  async runConcurrencyTest(concurrency) {
    const endpoint = `${this.baseURL}/api/dashboard`;
    const headers = {
      'x-user-id': `concurrent-test-${Math.random()}`,
      'Authorization': 'Bearer test-token'
    };

    const startTime = performance.now();
    
    const promises = Array(concurrency).fill().map(() => 
      fetch(endpoint, { headers }).then(r => r.json())
    );

    try {
      await Promise.all(promises);
      const totalTime = performance.now() - startTime;
      const avgTime = totalTime / concurrency;

      this.results.push({
        testName: `Concurrent Requests (${concurrency})`,
        totalTime: Math.round(totalTime * 100) / 100,
        averageTime: Math.round(avgTime * 100) / 100,
        requestsPerSecond: Math.round((concurrency / (totalTime / 1000)) * 100) / 100,
        concurrency
      });

      console.log(`  ${concurrency} concurrent requests: ${totalTime.toFixed(2)}ms total, ${avgTime.toFixed(2)}ms avg`);
    } catch (error) {
      console.error(`  ❌ Concurrency test failed for ${concurrency} requests:`, error.message);
    }
  }

  async runAPITest(testName, testFn, iterations = 5) {
    const times = [];
    let errors = 0;

    for (let i = 0; i < iterations; i++) {
      const start = performance.now();
      try {
        await testFn();
        const end = performance.now();
        times.push(end - start);
      } catch (error) {
        errors++;
        console.warn(`  ⚠️ Test iteration ${i + 1} failed:`, error.message);
      }
    }

    if (times.length === 0) {
      console.error(`  ❌ All iterations failed for ${testName}`);
      return;
    }

    const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
    const minTime = Math.min(...times);
    const maxTime = Math.max(...times);
    const errorRate = (errors / iterations) * 100;

    const result = {
      testName,
      avgTime: Math.round(avgTime * 100) / 100,
      minTime: Math.round(minTime * 100) / 100,
      maxTime: Math.round(maxTime * 100) / 100,
      errorRate: Math.round(errorRate * 100) / 100,
      iterations: times.length,
      errors
    };

    this.results.push(result);

    console.log(`  📊 ${testName}: ${result.avgTime}ms avg (${result.minTime}-${result.maxTime}ms)`);
    if (errors > 0) {
      console.log(`  ⚠️ Error rate: ${errorRate}%`);
    }
  }

  generateReport() {
    console.log('\n📋 Performance Benchmark Report');
    console.log('=' .repeat(60));

    // API Performance Summary
    const apiTests = this.results.filter(r => r.testName && !r.testName.includes('Concurrent'));
    const avgResponseTime = apiTests.reduce((sum, test) => sum + test.avgTime, 0) / apiTests.length;
    
    console.log(`\n📈 API Performance Summary:`);
    console.log(`  Average Response Time: ${avgResponseTime.toFixed(2)}ms`);
    console.log(`  Total Tests: ${apiTests.length}`);
    
    const slowTests = apiTests.filter(test => test.avgTime > 1000);
    const fastTests = apiTests.filter(test => test.avgTime < 200);
    
    console.log(`  🟢 Fast APIs (< 200ms): ${fastTests.length}`);
    console.log(`  🟡 Medium APIs (200-1000ms): ${apiTests.length - slowTests.length - fastTests.length}`);
    console.log(`  🔴 Slow APIs (> 1000ms): ${slowTests.length}`);

    // Caching Analysis
    const cacheTest = this.results.find(r => r.testName === 'Cache Effectiveness');
    if (cacheTest) {
      console.log(`\n🗄️ Caching Analysis:`);
      console.log(`  Cache Miss Time: ${cacheTest.cacheMissTime}ms`);
      console.log(`  Cache Hit Time: ${cacheTest.cacheHitTime}ms`);
      console.log(`  Performance Improvement: ${cacheTest.improvement}`);
    }

    // Concurrency Analysis
    const concurrencyTests = this.results.filter(r => r.testName && r.testName.includes('Concurrent'));
    if (concurrencyTests.length > 0) {
      console.log(`\n⚡ Concurrency Analysis:`);
      concurrencyTests.forEach(test => {
        console.log(`  ${test.concurrency} requests: ${test.requestsPerSecond} req/sec`);
      });
    }

    // Recommendations
    console.log(`\n💡 Performance Recommendations:`);
    
    if (slowTests.length > 0) {
      console.log(`  • Optimize ${slowTests.length} slow API endpoints`);
      slowTests.forEach(test => {
        console.log(`    - ${test.testName}: ${test.avgTime}ms`);
      });
    }
    
    if (cacheTest && parseFloat(cacheTest.improvement) < 50) {
      console.log(`  • Improve caching strategy - current improvement is only ${cacheTest.improvement}`);
    }
    
    const highErrorTests = apiTests.filter(test => test.errorRate > 5);
    if (highErrorTests.length > 0) {
      console.log(`  • Fix error-prone endpoints:`);
      highErrorTests.forEach(test => {
        console.log(`    - ${test.testName}: ${test.errorRate}% error rate`);
      });
    }

    if (slowTests.length === 0 && highErrorTests.length === 0) {
      console.log(`  • API performance is excellent! 🎉`);
      console.log(`  • Continue monitoring and maintain current optimization levels`);
    }

    // Save detailed report
    const reportPath = path.join(__dirname, '../api-performance-report.json');
    const detailedReport = {
      timestamp: new Date().toISOString(),
      summary: {
        totalTests: apiTests.length,
        averageResponseTime: avgResponseTime,
        fastAPIs: fastTests.length,
        slowAPIs: slowTests.length,
        errorRate: apiTests.reduce((sum, test) => sum + test.errorRate, 0) / apiTests.length
      },
      results: this.results
    };

    fs.writeFileSync(reportPath, JSON.stringify(detailedReport, null, 2));
    console.log(`\n📄 Detailed report saved to: ${reportPath}`);
  }
}

async function runBenchmark() {
  const benchmark = new APIPerformanceBenchmark();
  
  try {
    await benchmark.runBenchmark();
  } catch (error) {
    console.error('❌ Benchmark failed:', error);
    process.exit(1);
  }
}

// Run benchmark if called directly
if (require.main === module) {
  runBenchmark().catch(console.error);
}

module.exports = { APIPerformanceBenchmark, runBenchmark };