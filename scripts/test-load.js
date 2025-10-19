#!/usr/bin/env node

/**
 * 부하 테스트 스크립트
 * Task 20: API 엔드포인트의 부하 테스트 및 성능 검증
 */

const http = require('http');
const https = require('https');
const { URL } = require('url');

class LoadTester {
  constructor(options = {}) {
    this.baseUrl = options.baseUrl || 'http://localhost:3000';
    this.concurrency = options.concurrency || 10;
    this.duration = options.duration || 30; // seconds
    this.rampUp = options.rampUp || 5; // seconds
    this.results = {
      requests: 0,
      responses: 0,
      errors: 0,
      timeouts: 0,
      responseTimes: [],
      errorTypes: {},
      statusCodes: {}
    };
    this.startTime = null;
    this.endTime = null;
  }

  log(message, type = 'info') {
    const timestamp = new Date().toISOString();
    const colors = {
      info: '\x1b[36m',
      success: '\x1b[32m',
      warning: '\x1b[33m',
      error: '\x1b[31m',
      reset: '\x1b[0m'
    };
    
    console.log(`${colors[type]}[${timestamp}] ${message}${colors.reset}`);
  }

  async makeRequest(endpoint, options = {}) {
    return new Promise((resolve) => {
      const url = new URL(endpoint, this.baseUrl);
      const requestOptions = {
        hostname: url.hostname,
        port: url.port || (url.protocol === 'https:' ? 443 : 80),
        path: url.pathname + url.search,
        method: options.method || 'GET',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'LoadTester/1.0',
          ...options.headers
        },
        timeout: 10000 // 10 second timeout
      };

      const client = url.protocol === 'https:' ? https : http;
      const startTime = Date.now();

      const req = client.request(requestOptions, (res) => {
        let data = '';
        
        res.on('data', (chunk) => {
          data += chunk;
        });

        res.on('end', () => {
          const endTime = Date.now();
          const responseTime = endTime - startTime;
          
          this.results.responses++;
          this.results.responseTimes.push(responseTime);
          
          const statusCode = res.statusCode;
          this.results.statusCodes[statusCode] = (this.results.statusCodes[statusCode] || 0) + 1;

          resolve({
            success: statusCode >= 200 && statusCode < 400,
            statusCode,
            responseTime,
            data: data.length > 1000 ? data.substring(0, 1000) + '...' : data
          });
        });
      });

      req.on('error', (error) => {
        this.results.errors++;
        this.results.errorTypes[error.code] = (this.results.errorTypes[error.code] || 0) + 1;
        
        resolve({
          success: false,
          error: error.message,
          responseTime: Date.now() - startTime
        });
      });

      req.on('timeout', () => {
        this.results.timeouts++;
        req.destroy();
        
        resolve({
          success: false,
          error: 'Request timeout',
          responseTime: 10000
        });
      });

      if (options.body) {
        req.write(JSON.stringify(options.body));
      }

      req.end();
      this.results.requests++;
    });
  }

  async runScenario(scenario) {
    const { name, endpoint, method, body, headers, weight = 1 } = scenario;
    
    const results = [];
    for (let i = 0; i < weight; i++) {
      const result = await this.makeRequest(endpoint, { method, body, headers });
      results.push(result);
    }
    
    return { scenario: name, results };
  }

  async runLoadTest(scenarios) {
    this.log(`🚀 Starting load test with ${this.concurrency} concurrent users for ${this.duration}s`, 'info');
    this.log(`Ramp-up period: ${this.rampUp}s`, 'info');
    
    this.startTime = Date.now();
    const endTime = this.startTime + (this.duration * 1000);
    const workers = [];

    // Create worker functions
    for (let i = 0; i < this.concurrency; i++) {
      const worker = async () => {
        // Ramp-up delay
        await new Promise(resolve => setTimeout(resolve, (i / this.concurrency) * this.rampUp * 1000));
        
        while (Date.now() < endTime) {
          // Select random scenario based on weight
          const totalWeight = scenarios.reduce((sum, s) => sum + (s.weight || 1), 0);
          let random = Math.random() * totalWeight;
          let selectedScenario = scenarios[0];
          
          for (const scenario of scenarios) {
            random -= (scenario.weight || 1);
            if (random <= 0) {
              selectedScenario = scenario;
              break;
            }
          }

          await this.runScenario(selectedScenario);
          
          // Small delay between requests
          await new Promise(resolve => setTimeout(resolve, Math.random() * 100));
        }
      };

      workers.push(worker());
    }

    // Wait for all workers to complete
    await Promise.all(workers);
    this.endTime = Date.now();
    
    this.log('✅ Load test completed', 'success');
  }

  calculateStats() {
    const { responseTimes } = this.results;
    
    if (responseTimes.length === 0) {
      return {
        avg: 0,
        min: 0,
        max: 0,
        p50: 0,
        p95: 0,
        p99: 0
      };
    }

    const sorted = responseTimes.sort((a, b) => a - b);
    const sum = responseTimes.reduce((a, b) => a + b, 0);
    
    return {
      avg: Math.round(sum / responseTimes.length),
      min: sorted[0],
      max: sorted[sorted.length - 1],
      p50: sorted[Math.floor(sorted.length * 0.5)],
      p95: sorted[Math.floor(sorted.length * 0.95)],
      p99: sorted[Math.floor(sorted.length * 0.99)]
    };
  }

  generateReport() {
    const duration = (this.endTime - this.startTime) / 1000;
    const stats = this.calculateStats();
    const rps = Math.round(this.results.responses / duration);
    const errorRate = this.results.requests > 0 ? 
      Math.round((this.results.errors / this.results.requests) * 100) : 0;

    const report = {
      timestamp: new Date().toISOString(),
      configuration: {
        baseUrl: this.baseUrl,
        concurrency: this.concurrency,
        duration: this.duration,
        rampUp: this.rampUp
      },
      results: {
        duration: `${duration}s`,
        totalRequests: this.results.requests,
        totalResponses: this.results.responses,
        requestsPerSecond: rps,
        errors: this.results.errors,
        timeouts: this.results.timeouts,
        errorRate: `${errorRate}%`,
        responseTime: {
          average: `${stats.avg}ms`,
          min: `${stats.min}ms`,
          max: `${stats.max}ms`,
          p50: `${stats.p50}ms`,
          p95: `${stats.p95}ms`,
          p99: `${stats.p99}ms`
        },
        statusCodes: this.results.statusCodes,
        errorTypes: this.results.errorTypes
      }
    };

    return report;
  }

  printReport(report) {
    this.log('=== Load Test Results ===', 'info');
    
    console.log('\n📊 Performance Metrics:');
    console.table({
      'Total Requests': report.results.totalRequests,
      'Total Responses': report.results.totalResponses,
      'Requests/Second': report.results.requestsPerSecond,
      'Error Rate': report.results.errorRate,
      'Duration': report.results.duration
    });

    console.log('\n⏱️  Response Time Statistics:');
    console.table(report.results.responseTime);

    if (Object.keys(report.results.statusCodes).length > 0) {
      console.log('\n📈 Status Code Distribution:');
      console.table(report.results.statusCodes);
    }

    if (Object.keys(report.results.errorTypes).length > 0) {
      console.log('\n❌ Error Types:');
      console.table(report.results.errorTypes);
    }

    // Performance assessment
    const rps = report.results.requestsPerSecond;
    const avgResponseTime = parseInt(report.results.responseTime.average);
    const errorRate = parseInt(report.results.errorRate);

    console.log('\n🎯 Performance Assessment:');
    
    if (rps >= 100) {
      this.log('✅ Excellent throughput (≥100 RPS)', 'success');
    } else if (rps >= 50) {
      this.log('✅ Good throughput (≥50 RPS)', 'success');
    } else {
      this.log('⚠️  Low throughput (<50 RPS)', 'warning');
    }

    if (avgResponseTime <= 200) {
      this.log('✅ Excellent response time (≤200ms)', 'success');
    } else if (avgResponseTime <= 500) {
      this.log('✅ Good response time (≤500ms)', 'success');
    } else {
      this.log('⚠️  Slow response time (>500ms)', 'warning');
    }

    if (errorRate <= 1) {
      this.log('✅ Excellent error rate (≤1%)', 'success');
    } else if (errorRate <= 5) {
      this.log('⚠️  Acceptable error rate (≤5%)', 'warning');
    } else {
      this.log('❌ High error rate (>5%)', 'error');
    }
  }

  async run() {
    // Define test scenarios
    const scenarios = [
      {
        name: 'Homepage',
        endpoint: '/',
        method: 'GET',
        weight: 3
      },
      {
        name: 'Projects List',
        endpoint: '/api/projects',
        method: 'GET',
        weight: 2
      },
      {
        name: 'Health Check',
        endpoint: '/api/health',
        method: 'GET',
        weight: 1
      },
      {
        name: 'Project Details',
        endpoint: '/api/projects/1',
        method: 'GET',
        weight: 2
      }
    ];

    try {
      await this.runLoadTest(scenarios);
      const report = this.generateReport();
      this.printReport(report);

      // Save report
      const fs = require('fs');
      const path = require('path');
      const reportPath = path.join(process.cwd(), 'test-results', 'load-test-report.json');
      fs.mkdirSync(path.dirname(reportPath), { recursive: true });
      fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
      
      this.log(`📄 Report saved to: ${reportPath}`, 'info');

      // Exit with appropriate code based on performance
      const rps = report.results.requestsPerSecond;
      const errorRate = parseInt(report.results.errorRate);
      
      if (rps < 10 || errorRate > 10) {
        this.log('❌ Load test failed - performance below acceptable thresholds', 'error');
        process.exit(1);
      } else {
        this.log('✅ Load test passed', 'success');
        process.exit(0);
      }

    } catch (error) {
      this.log(`Fatal error: ${error.message}`, 'error');
      process.exit(1);
    }
  }
}

// Parse command line arguments
const args = process.argv.slice(2);
const options = {};

for (let i = 0; i < args.length; i += 2) {
  const key = args[i].replace('--', '');
  const value = args[i + 1];
  
  if (key === 'concurrency' || key === 'duration' || key === 'rampUp') {
    options[key] = parseInt(value);
  } else {
    options[key] = value;
  }
}

// Run if called directly
if (require.main === module) {
  const tester = new LoadTester(options);
  tester.run();
}

module.exports = LoadTester;