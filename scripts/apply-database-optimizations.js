#!/usr/bin/env node

/**
 * Database Optimization Script
 * 
 * Applies performance optimizations including indexes and query analysis
 */

const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function applyOptimizations() {
  console.log('🚀 Starting database optimization process...\n');

  try {
    // 1. Read and execute index creation SQL
    console.log('📊 Creating performance indexes...');
    const indexSQL = fs.readFileSync(
      path.join(__dirname, '../prisma/migrations/add_performance_indexes.sql'),
      'utf8'
    );

    // Split SQL statements and execute them
    const statements = indexSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

    let createdIndexes = 0;
    for (const statement of statements) {
      try {
        if (statement.toLowerCase().includes('create index')) {
          await prisma.$executeRawUnsafe(statement);
          createdIndexes++;
          console.log(`  ✅ Created index: ${extractIndexName(statement)}`);
        } else if (statement.toLowerCase().includes('analyze')) {
          await prisma.$executeRawUnsafe(statement);
          console.log(`  📈 Analyzed table: ${extractTableName(statement)}`);
        }
      } catch (error) {
        if (error.message.includes('already exists')) {
          console.log(`  ⚠️  Index already exists: ${extractIndexName(statement)}`);
        } else {
          console.error(`  ❌ Failed to execute: ${statement.substring(0, 50)}...`);
          console.error(`     Error: ${error.message}`);
        }
      }
    }

    console.log(`\n✅ Created ${createdIndexes} new indexes\n`);

    // 2. Analyze current database statistics
    console.log('📊 Analyzing database statistics...');
    
    const tableStats = await getTableStatistics();
    console.log('\n📋 Table Statistics:');
    tableStats.forEach(stat => {
      console.log(`  ${stat.table_name}: ${stat.row_count} rows, ${stat.table_size}`);
    });

    // 3. Check index usage
    console.log('\n🔍 Index Usage Analysis:');
    const indexUsage = await getIndexUsage();
    const unusedIndexes = indexUsage.filter(idx => idx.scans === 0);
    const heavilyUsedIndexes = indexUsage.filter(idx => idx.scans > 1000);

    if (unusedIndexes.length > 0) {
      console.log('\n⚠️  Unused indexes detected:');
      unusedIndexes.forEach(idx => {
        console.log(`  - ${idx.index_name} on ${idx.table_name}`);
      });
    }

    if (heavilyUsedIndexes.length > 0) {
      console.log('\n🔥 Heavily used indexes:');
      heavilyUsedIndexes.forEach(idx => {
        console.log(`  - ${idx.index_name}: ${idx.scans} scans`);
      });
    }

    // 4. Performance recommendations
    console.log('\n💡 Performance Recommendations:');
    const recommendations = await generateRecommendations();
    recommendations.forEach(rec => {
      console.log(`  • ${rec}`);
    });

    // 5. Update database statistics
    console.log('\n🔄 Updating database statistics...');
    await updateStatistics();
    console.log('  ✅ Statistics updated');

    console.log('\n🎉 Database optimization completed successfully!');
    console.log('\n📈 Expected improvements:');
    console.log('  • Faster user authentication (email/phone lookups)');
    console.log('  • Improved dashboard loading times');
    console.log('  • Better investment query performance');
    console.log('  • Optimized project listing and search');
    console.log('  • Enhanced dividend calculation speed');

  } catch (error) {
    console.error('❌ Optimization failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

async function getTableStatistics() {
  try {
    return await prisma.$queryRaw`
      SELECT 
        schemaname,
        tablename as table_name,
        n_tup_ins + n_tup_upd + n_tup_del as row_count,
        pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as table_size
      FROM pg_stat_user_tables 
      WHERE schemaname = 'public'
      ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
    `;
  } catch (error) {
    console.warn('Could not get table statistics:', error.message);
    return [];
  }
}

async function getIndexUsage() {
  try {
    return await prisma.$queryRaw`
      SELECT 
        schemaname,
        tablename as table_name,
        indexname as index_name,
        idx_scan as scans,
        idx_tup_read as tuples_read,
        idx_tup_fetch as tuples_fetched
      FROM pg_stat_user_indexes
      WHERE schemaname = 'public'
      ORDER BY idx_scan DESC;
    `;
  } catch (error) {
    console.warn('Could not get index usage:', error.message);
    return [];
  }
}

async function generateRecommendations() {
  const recommendations = [];

  try {
    // Check for missing indexes on foreign keys
    const foreignKeys = await prisma.$queryRaw`
      SELECT 
        tc.table_name,
        kcu.column_name
      FROM information_schema.table_constraints tc
      JOIN information_schema.key_column_usage kcu 
        ON tc.constraint_name = kcu.constraint_name
      WHERE tc.constraint_type = 'FOREIGN KEY'
        AND tc.table_schema = 'public';
    `;

    if (foreignKeys.length > 0) {
      recommendations.push('Ensure all foreign key columns have indexes for optimal join performance');
    }

    // Check for tables without primary key indexes
    const tablesWithoutPK = await prisma.$queryRaw`
      SELECT table_name
      FROM information_schema.tables t
      WHERE table_schema = 'public'
        AND table_type = 'BASE TABLE'
        AND NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints tc
          WHERE tc.table_name = t.table_name
            AND tc.constraint_type = 'PRIMARY KEY'
        );
    `;

    if (tablesWithoutPK.length > 0) {
      recommendations.push('Consider adding primary keys to tables without them');
    }

    // General recommendations
    recommendations.push('Monitor query performance regularly using the performance monitoring tools');
    recommendations.push('Consider implementing query result caching for frequently accessed data');
    recommendations.push('Review and optimize N+1 query patterns in application code');
    recommendations.push('Use database connection pooling to manage concurrent connections');
    recommendations.push('Implement proper error handling and retry logic for database operations');

  } catch (error) {
    console.warn('Could not generate all recommendations:', error.message);
  }

  return recommendations;
}

async function updateStatistics() {
  const tables = [
    'users', 'members', 'investments', 'projects', 'dividend_payments',
    'user_sessions', 'verification_codes', 'virtual_accounts', 'documents',
    'votes', 'votings', 'campaigns', 'campaign_activities', 'audit_logs'
  ];

  for (const table of tables) {
    try {
      await prisma.$executeRawUnsafe(`ANALYZE ${table};`);
    } catch (error) {
      console.warn(`Could not analyze table ${table}:`, error.message);
    }
  }
}

function extractIndexName(statement) {
  const match = statement.match(/CREATE INDEX[^\\s]*\\s+([^\\s]+)/i);
  return match ? match[1] : 'unknown';
}

function extractTableName(statement) {
  const match = statement.match(/ANALYZE\\s+([^;]+)/i);
  return match ? match[1] : 'unknown';
}

// Run the optimization
if (require.main === module) {
  applyOptimizations().catch(console.error);
}

module.exports = { applyOptimizations };