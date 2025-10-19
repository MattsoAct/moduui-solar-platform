#!/usr/bin/env node

/**
 * Clean Architecture Validation Script
 * 
 * Validates that the Clean Architecture implementation follows best practices
 * and all components are properly integrated.
 */

const fs = require('fs');
const path = require('path');

class CleanArchitectureValidator {
  constructor() {
    this.violations = [];
    this.warnings = [];
    this.srcPath = path.join(__dirname, '../src');
  }

  async validate() {
    console.log('🔍 Validating Clean Architecture Implementation...\n');

    this.validateDirectoryStructure();
    this.validateDependencyRules();
    this.validateInterfaceUsage();
    this.validateEntityPurity();
    this.validateUseCaseImplementation();
    this.validateRepositoryPattern();
    this.validateControllerImplementation();
    this.validateDependencyInjection();

    this.generateReport();
  }

  validateDirectoryStructure() {
    console.log('📁 Validating directory structure...');

    const requiredDirectories = [
      'domain/entities',
      'domain/value-objects',
      'domain/interfaces',
      'application/use-cases',
      'application/dto',
      'application/interfaces',
      'infrastructure/repositories',
      'infrastructure/controllers',
      'infrastructure/mappers',
      'frameworks'
    ];

    requiredDirectories.forEach(dir => {
      const fullPath = path.join(this.srcPath, dir);
      if (!fs.existsSync(fullPath)) {
        this.violations.push(`Missing required directory: ${dir}`);
      }
    });

    console.log('  ✅ Directory structure validation complete');
  }

  validateDependencyRules() {
    console.log('🔗 Validating dependency rules...');

    // Domain layer should not depend on outer layers
    this.checkDependencies('domain', ['infrastructure', 'frameworks', 'application']);
    
    // Application layer should not depend on infrastructure/frameworks
    this.checkDependencies('application', ['infrastructure', 'frameworks']);
    
    // Infrastructure can depend on application and domain
    // Frameworks can depend on all inner layers

    console.log('  ✅ Dependency rules validation complete');
  }

  checkDependencies(layer, forbiddenDependencies) {
    const layerPath = path.join(this.srcPath, layer);
    
    if (!fs.existsSync(layerPath)) {
      return;
    }

    const files = this.getAllTsFiles(layerPath);
    
    files.forEach(file => {
      const content = fs.readFileSync(file, 'utf8');
      
      forbiddenDependencies.forEach(forbidden => {
        const importPattern = new RegExp(`import.*['"].*/${forbidden}/`, 'g');
        const relativePattern = new RegExp(`import.*['"]\\.\\..*/${forbidden}/`, 'g');
        
        if (importPattern.test(content) || relativePattern.test(content)) {
          const relativePath = path.relative(this.srcPath, file);
          this.violations.push(
            `Dependency rule violation: ${relativePath} imports from ${forbidden} layer`
          );
        }
      });
    });
  }

  validateInterfaceUsage() {
    console.log('🔌 Validating interface usage...');

    // Check that use cases depend on interfaces, not concrete implementations
    const useCasesPath = path.join(this.srcPath, 'application/use-cases');
    
    if (fs.existsSync(useCasesPath)) {
      const useCaseFiles = this.getAllTsFiles(useCasesPath);
      
      useCaseFiles.forEach(file => {
        const content = fs.readFileSync(file, 'utf8');
        
        // Check for direct imports of infrastructure implementations
        const infraImportPattern = /import.*from.*['"].*infrastructure.*['"];?/g;
        if (infraImportPattern.test(content)) {
          const relativePath = path.relative(this.srcPath, file);
          this.violations.push(
            `Interface violation: ${relativePath} directly imports infrastructure implementations`
          );
        }
        
        // Check for repository interface usage
        if (content.includes('Repository') && !content.includes('interface')) {
          const relativePath = path.relative(this.srcPath, file);
          this.warnings.push(
            `Consider using repository interfaces in ${relativePath}`
          );
        }
      });
    }

    console.log('  ✅ Interface usage validation complete');
  }

  validateEntityPurity() {
    console.log('🏛️ Validating entity purity...');

    const entitiesPath = path.join(this.srcPath, 'domain/entities');
    
    if (fs.existsSync(entitiesPath)) {
      const entityFiles = this.getAllTsFiles(entitiesPath);
      
      entityFiles.forEach(file => {
        const content = fs.readFileSync(file, 'utf8');
        
        // Check for external dependencies
        const externalImports = [
          'prisma', 'axios', 'fetch', 'fs', 'path', 'crypto',
          'bcrypt', 'jwt', 'express', 'next'
        ];
        
        externalImports.forEach(external => {
          const pattern = new RegExp(`import.*${external}`, 'i');
          if (pattern.test(content)) {
            const relativePath = path.relative(this.srcPath, file);
            this.violations.push(
              `Entity purity violation: ${relativePath} imports external dependency ${external}`
            );
          }
        });
        
        // Check for proper encapsulation
        if (!content.includes('private') && !content.includes('protected')) {
          const relativePath = path.relative(this.srcPath, file);
          this.warnings.push(
            `Consider using proper encapsulation in ${relativePath}`
          );
        }
      });
    }

    console.log('  ✅ Entity purity validation complete');
  }

  validateUseCaseImplementation() {
    console.log('⚙️ Validating use case implementation...');

    const useCasesPath = path.join(this.srcPath, 'application/use-cases');
    
    if (fs.existsSync(useCasesPath)) {
      const useCaseFiles = this.getAllTsFiles(useCasesPath);
      
      useCaseFiles.forEach(file => {
        const content = fs.readFileSync(file, 'utf8');
        
        // Check for execute method
        if (!content.includes('execute(') && !content.includes('execute ')) {
          const relativePath = path.relative(this.srcPath, file);
          this.warnings.push(
            `Use case ${relativePath} should have an execute method`
          );
        }
        
        // Check for proper error handling
        if (!content.includes('try') && !content.includes('catch')) {
          const relativePath = path.relative(this.srcPath, file);
          this.warnings.push(
            `Consider adding error handling to ${relativePath}`
          );
        }
        
        // Check for dependency injection in constructor
        if (!content.includes('constructor(') || !content.includes('private readonly')) {
          const relativePath = path.relative(this.srcPath, file);
          this.warnings.push(
            `Consider using dependency injection in ${relativePath}`
          );
        }
      });
    }

    console.log('  ✅ Use case implementation validation complete');
  }

  validateRepositoryPattern() {
    console.log('🗄️ Validating repository pattern...');

    const repositoriesPath = path.join(this.srcPath, 'infrastructure/repositories');
    
    if (fs.existsSync(repositoriesPath)) {
      const repoFiles = this.getAllTsFiles(repositoriesPath);
      
      repoFiles.forEach(file => {
        const content = fs.readFileSync(file, 'utf8');
        
        // Check for interface implementation
        if (!content.includes('implements') && !content.includes('Repository')) {
          const relativePath = path.relative(this.srcPath, file);
          this.warnings.push(
            `Repository ${relativePath} should implement a repository interface`
          );
        }
        
        // Check for proper CRUD operations
        const crudMethods = ['find', 'save', 'delete'];
        const hasCrudMethods = crudMethods.some(method => content.includes(method));
        
        if (!hasCrudMethods) {
          const relativePath = path.relative(this.srcPath, file);
          this.warnings.push(
            `Repository ${relativePath} should implement CRUD operations`
          );
        }
      });
    }

    console.log('  ✅ Repository pattern validation complete');
  }

  validateControllerImplementation() {
    console.log('🎮 Validating controller implementation...');

    const controllersPath = path.join(this.srcPath, 'infrastructure/controllers');
    
    if (fs.existsSync(controllersPath)) {
      const controllerFiles = this.getAllTsFiles(controllersPath);
      
      controllerFiles.forEach(file => {
        const content = fs.readFileSync(file, 'utf8');
        
        // Check for proper HTTP handling
        if (!content.includes('NextRequest') && !content.includes('NextResponse')) {
          const relativePath = path.relative(this.srcPath, file);
          this.warnings.push(
            `Controller ${relativePath} should handle HTTP requests/responses`
          );
        }
        
        // Check for use case dependency injection
        if (!content.includes('UseCase')) {
          const relativePath = path.relative(this.srcPath, file);
          this.warnings.push(
            `Controller ${relativePath} should depend on use cases`
          );
        }
        
        // Check for error handling
        if (!content.includes('try') || !content.includes('catch')) {
          const relativePath = path.relative(this.srcPath, file);
          this.warnings.push(
            `Controller ${relativePath} should have proper error handling`
          );
        }
      });
    }

    console.log('  ✅ Controller implementation validation complete');
  }

  validateDependencyInjection() {
    console.log('💉 Validating dependency injection...');

    const diPath = path.join(this.srcPath, 'frameworks/web/di');
    
    if (fs.existsSync(diPath)) {
      const diFiles = this.getAllTsFiles(diPath);
      
      if (diFiles.length === 0) {
        this.warnings.push('No dependency injection container found');
      } else {
        diFiles.forEach(file => {
          const content = fs.readFileSync(file, 'utf8');
          
          // Check for container pattern
          if (!content.includes('container') && !content.includes('Container')) {
            const relativePath = path.relative(this.srcPath, file);
            this.warnings.push(
              `DI file ${relativePath} should implement container pattern`
            );
          }
        });
      }
    } else {
      this.warnings.push('Dependency injection directory not found');
    }

    console.log('  ✅ Dependency injection validation complete');
  }

  getAllTsFiles(dir) {
    const files = [];
    
    if (!fs.existsSync(dir)) {
      return files;
    }
    
    const items = fs.readdirSync(dir);
    
    items.forEach(item => {
      const fullPath = path.join(dir, item);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        files.push(...this.getAllTsFiles(fullPath));
      } else if (item.endsWith('.ts') && !item.endsWith('.d.ts')) {
        files.push(fullPath);
      }
    });
    
    return files;
  }

  generateReport() {
    console.log('\n📋 Clean Architecture Validation Report');
    console.log('=' .repeat(50));
    
    if (this.violations.length === 0 && this.warnings.length === 0) {
      console.log('\n🎉 Excellent! Clean Architecture implementation is valid.');
      console.log('✅ No violations or warnings found.');
      console.log('\n💡 Your implementation follows Clean Architecture principles correctly.');
      return;
    }
    
    if (this.violations.length > 0) {
      console.log('\n❌ Architecture Violations:');
      this.violations.forEach((violation, index) => {
        console.log(`  ${index + 1}. ${violation}`);
      });
    }
    
    if (this.warnings.length > 0) {
      console.log('\n⚠️  Recommendations:');
      this.warnings.forEach((warning, index) => {
        console.log(`  ${index + 1}. ${warning}`);
      });
    }
    
    console.log('\n📊 Summary:');
    console.log(`  Violations: ${this.violations.length}`);
    console.log(`  Warnings: ${this.warnings.length}`);
    
    if (this.violations.length > 0) {
      console.log('\n🔧 Next Steps:');
      console.log('  1. Fix all architecture violations');
      console.log('  2. Address recommendations for better code quality');
      console.log('  3. Re-run validation to ensure compliance');
      
      process.exit(1);
    } else {
      console.log('\n✅ Architecture is valid with minor recommendations.');
      console.log('💡 Consider addressing warnings for improved code quality.');
    }
  }
}

async function validateArchitecture() {
  const validator = new CleanArchitectureValidator();
  
  try {
    await validator.validate();
  } catch (error) {
    console.error('❌ Validation failed:', error);
    process.exit(1);
  }
}

// Run validation if called directly
if (require.main === module) {
  validateArchitecture().catch(console.error);
}

module.exports = { CleanArchitectureValidator, validateArchitecture };