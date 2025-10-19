#!/usr/bin/env node

/**
 * 시드 파일에서 BigInt 리터럴을 일반 숫자로 변환하는 스크립트
 */

const fs = require('fs');
const path = require('path');

const seedPath = path.join(__dirname, '..', 'prisma', 'seed.ts');

console.log('🔄 Converting BigInt literals to regular numbers in seed file...');

try {
  let content = fs.readFileSync(seedPath, 'utf8');
  
  // BigInt 리터럴 (숫자n) 을 일반 숫자로 변환
  const bigintPattern = /(\d+)n\b/g;
  const matches = content.match(bigintPattern);
  
  if (matches) {
    console.log(`Found ${matches.length} BigInt literals:`, matches);
    content = content.replace(bigintPattern, '$1');
    
    // 백업 생성
    const backupPath = seedPath + '.backup';
    fs.writeFileSync(backupPath, fs.readFileSync(seedPath, 'utf8'));
    console.log(`📄 Backup created: ${backupPath}`);
    
    // 수정된 내용 저장
    fs.writeFileSync(seedPath, content);
    console.log('✅ BigInt literals converted successfully!');
  } else {
    console.log('✅ No BigInt literals found.');
  }
  
} catch (error) {
  console.error('❌ Error converting BigInt literals:', error.message);
  process.exit(1);
}