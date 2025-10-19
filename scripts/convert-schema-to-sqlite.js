#!/usr/bin/env node

/**
 * Prisma 스키마를 PostgreSQL에서 SQLite로 변환하는 스크립트
 */

const fs = require('fs');
const path = require('path');

const schemaPath = path.join(__dirname, '..', 'prisma', 'schema.prisma');

console.log('🔄 Converting Prisma schema from PostgreSQL to SQLite...');

try {
  let schema = fs.readFileSync(schemaPath, 'utf8');
  
  // PostgreSQL 특정 타입들 제거
  const replacements = [
    // @db.Uuid 제거
    [/@db\.Uuid/g, ''],
    // @db.Decimal 제거
    [/@db\.Decimal\(\d+,\s*\d+\)/g, ''],
    // @db.Date 제거
    [/@db\.Date/g, ''],
    // @db.Text 제거
    [/@db\.Text/g, ''],
    // Decimal 타입을 Float로 변경
    [/Decimal/g, 'Float'],
    // BigInt를 Int로 변경 (SQLite에서는 큰 정수도 지원하지만 단순화)
    [/BigInt/g, 'Int'],
    // 여러 공백을 하나로 정리
    [/\s+@map/g, ' @map'],
    [/\s+@default/g, ' @default'],
    [/\s+@unique/g, ' @unique'],
  ];
  
  replacements.forEach(([pattern, replacement]) => {
    schema = schema.replace(pattern, replacement);
  });
  
  // 백업 생성
  const backupPath = schemaPath + '.backup';
  fs.writeFileSync(backupPath, fs.readFileSync(schemaPath, 'utf8'));
  console.log(`📄 Backup created: ${backupPath}`);
  
  // 변환된 스키마 저장
  fs.writeFileSync(schemaPath, schema);
  console.log('✅ Schema converted successfully!');
  
  console.log('\n📋 Changes made:');
  console.log('- Removed @db.Uuid annotations');
  console.log('- Removed @db.Decimal annotations');
  console.log('- Removed @db.Date annotations');
  console.log('- Changed Decimal to Float');
  console.log('- Changed BigInt to Int');
  
} catch (error) {
  console.error('❌ Error converting schema:', error.message);
  process.exit(1);
}