#!/usr/bin/env node

/**
 * 간단한 헬스 체크 스크립트
 * 데이터베이스 없이도 기본적인 서버 상태를 확인
 */

const http = require('http');

async function healthCheck() {
  console.log('🔍 Starting basic health check...');
  
  try {
    // 1. 기본 헬스 체크 API 테스트
    console.log('Testing health endpoint...');
    
    const healthResponse = await makeRequest('http://localhost:3000/api/health');
    
    if (healthResponse.success) {
      console.log('✅ Health endpoint is working');
      console.log('Response:', healthResponse.data);
    } else {
      console.log('❌ Health endpoint failed:', healthResponse.error);
    }
    
    // 2. 홈페이지 접근 테스트
    console.log('\nTesting homepage...');
    
    const homeResponse = await makeRequest('http://localhost:3000');
    
    if (homeResponse.success) {
      console.log('✅ Homepage is accessible');
    } else {
      console.log('❌ Homepage failed:', homeResponse.error);
    }
    
    console.log('\n🎉 Basic health check completed!');
    
  } catch (error) {
    console.error('❌ Health check failed:', error.message);
    process.exit(1);
  }
}

function makeRequest(url) {
  return new Promise((resolve) => {
    const request = http.get(url, (response) => {
      let data = '';
      
      response.on('data', (chunk) => {
        data += chunk;
      });
      
      response.on('end', () => {
        try {
          const parsedData = response.headers['content-type']?.includes('application/json') 
            ? JSON.parse(data) 
            : data;
            
          resolve({
            success: response.statusCode >= 200 && response.statusCode < 400,
            statusCode: response.statusCode,
            data: parsedData
          });
        } catch (parseError) {
          resolve({
            success: response.statusCode >= 200 && response.statusCode < 400,
            statusCode: response.statusCode,
            data: data.substring(0, 200) + (data.length > 200 ? '...' : '')
          });
        }
      });
    });
    
    request.on('error', (error) => {
      resolve({
        success: false,
        error: error.message
      });
    });
    
    request.setTimeout(5000, () => {
      request.destroy();
      resolve({
        success: false,
        error: 'Request timeout'
      });
    });
  });
}

// 서버가 실행 중인지 확인
async function checkServerRunning() {
  console.log('🚀 Checking if development server is running...');
  
  const response = await makeRequest('http://localhost:3000/api/health');
  
  if (response.success) {
    console.log('✅ Server is running, starting health check...\n');
    return true;
  } else {
    console.log('❌ Server is not running on localhost:3000');
    console.log('Please start the development server with: npm run dev');
    return false;
  }
}

// 메인 실행
async function main() {
  const isRunning = await checkServerRunning();
  
  if (isRunning) {
    await healthCheck();
  } else {
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { healthCheck, checkServerRunning };