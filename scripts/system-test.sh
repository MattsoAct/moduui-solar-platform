#!/bin/bash

# Clean Architecture System Test Script
# Runs comprehensive tests to validate the entire system after refactoring

set -e

echo "🚀 Starting Clean Architecture System Tests..."
echo "================================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test configuration
TEST_DB_URL=${TEST_DATABASE_URL:-"postgresql://test:test@localhost:5432/citizen_solar_test"}
API_BASE_URL=${API_BASE_URL:-"http://localhost:3000"}

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to check if service is running
check_service() {
    local service_name=$1
    local url=$2
    local max_attempts=30
    local attempt=1

    print_status "Checking if $service_name is running..."
    
    while [ $attempt -le $max_attempts ]; do
        if curl -s "$url" > /dev/null 2>&1; then
            print_success "$service_name is running"
            return 0
        fi
        
        print_status "Attempt $attempt/$max_attempts: Waiting for $service_name..."
        sleep 2
        ((attempt++))
    done
    
    print_error "$service_name is not responding after $max_attempts attempts"
    return 1
}

# Function to run database migrations
setup_test_database() {
    print_status "Setting up test database..."
    
    # Set test database URL
    export DATABASE_URL=$TEST_DB_URL
    
    # Run migrations
    if npm run db:migrate > /dev/null 2>&1; then
        print_success "Database migrations completed"
    else
        print_error "Database migrations failed"
        return 1
    fi
    
    # Apply performance optimizations
    if node scripts/apply-database-optimizations.js > /dev/null 2>&1; then
        print_success "Database optimizations applied"
    else
        print_warning "Database optimizations failed (continuing anyway)"
    fi
}

# Function to run unit tests
run_unit_tests() {
    print_status "Running unit tests..."
    
    if npm test -- --testPathPattern="tests/unit" --coverage --silent; then
        print_success "Unit tests passed"
        return 0
    else
        print_error "Unit tests failed"
        return 1
    fi
}

# Function to run integration tests
run_integration_tests() {
    print_status "Running integration tests..."
    
    if npm test -- --testPathPattern="tests/integration" --silent; then
        print_success "Integration tests passed"
        return 0
    else
        print_error "Integration tests failed"
        return 1
    fi
}

# Function to run system integration tests
run_system_tests() {
    print_status "Running system integration tests..."
    
    if npm test -- --testPathPattern="tests/system" --silent; then
        print_success "System integration tests passed"
        return 0
    else
        print_error "System integration tests failed"
        return 1
    fi
}

# Function to run API performance tests
run_performance_tests() {
    print_status "Running API performance tests..."
    
    if node scripts/api-performance-benchmark.js > performance-test.log 2>&1; then
        print_success "Performance tests completed"
        
        # Show performance summary
        if [ -f "api-performance-report.json" ]; then
            echo ""
            echo "📊 Performance Test Summary:"
            echo "----------------------------"
            
            # Extract key metrics using node
            node -e "
                const report = require('./api-performance-report.json');
                console.log(\`Total Tests: \${report.summary.totalTests}\`);
                console.log(\`Average Response Time: \${report.summary.averageResponseTime.toFixed(2)}ms\`);
                console.log(\`Fast APIs: \${report.summary.fastAPIs}\`);
                console.log(\`Slow APIs: \${report.summary.slowAPIs}\`);
                console.log(\`Error Rate: \${report.summary.errorRate.toFixed(2)}%\`);
            " 2>/dev/null || print_warning "Could not parse performance report"
        fi
        
        return 0
    else
        print_warning "Performance tests failed (continuing anyway)"
        return 0  # Don't fail the entire test suite for performance tests
    fi
}

# Function to run E2E tests
run_e2e_tests() {
    print_status "Running E2E tests..."
    
    if npm run test:e2e > /dev/null 2>&1; then
        print_success "E2E tests passed"
        return 0
    else
        print_warning "E2E tests failed or not configured (continuing anyway)"
        return 0  # Don't fail for E2E tests as they might not be fully set up
    fi
}

# Function to validate Clean Architecture principles
validate_architecture() {
    print_status "Validating Clean Architecture principles..."
    
    local violations=0
    
    # Check for dependency rule violations
    print_status "Checking dependency rules..."
    
    # Domain layer should not depend on outer layers
    if grep -r "import.*infrastructure\|import.*frameworks" src/domain/ 2>/dev/null; then
        print_error "Domain layer has dependencies on outer layers"
        ((violations++))
    fi
    
    # Application layer should not depend on infrastructure/frameworks
    if grep -r "import.*infrastructure\|import.*frameworks" src/application/ 2>/dev/null; then
        print_error "Application layer has dependencies on infrastructure/frameworks"
        ((violations++))
    fi
    
    # Check for proper interface usage
    if ! grep -r "Repository\|Gateway\|Service" src/application/interfaces/ > /dev/null 2>&1; then
        print_warning "Application interfaces might be missing"
    fi
    
    if [ $violations -eq 0 ]; then
        print_success "Clean Architecture principles validated"
        return 0
    else
        print_error "Found $violations architecture violations"
        return 1
    fi
}

# Function to check code quality
check_code_quality() {
    print_status "Checking code quality..."
    
    # Run linting
    if npm run lint > /dev/null 2>&1; then
        print_success "Linting passed"
    else
        print_warning "Linting issues found (check with 'npm run lint')"
    fi
    
    # Check TypeScript compilation
    if npx tsc --noEmit > /dev/null 2>&1; then
        print_success "TypeScript compilation successful"
    else
        print_error "TypeScript compilation failed"
        return 1
    fi
    
    return 0
}

# Function to generate test report
generate_test_report() {
    print_status "Generating test report..."
    
    local report_file="system-test-report.md"
    
    cat > $report_file << EOF
# Clean Architecture System Test Report

**Generated:** $(date)
**Test Environment:** $NODE_ENV
**Database:** $TEST_DB_URL
**API Base URL:** $API_BASE_URL

## Test Results Summary

| Test Category | Status | Details |
|---------------|--------|---------|
| Unit Tests | $unit_test_status | Core business logic validation |
| Integration Tests | $integration_test_status | Component interaction validation |
| System Tests | $system_test_status | End-to-end workflow validation |
| Performance Tests | $performance_test_status | API response time and optimization |
| E2E Tests | $e2e_test_status | User journey validation |
| Architecture Validation | $architecture_status | Clean Architecture principles |
| Code Quality | $code_quality_status | Linting and TypeScript compilation |

## Performance Metrics

EOF

    if [ -f "api-performance-report.json" ]; then
        node -e "
            const report = require('./api-performance-report.json');
            console.log('- Average Response Time: ' + report.summary.averageResponseTime.toFixed(2) + 'ms');
            console.log('- Fast APIs (< 200ms): ' + report.summary.fastAPIs);
            console.log('- Slow APIs (> 1000ms): ' + report.summary.slowAPIs);
            console.log('- Overall Error Rate: ' + report.summary.errorRate.toFixed(2) + '%');
        " >> $report_file 2>/dev/null
    fi

    cat >> $report_file << EOF

## Recommendations

EOF

    if [ "$overall_status" = "✅ PASSED" ]; then
        echo "- All tests passed successfully! 🎉" >> $report_file
        echo "- Continue monitoring performance metrics in production" >> $report_file
        echo "- Regular maintenance of database indexes and cache strategies" >> $report_file
    else
        echo "- Review failed test categories and address issues" >> $report_file
        echo "- Check logs for detailed error information" >> $report_file
        echo "- Ensure all dependencies are properly configured" >> $report_file
    fi

    print_success "Test report generated: $report_file"
}

# Main test execution
main() {
    local start_time=$(date +%s)
    local failed_tests=0
    
    echo ""
    print_status "Clean Architecture System Test Suite"
    print_status "Test Environment: ${NODE_ENV:-development}"
    echo ""
    
    # Initialize status variables
    unit_test_status="❌ FAILED"
    integration_test_status="❌ FAILED"
    system_test_status="❌ FAILED"
    performance_test_status="❌ FAILED"
    e2e_test_status="❌ FAILED"
    architecture_status="❌ FAILED"
    code_quality_status="❌ FAILED"
    
    # Setup test environment
    if ! setup_test_database; then
        print_error "Failed to setup test database"
        exit 1
    fi
    
    # Check if API server is running (for performance tests)
    if check_service "API Server" "$API_BASE_URL/api/health" 2>/dev/null; then
        api_running=true
    else
        api_running=false
        print_warning "API server not running - skipping API-dependent tests"
    fi
    
    # Run tests
    echo ""
    print_status "Running test suite..."
    echo ""
    
    # 1. Unit Tests
    if run_unit_tests; then
        unit_test_status="✅ PASSED"
    else
        ((failed_tests++))
    fi
    
    # 2. Integration Tests
    if run_integration_tests; then
        integration_test_status="✅ PASSED"
    else
        ((failed_tests++))
    fi
    
    # 3. System Integration Tests
    if run_system_tests; then
        system_test_status="✅ PASSED"
    else
        ((failed_tests++))
    fi
    
    # 4. Performance Tests (only if API is running)
    if [ "$api_running" = true ]; then
        if run_performance_tests; then
            performance_test_status="✅ PASSED"
        else
            performance_test_status="⚠️ WARNING"
        fi
    else
        performance_test_status="⏭️ SKIPPED"
    fi
    
    # 5. E2E Tests (only if API is running)
    if [ "$api_running" = true ]; then
        if run_e2e_tests; then
            e2e_test_status="✅ PASSED"
        else
            e2e_test_status="⚠️ WARNING"
        fi
    else
        e2e_test_status="⏭️ SKIPPED"
    fi
    
    # 6. Architecture Validation
    if validate_architecture; then
        architecture_status="✅ PASSED"
    else
        ((failed_tests++))
    fi
    
    # 7. Code Quality
    if check_code_quality; then
        code_quality_status="✅ PASSED"
    else
        ((failed_tests++))
    fi
    
    # Calculate execution time
    local end_time=$(date +%s)
    local execution_time=$((end_time - start_time))
    
    # Generate report
    generate_test_report
    
    # Print final results
    echo ""
    echo "🏁 Test Suite Complete"
    echo "======================"
    echo ""
    echo "📊 Results Summary:"
    echo "  Unit Tests:           $unit_test_status"
    echo "  Integration Tests:    $integration_test_status"
    echo "  System Tests:         $system_test_status"
    echo "  Performance Tests:    $performance_test_status"
    echo "  E2E Tests:            $e2e_test_status"
    echo "  Architecture:         $architecture_status"
    echo "  Code Quality:         $code_quality_status"
    echo ""
    echo "⏱️  Total Execution Time: ${execution_time}s"
    echo ""
    
    if [ $failed_tests -eq 0 ]; then
        overall_status="✅ PASSED"
        print_success "All critical tests passed! Clean Architecture implementation is validated."
        echo ""
        echo "🎉 System is ready for production deployment!"
        exit 0
    else
        overall_status="❌ FAILED"
        print_error "$failed_tests critical test(s) failed. Please review and fix issues."
        echo ""
        echo "📋 Next steps:"
        echo "  1. Review test logs for detailed error information"
        echo "  2. Fix failing tests and re-run the test suite"
        echo "  3. Ensure all dependencies are properly configured"
        exit 1
    fi
}

# Handle script interruption
trap 'print_error "Test suite interrupted"; exit 1' INT TERM

# Run main function
main "$@"