#!/usr/bin/env node

/**
 * Database Performance Testing Script
 * 
 * Tests query performance before and after optimizations
 */

const { PrismaClient } = require('@prisma/client');
const { performance } = require('perf_hooks');

const prisma = new PrismaClient();

class PerformanceTester {
  constructor() {
    this.results = [];
  }

  async runTest(testName, testFn, iterations = 10) {
    console.log(`\n🧪 Running test: ${testName}`);
    const times = [];

    for (let i = 0; i < iterations; i++) {
      const start = performance.now();
      try {
        await testFn();
        const end = performance.now();
        times.push(end - start);
      } catch (error) {
        console.error(`  ❌ Test failed on iteration ${i + 1}:`, error.message);
        times.push(Infinity);
      }
    }

    const validTimes = times.filter(t => t !== Infinity);
    const avgTime = validTimes.reduce((a, b) => a + b, 0) / validTimes.length;
    const minTime = Math.min(...validTimes);
    const maxTime = Math.max(...validTimes);

    const result = {
      testName,
      avgTime: Math.round(avgTime * 100) / 100,
      minTime: Math.round(minTime * 100) / 100,
      maxTime: Math.round(maxTime * 100) / 100,
      iterations: validTimes.length,
      failedIterations: times.length - validTimes.length
    };

    this.results.push(result);

    console.log(`  📊 Average: ${result.avgTime}ms`);
    console.log(`  ⚡ Min: ${result.minTime}ms`);
    console.log(`  🐌 Max: ${result.maxTime}ms`);
    
    if (result.failedIterations > 0) {
      console.log(`  ⚠️  Failed iterations: ${result.failedIterations}`);
    }

    return result;
  }

  async runAllTests() {
    console.log('🚀 Starting performance tests...\n');

    // User repository tests
    await this.runTest('User findById', async () => {
      const users = await prisma.user.findMany({ take: 1 });
      if (users.length > 0) {
        await prisma.user.findUnique({
          where: { id: users[0].id },
          include: { member: true }
        });
      }
    });

    await this.runTest('User existsByEmail', async () => {
      await prisma.$queryRaw`SELECT EXISTS(SELECT 1 FROM users WHERE email = 'test@example.com')`;
    });

    await this.runTest('User findVerified', async () => {
      await prisma.user.findMany({
        where: { isVerified: true },
        include: { member: true },
        take: 10
      });
    });

    // Investment repository tests
    await this.runTest('Investment findByUserId', async () => {
      const users = await prisma.user.findMany({ take: 1 });
      if (users.length > 0) {
        await prisma.investment.findMany({
          where: {
            member: { userId: users[0].id }
          },
          include: {
            member: true,
            project: true
          }
        });
      }
    });

    await this.runTest('Investment aggregation', async () => {
      await prisma.investment.aggregate({
        _sum: { totalAmount: true },
        _count: { id: true },
        where: {
          status: { in: ['APPROVED', 'ACTIVE', 'COMPLETED'] }
        }
      });
    });

    await this.runTest('Investment by status', async () => {
      await prisma.investment.findMany({
        where: { status: 'PENDING' },
        include: {
          member: true,
          project: true
        },
        take: 20
      });
    });

    // Project repository tests
    await this.runTest('Project findAvailable', async () => {
      await prisma.project.findMany({
        where: {
          status: 'RECRUITING',
          currentAmount: { lt: prisma.project.fields.targetAmount }
        },
        include: { investments: true }
      });
    });

    await this.runTest('Project search', async () => {
      await prisma.project.findMany({
        where: {
          OR: [
            { name: { contains: 'solar' } },
            { location: { contains: 'seoul' } }
          ]
        },
        take: 10
      });
    });

    // Complex join tests
    await this.runTest('Dashboard summary query', async () => {
      const users = await prisma.user.findMany({ take: 1 });
      if (users.length > 0) {
        await prisma.$queryRaw`
          SELECT 
            COUNT(DISTINCT i.id) as total_investments,
            COALESCE(SUM(i.total_amount), 0) as total_invested,
            COUNT(DISTINCT p.id) as unique_projects,
            COUNT(DISTINCT CASE WHEN i.status = 'ACTIVE' THEN i.id END) as active_investments
          FROM users u
          LEFT JOIN members m ON u.id = m.user_id
          LEFT JOIN investments i ON m.id = i.member_id
          LEFT JOIN projects p ON i.project_id = p.id
          WHERE u.id = ${users[0].id}
        `;
      }
    });

    await this.runTest('Dividend calculation query', async () => {
      await prisma.$queryRaw`
        SELECT 
          i.id,
          i.total_amount,
          p.expected_return_rate,
          (i.total_amount * p.expected_return_rate / 100 / 12) as monthly_dividend
        FROM investments i
        JOIN projects p ON i.project_id = p.id
        WHERE i.status IN ('APPROVED', 'ACTIVE')
        LIMIT 100
      `;
    });

    // Session and auth tests
    await this.runTest('Session lookup', async () => {
      await prisma.userSession.findFirst({
        where: {
          expiresAt: { gt: new Date() }
        },
        include: { user: true }
      });
    });

    console.log('\n📊 Performance Test Results Summary:');
    console.log('=' .repeat(60));
    
    this.results.forEach(result => {
      const status = result.avgTime < 100 ? '🟢' : result.avgTime < 500 ? '🟡' : '🔴';
      console.log(`${status} ${result.testName.padEnd(30)} ${result.avgTime.toString().padStart(8)}ms avg`);
    });

    // Performance analysis
    const slowTests = this.results.filter(r => r.avgTime > 500);
    const fastTests = this.results.filter(r => r.avgTime < 100);

    console.log('\n📈 Performance Analysis:');
    console.log(`  🟢 Fast queries (< 100ms): ${fastTests.length}`);
    console.log(`  🟡 Medium queries (100-500ms): ${this.results.length - slowTests.length - fastTests.length}`);
    console.log(`  🔴 Slow queries (> 500ms): ${slowTests.length}`);

    if (slowTests.length > 0) {
      console.log('\n⚠️  Slow queries that need optimization:');
      slowTests.forEach(test => {
        console.log(`  • ${test.testName}: ${test.avgTime}ms`);
      });
    }

    // Recommendations
    console.log('\n💡 Optimization Recommendations:');
    if (slowTests.length > 0) {
      console.log('  • Review slow queries and add appropriate indexes');
      console.log('  • Consider query result caching for frequently accessed data');
      console.log('  • Optimize N+1 query patterns');
    }
    
    if (fastTests.length === this.results.length) {
      console.log('  • All queries are performing well! 🎉');
      console.log('  • Continue monitoring performance as data grows');
    }

    console.log('  • Implement connection pooling for production');
    console.log('  • Set up query performance monitoring');
    console.log('  • Regular database maintenance (VACUUM, ANALYZE)');

    return this.results;
  }

  generateReport() {
    const report = {
      timestamp: new Date().toISOString(),
      totalTests: this.results.length,
      averageTime: this.results.reduce((sum, r) => sum + r.avgTime, 0) / this.results.length,
      fastQueries: this.results.filter(r => r.avgTime < 100).length,
      slowQueries: this.results.filter(r => r.avgTime > 500).length,
      results: this.results
    };

    return report;
  }
}

async function runPerformanceTests() {
  const tester = new PerformanceTester();
  
  try {
    await tester.runAllTests();
    
    // Generate and save report
    const report = tester.generateReport();
    const fs = require('fs');
    const path = require('path');
    
    const reportPath = path.join(__dirname, '../performance-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    console.log(`\n📄 Performance report saved to: ${reportPath}`);
    
  } catch (error) {
    console.error('❌ Performance testing failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Run tests if called directly
if (require.main === module) {
  runPerformanceTests().catch(console.error);
}

module.exports = { PerformanceTester, runPerformanceTests };