const { performance } = require('perf_hooks')
const fetch = require('node-fetch')

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000'

// Performance benchmarks
const benchmarks = {
  // API Response Time Benchmarks
  apiResponseTime: {
    '/api/health': { target: 100, critical: 500 },
    '/api/projects': { target: 300, critical: 1000 },
    '/api/projects?limit=50': { target: 500, critical: 1500 },
    '/': { target: 1000, critical: 3000 }
  },

  // Concurrent Request Benchmarks
  concurrentRequests: {
    endpoint: '/api/projects',
    concurrent: 10,
    target: 500, // Average response time
    critical: 2000
  },

  // Memory Usage Benchmarks
  memoryUsage: {
    target: 100 * 1024 * 1024, // 100MB
    critical: 500 * 1024 * 1024 // 500MB
  }
}

async function measureResponseTime(url) {
  const start = performance.now()
  try {
    const response = await fetch(`${API_BASE_URL}${url}`)
    const end = performance.now()
    return {
      duration: end - start,
      status: response.status,
      success: response.ok
    }
  } catch (error) {
    const end = performance.now()
    return {
      duration: end - start,
      status: 0,
      success: false,
      error: error.message
    }
  }
}

async function runConcurrentRequests(url, count) {
  const promises = Array(count).fill(null).map(() => measureResponseTime(url))
  const results = await Promise.all(promises)
  
  const successful = results.filter(r => r.success)
  const avgDuration = successful.reduce((sum, r) => sum + r.duration, 0) / successful.length
  
  return {
    total: count,
    successful: successful.length,
    failed: count - successful.length,
    avgDuration,
    minDuration: Math.min(...successful.map(r => r.duration)),
    maxDuration: Math.max(...successful.map(r => r.duration))
  }
}

function getMemoryUsage() {
  const usage = process.memoryUsage()
  return {
    rss: usage.rss,
    heapTotal: usage.heapTotal,
    heapUsed: usage.heapUsed,
    external: usage.external
  }
}

function formatBytes(bytes) {
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}

function formatDuration(ms) {
  return `${ms.toFixed(2)}ms`
}

async function runBenchmarks() {
  console.log('⚡ Starting Performance Benchmarks...\n')
  
  const results = {
    timestamp: new Date().toISOString(),
    passed: 0,
    failed: 0,
    warnings: 0,
    details: {}
  }

  // 1. API Response Time Benchmarks
  console.log('📊 API Response Time Benchmarks:')
  for (const [endpoint, benchmark] of Object.entries(benchmarks.apiResponseTime)) {
    const result = await measureResponseTime(endpoint)
    
    let status = '✅'
    let level = 'PASS'
    
    if (!result.success) {
      status = '❌'
      level = 'FAIL'
      results.failed++
    } else if (result.duration > benchmark.critical) {
      status = '❌'
      level = 'FAIL'
      results.failed++
    } else if (result.duration > benchmark.target) {
      status = '⚠️ '
      level = 'WARN'
      results.warnings++
    } else {
      results.passed++
    }
    
    console.log(`  ${status} ${endpoint}: ${formatDuration(result.duration)} (target: ${formatDuration(benchmark.target)}) [${level}]`)
    
    results.details[`api_${endpoint.replace(/[^a-zA-Z0-9]/g, '_')}`] = {
      duration: result.duration,
      target: benchmark.target,
      critical: benchmark.critical,
      status: result.status,
      level
    }
  }

  console.log('')

  // 2. Concurrent Request Benchmarks
  console.log('🔄 Concurrent Request Benchmarks:')
  const concurrentBenchmark = benchmarks.concurrentRequests
  const concurrentResult = await runConcurrentRequests(
    concurrentBenchmark.endpoint,
    concurrentBenchmark.concurrent
  )
  
  let concurrentStatus = '✅'
  let concurrentLevel = 'PASS'
  
  if (concurrentResult.failed > 0) {
    concurrentStatus = '❌'
    concurrentLevel = 'FAIL'
    results.failed++
  } else if (concurrentResult.avgDuration > concurrentBenchmark.critical) {
    concurrentStatus = '❌'
    concurrentLevel = 'FAIL'
    results.failed++
  } else if (concurrentResult.avgDuration > concurrentBenchmark.target) {
    concurrentStatus = '⚠️ '
    concurrentLevel = 'WARN'
    results.warnings++
  } else {
    results.passed++
  }
  
  console.log(`  ${concurrentStatus} ${concurrentBenchmark.concurrent} concurrent requests to ${concurrentBenchmark.endpoint}:`)
  console.log(`    Average: ${formatDuration(concurrentResult.avgDuration)} (target: ${formatDuration(concurrentBenchmark.target)})`)
  console.log(`    Range: ${formatDuration(concurrentResult.minDuration)} - ${formatDuration(concurrentResult.maxDuration)}`)
  console.log(`    Success Rate: ${concurrentResult.successful}/${concurrentResult.total} (${((concurrentResult.successful/concurrentResult.total)*100).toFixed(1)}%)`)
  console.log(`    Status: [${concurrentLevel}]`)
  
  results.details.concurrent_requests = {
    avgDuration: concurrentResult.avgDuration,
    target: concurrentBenchmark.target,
    critical: concurrentBenchmark.critical,
    successRate: concurrentResult.successful / concurrentResult.total,
    level: concurrentLevel
  }

  console.log('')

  // 3. Memory Usage Benchmarks
  console.log('💾 Memory Usage Benchmarks:')
  const memoryBenchmark = benchmarks.memoryUsage
  const memoryUsage = getMemoryUsage()
  
  let memoryStatus = '✅'
  let memoryLevel = 'PASS'
  
  if (memoryUsage.heapUsed > memoryBenchmark.critical) {
    memoryStatus = '❌'
    memoryLevel = 'FAIL'
    results.failed++
  } else if (memoryUsage.heapUsed > memoryBenchmark.target) {
    memoryStatus = '⚠️ '
    memoryLevel = 'WARN'
    results.warnings++
  } else {
    results.passed++
  }
  
  console.log(`  ${memoryStatus} Heap Used: ${formatBytes(memoryUsage.heapUsed)} (target: ${formatBytes(memoryBenchmark.target)}) [${memoryLevel}]`)
  console.log(`    Heap Total: ${formatBytes(memoryUsage.heapTotal)}`)
  console.log(`    RSS: ${formatBytes(memoryUsage.rss)}`)
  console.log(`    External: ${formatBytes(memoryUsage.external)}`)
  
  results.details.memory_usage = {
    heapUsed: memoryUsage.heapUsed,
    heapTotal: memoryUsage.heapTotal,
    rss: memoryUsage.rss,
    target: memoryBenchmark.target,
    critical: memoryBenchmark.critical,
    level: memoryLevel
  }

  console.log('')

  // 4. Summary
  console.log('📋 Performance Benchmark Summary:')
  console.log(`  ✅ Passed: ${results.passed}`)
  console.log(`  ⚠️  Warnings: ${results.warnings}`)
  console.log(`  ❌ Failed: ${results.failed}`)
  console.log(`  📊 Total: ${results.passed + results.warnings + results.failed}`)

  // Save results to file
  const fs = require('fs')
  const path = require('path')
  
  const resultsDir = path.join(process.cwd(), 'test-results', 'system')
  if (!fs.existsSync(resultsDir)) {
    fs.mkdirSync(resultsDir, { recursive: true })
  }
  
  fs.writeFileSync(
    path.join(resultsDir, 'performance-benchmark.json'),
    JSON.stringify(results, null, 2)
  )

  console.log(`\n📁 Results saved to: test-results/system/performance-benchmark.json`)

  // Exit with appropriate code
  if (results.failed > 0) {
    console.log('\n❌ Performance benchmarks failed!')
    process.exit(1)
  } else if (results.warnings > 0) {
    console.log('\n⚠️  Performance benchmarks completed with warnings')
    process.exit(0)
  } else {
    console.log('\n✅ All performance benchmarks passed!')
    process.exit(0)
  }
}

// Run benchmarks
runBenchmarks().catch(error => {
  console.error('❌ Benchmark execution failed:', error)
  process.exit(1)
})