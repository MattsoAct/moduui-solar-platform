#!/bin/bash

# Smoke tests for Citizen Solar Investment Platform
set -e

BASE_URL=${BASE_URL:-"http://localhost"}
TIMEOUT=10

echo "🧪 Running smoke tests against $BASE_URL..."

# Helper function to make HTTP requests
make_request() {
    local method=$1
    local endpoint=$2
    local expected_status=$3
    local data=$4
    
    echo "Testing $method $endpoint..."
    
    if [ -n "$data" ]; then
        response=$(curl -s -w "%{http_code}" -X $method \
            -H "Content-Type: application/json" \
            -d "$data" \
            --max-time $TIMEOUT \
            "$BASE_URL$endpoint")
    else
        response=$(curl -s -w "%{http_code}" -X $method \
            --max-time $TIMEOUT \
            "$BASE_URL$endpoint")
    fi
    
    status_code="${response: -3}"
    body="${response%???}"
    
    if [ "$status_code" -eq "$expected_status" ]; then
        echo "✅ $method $endpoint - Status: $status_code"
        return 0
    else
        echo "❌ $method $endpoint - Expected: $expected_status, Got: $status_code"
        echo "Response: $body"
        return 1
    fi
}

# Test counter
tests_passed=0
tests_failed=0

# Test function wrapper
run_test() {
    if "$@"; then
        tests_passed=$((tests_passed + 1))
    else
        tests_failed=$((tests_failed + 1))
    fi
}

echo "🏥 Testing health endpoints..."

# Health check
run_test make_request "GET" "/api/health" 200

# Metrics endpoint
run_test make_request "GET" "/api/metrics" 200

echo ""
echo "🌐 Testing public endpoints..."

# Home page
run_test make_request "GET" "/" 200

# About page
run_test make_request "GET" "/about" 200

# Projects page
run_test make_request "GET" "/projects" 200

# API endpoints
run_test make_request "GET" "/api/projects" 200

echo ""
echo "🔐 Testing authentication endpoints..."

# Registration endpoint (should validate input)
run_test make_request "POST" "/api/auth/register" 400 '{}'

# Login endpoint (should validate input)
run_test make_request "POST" "/api/auth/login" 400 '{}'

echo ""
echo "🛡️  Testing security..."

# Protected endpoints should require authentication
run_test make_request "GET" "/api/dashboard" 401

# Admin endpoints should require authentication
run_test make_request "GET" "/api/admin/stats" 401

echo ""
echo "📊 Testing API responses..."

# Projects API should return valid JSON
projects_response=$(curl -s "$BASE_URL/api/projects")
if echo "$projects_response" | jq . > /dev/null 2>&1; then
    echo "✅ Projects API returns valid JSON"
    tests_passed=$((tests_passed + 1))
else
    echo "❌ Projects API returns invalid JSON"
    tests_failed=$((tests_failed + 1))
fi

# Health API should return valid JSON with required fields
health_response=$(curl -s "$BASE_URL/api/health")
if echo "$health_response" | jq -e '.status and .timestamp and .uptime' > /dev/null 2>&1; then
    echo "✅ Health API returns valid structure"
    tests_passed=$((tests_passed + 1))
else
    echo "❌ Health API missing required fields"
    tests_failed=$((tests_failed + 1))
fi

echo ""
echo "🔍 Testing error handling..."

# Non-existent endpoints should return 404
run_test make_request "GET" "/api/nonexistent" 404

# Invalid project ID should return 404
run_test make_request "GET" "/api/projects/invalid-id" 404

echo ""
echo "⚡ Testing performance..."

# Response time test
start_time=$(date +%s%N)
curl -s "$BASE_URL/api/health" > /dev/null
end_time=$(date +%s%N)
response_time=$(( (end_time - start_time) / 1000000 )) # Convert to milliseconds

if [ $response_time -lt 1000 ]; then
    echo "✅ Health endpoint response time: ${response_time}ms (< 1000ms)"
    tests_passed=$((tests_passed + 1))
else
    echo "❌ Health endpoint response time: ${response_time}ms (>= 1000ms)"
    tests_failed=$((tests_failed + 1))
fi

echo ""
echo "📋 Smoke test summary:"
echo "✅ Tests passed: $tests_passed"
echo "❌ Tests failed: $tests_failed"
echo "📊 Total tests: $((tests_passed + tests_failed))"

if [ $tests_failed -eq 0 ]; then
    echo ""
    echo "🎉 All smoke tests passed!"
    exit 0
else
    echo ""
    echo "💥 Some smoke tests failed!"
    exit 1
fi