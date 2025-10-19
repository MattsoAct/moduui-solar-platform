#!/usr/bin/env node

/**
 * 종합 테스트 실행 스크립트
 * Task 20: 종합 테스트 및 품질 보증을 위한 통합 테스트 실행기
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

class ComprehensiveTestRunner {
  constructor() {
    this.results = {
      unit: { passed: 0, failed: 0, coverage: 0 },
      integration: { passed: 0, failed: 0, coverage: 0 },
      e2e: { passed: 0, failed: 0, coverage: 0 },
      performance: { passed: 0, failed: 0, benchmarks: [] },
      security: { passed: 0, failed: 0, vulnerabilities: [] },
      accessibility: { passed: 0, failed: 0, violations: [] },
      overall: { passed: 0, failed: 0, coverage: 0 }
    };
    this.startTime = Date.now();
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

  async runCommand(command, description) {
    this.log(`Running: ${description}`, 'info');
    try {
      const output = execSync(command, { 
        encoding: 'utf8', 
        stdio: 'pipe',
        cwd: process.cwd()
      });
      this.log(`✓ ${description} completed`, 'success');
      return { success: true, output };
    } catch (error) {
      this.log(`✗ ${description} failed: ${error.message}`, 'error');
      return { success: false, error: error.message, output: error.stdout };
    }
  }

  async runUnitTests() {
    this.log('=== Running Unit Tests ===', 'info');
    
    const result = await this.runCommand(
      'npm run test:unit -- --coverage --passWithNoTests',
      'Unit Tests'
    );

    if (result.success) {
      // Parse coverage from output
      const coverageMatch = result.output.match(/All files\s+\|\s+([\d.]+)/);
      if (coverageMatch) {
        this.results.unit.coverage = parseFloat(coverageMatch[1]);
      }
      this.results.unit.passed = 1;
    } else {
      this.results.unit.failed = 1;
    }

    return result;
  }

  async runIntegrationTests() {
    this.log('=== Running Integration Tests ===', 'info');
    
    const result = await this.runCommand(
      'npm run test:integration -- --passWithNoTests',
      'Integration Tests'
    );

    if (result.success) {
      this.results.integration.passed = 1;
    } else {
      this.results.integration.failed = 1;
    }

    return result;
  }

  async runE2ETests() {
    this.log('=== Running E2E Tests ===', 'info');
    
    // Start development server for E2E tests
    this.log('Starting development server...', 'info');
    
    const result = await this.runCommand(
      'npm run test:e2e -- --reporter=json',
      'E2E Tests'
    );

    if (result.success) {
      this.results.e2e.passed = 1;
    } else {
      this.results.e2e.failed = 1;
    }

    return result;
  }

  async runPerformanceTests() {
    this.log('=== Running Performance Tests ===', 'info');
    
    const result = await this.runCommand(
      'node scripts/api-performance-benchmark.js',
      'Performance Benchmarks'
    );

    if (result.success) {
      this.results.performance.passed = 1;
      // Parse benchmark results
      try {
        const benchmarks = JSON.parse(result.output);
        this.results.performance.benchmarks = benchmarks;
      } catch (e) {
        this.log('Could not parse performance results', 'warning');
      }
    } else {
      this.results.performance.failed = 1;
    }

    return result;
  }

  async runSecurityTests() {
    this.log('=== Running Security Tests ===', 'info');
    
    const result = await this.runCommand(
      'npm run test:security -- --passWithNoTests',
      'Security Tests'
    );

    if (result.success) {
      this.results.security.passed = 1;
    } else {
      this.results.security.failed = 1;
    }

    return result;
  }

  async runAccessibilityTests() {
    this.log('=== Running Accessibility Tests ===', 'info');
    
    const result = await this.runCommand(
      'npm run test:accessibility -- --passWithNoTests',
      'Accessibility Tests'
    );

    if (result.success) {
      this.results.accessibility.passed = 1;
    } else {
      this.results.accessibility.failed = 1;
    }

    return result;
  }

  async runLintAndFormat() {
    this.log('=== Running Code Quality Checks ===', 'info');
    
    const lintResult = await this.runCommand('npm run lint', 'ESLint');
    const formatResult = await this.runCommand('npm run format:check', 'Prettier');
    
    return { lint: lintResult, format: formatResult };
  }

  async runTypeCheck() {
    this.log('=== Running TypeScript Type Check ===', 'info');
    
    return await this.runCommand('npx tsc --noEmit', 'TypeScript Check');
  }

  generateReport() {
    const endTime = Date.now();
    const duration = Math.round((endTime - this.startTime) / 1000);

    // Calculate overall results
    this.results.overall.passed = 
      this.results.unit.passed + 
      this.results.integration.passed + 
      this.results.e2e.passed + 
      this.results.performance.passed + 
      this.results.security.passed + 
      this.results.accessibility.passed;

    this.results.overall.failed = 
      this.results.unit.failed + 
      this.results.integration.failed + 
      this.results.e2e.failed + 
      this.results.performance.failed + 
      this.results.security.failed + 
      this.results.accessibility.failed;

    const report = {
      timestamp: new Date().toISOString(),
      duration: `${duration}s`,
      results: this.results,
      summary: {
        totalTests: this.results.overall.passed + this.results.overall.failed,
        passRate: this.results.overall.failed === 0 ? 100 : 
          Math.round((this.results.overall.passed / (this.results.overall.passed + this.results.overall.failed)) * 100),
        coverage: this.results.unit.coverage
      }
    };

    // Save report to file
    const reportPath = path.join(process.cwd(), 'test-results', 'comprehensive-report.json');
    fs.mkdirSync(path.dirname(reportPath), { recursive: true });
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

    return report;
  }

  printSummary(report) {
    this.log('=== Test Summary ===', 'info');
    this.log(`Total Duration: ${report.duration}`, 'info');
    this.log(`Total Tests: ${report.summary.totalTests}`, 'info');
    this.log(`Pass Rate: ${report.summary.passRate}%`, 
      report.summary.passRate >= 80 ? 'success' : 'warning');
    this.log(`Coverage: ${report.summary.coverage}%`, 
      report.summary.coverage >= 80 ? 'success' : 'warning');

    console.log('\n📊 Detailed Results:');
    console.table({
      'Unit Tests': { 
        Passed: this.results.unit.passed, 
        Failed: this.results.unit.failed,
        Coverage: `${this.results.unit.coverage}%`
      },
      'Integration Tests': { 
        Passed: this.results.integration.passed, 
        Failed: this.results.integration.failed,
        Coverage: 'N/A'
      },
      'E2E Tests': { 
        Passed: this.results.e2e.passed, 
        Failed: this.results.e2e.failed,
        Coverage: 'N/A'
      },
      'Performance Tests': { 
        Passed: this.results.performance.passed, 
        Failed: this.results.performance.failed,
        Coverage: 'N/A'
      },
      'Security Tests': { 
        Passed: this.results.security.passed, 
        Failed: this.results.security.failed,
        Coverage: 'N/A'
      },
      'Accessibility Tests': { 
        Passed: this.results.accessibility.passed, 
        Failed: this.results.accessibility.failed,
        Coverage: 'N/A'
      }
    });

    if (report.summary.passRate < 80) {
      this.log('⚠️  Warning: Pass rate below 80%', 'warning');
    }
    if (report.summary.coverage < 80) {
      this.log('⚠️  Warning: Coverage below 80%', 'warning');
    }

    this.log(`📄 Full report saved to: test-results/comprehensive-report.json`, 'info');
  }

  async run() {
    this.log('🚀 Starting Comprehensive Test Suite', 'info');
    this.log('This may take several minutes...', 'info');

    try {
      // Run all test suites
      await this.runTypeCheck();
      await this.runLintAndFormat();
      await this.runUnitTests();
      await this.runIntegrationTests();
      await this.runPerformanceTests();
      await this.runSecurityTests();
      await this.runAccessibilityTests();
      
      // Skip E2E tests if in CI or if requested
      if (!process.env.SKIP_E2E && !process.env.CI) {
        await this.runE2ETests();
      } else {
        this.log('Skipping E2E tests (CI environment or SKIP_E2E set)', 'warning');
      }

      // Generate and display report
      const report = this.generateReport();
      this.printSummary(report);

      // Exit with appropriate code
      const exitCode = this.results.overall.failed > 0 ? 1 : 0;
      if (exitCode === 0) {
        this.log('🎉 All tests passed!', 'success');
      } else {
        this.log('❌ Some tests failed', 'error');
      }

      process.exit(exitCode);

    } catch (error) {
      this.log(`Fatal error: ${error.message}`, 'error');
      process.exit(1);
    }
  }
}

// Run if called directly
if (require.main === module) {
  const runner = new ComprehensiveTestRunner();
  runner.run();
}

module.exports = ComprehensiveTestRunner;