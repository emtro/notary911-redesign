#!/usr/bin/env node

/**
 * Tailwind v4.1 Migration Validation Script
 *
 * This script validates that the migration was successful by checking:
 * - Dependencies are correct versions
 * - Required files exist
 * - CSS imports are correct
 * - @theme blocks are present
 * - Build succeeds
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSection(title) {
  console.log('');
  log('='.repeat(80), 'cyan');
  log(`  ${title}`, 'bright');
  log('='.repeat(80), 'cyan');
}

function logSuccess(message) {
  log(`✓ ${message}`, 'green');
}

function logWarning(message) {
  log(`⚠ ${message}`, 'yellow');
}

function logError(message) {
  log(`✗ ${message}`, 'red');
}

function logInfo(message) {
  log(`ℹ ${message}`, 'blue');
}

// Validation checks
const checks = {
  passed: 0,
  failed: 0,
  warnings: 0
};

function runCheck(name, checkFn) {
  try {
    const result = checkFn();
    if (result === true) {
      logSuccess(name);
      checks.passed++;
    } else if (result === 'warning') {
      logWarning(name);
      checks.warnings++;
    } else {
      logError(`${name}: ${result}`);
      checks.failed++;
    }
  } catch (error) {
    logError(`${name}: ${error.message}`);
    checks.failed++;
  }
}

// Check 1: package.json has correct versions
function checkPackageJson() {
  const packagePath = path.join(rootDir, 'package.json');
  if (!fs.existsSync(packagePath)) {
    return 'package.json not found';
  }

  const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf8'));

  // Check Tailwind version
  const tailwindVersion = pkg.dependencies?.tailwindcss || pkg.devDependencies?.tailwindcss;
  if (!tailwindVersion) {
    return 'tailwindcss not found in dependencies';
  }

  if (!tailwindVersion.includes('4.')) {
    return `tailwindcss version is ${tailwindVersion}, expected ^4.1.0`;
  }

  // Check for @tailwindcss/postcss
  const postcssPlugin = pkg.dependencies?.['@tailwindcss/postcss'] || pkg.devDependencies?.['@tailwindcss/postcss'];
  if (!postcssPlugin) {
    return '@tailwindcss/postcss not found - this is required for v4';
  }

  return true;
}

// Check 2: postcss.config.js exists
function checkPostcssConfig() {
  const postcssPath = path.join(rootDir, 'postcss.config.js');
  if (!fs.existsSync(postcssPath)) {
    return 'postcss.config.js not found';
  }

  const content = fs.readFileSync(postcssPath, 'utf8');
  if (!content.includes('@tailwindcss/postcss')) {
    return 'postcss.config.js does not include @tailwindcss/postcss plugin';
  }

  return true;
}

// Check 3: tailwind.config.js is archived
function checkTailwindConfigArchived() {
  const configPath = path.join(rootDir, 'tailwind.config.js');
  const archivedPath = path.join(rootDir, 'tailwind.config.js.archived');

  if (fs.existsSync(configPath)) {
    return 'warning'; // Still exists, just warn
  }

  if (!fs.existsSync(archivedPath)) {
    return 'tailwind.config.js.archived not found';
  }

  return true;
}

// Check 4: main.css has @import and @theme
function checkMainCss() {
  const mainCssPath = path.join(rootDir, 'src/styles/main.css');
  if (!fs.existsSync(mainCssPath)) {
    return 'main.css not found';
  }

  const content = fs.readFileSync(mainCssPath, 'utf8');

  // Check for @import
  if (!content.includes('@import "tailwindcss"')) {
    return 'main.css does not have @import "tailwindcss"';
  }

  // Check for @theme
  if (!content.includes('@theme')) {
    return 'main.css does not have @theme block';
  }

  // Should NOT have old @tailwind directives
  if (content.includes('@tailwind base') || content.includes('@tailwind components')) {
    return 'main.css still contains old @tailwind directives';
  }

  return true;
}

// Check 5: critical.css has @import and @theme
function checkCriticalCss() {
  const criticalCssPath = path.join(rootDir, 'src/styles/critical.css');
  if (!fs.existsSync(criticalCssPath)) {
    return 'critical.css not found';
  }

  const content = fs.readFileSync(criticalCssPath, 'utf8');

  // Check for @import
  if (!content.includes('@import "tailwindcss"')) {
    return 'critical.css does not have @import "tailwindcss"';
  }

  // Check for @theme
  if (!content.includes('@theme')) {
    return 'critical.css does not have @theme block';
  }

  return true;
}

// Check 6: node_modules has correct versions installed
function checkNodeModules() {
  const tailwindPath = path.join(rootDir, 'node_modules/tailwindcss/package.json');
  if (!fs.existsSync(tailwindPath)) {
    return 'tailwindcss not installed in node_modules - run npm install';
  }

  const pkg = JSON.parse(fs.readFileSync(tailwindPath, 'utf8'));
  if (!pkg.version.startsWith('4.')) {
    return `Installed tailwindcss version is ${pkg.version}, expected 4.x - run npm install`;
  }

  return true;
}

// Check 7: Try building
function checkBuild() {
  logInfo('Running test build (this may take a moment)...');

  try {
    execSync('npm run build', {
      cwd: rootDir,
      stdio: 'pipe',
      timeout: 120000 // 2 minutes
    });
    return true;
  } catch (error) {
    return `Build failed: ${error.message}`;
  }
}

// Check 8: Verify CSS output
function checkCssOutput() {
  const distPath = path.join(rootDir, 'dist');
  if (!fs.existsSync(distPath)) {
    return 'dist folder not found - build may have failed';
  }

  // Look for CSS files
  const cssFiles = findCssFiles(distPath);
  if (cssFiles.length === 0) {
    return 'No CSS files found in dist - build may have failed';
  }

  logInfo(`Found ${cssFiles.length} CSS file(s) in dist`);
  return true;
}

function findCssFiles(dir, files = []) {
  const items = fs.readdirSync(dir);

  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      findCssFiles(fullPath, files);
    } else if (item.endsWith('.css')) {
      files.push(fullPath);
    }
  }

  return files;
}

// Main validation
async function validate() {
  logSection('TAILWIND v4.1 MIGRATION VALIDATION');

  logInfo('Running validation checks...');
  console.log('');

  runCheck('package.json has Tailwind v4.x', checkPackageJson);
  runCheck('postcss.config.js exists with correct plugin', checkPostcssConfig);
  runCheck('tailwind.config.js is archived', checkTailwindConfigArchived);
  runCheck('main.css has @import and @theme', checkMainCss);
  runCheck('critical.css has @import and @theme', checkCriticalCss);
  runCheck('node_modules has Tailwind v4 installed', checkNodeModules);

  logSection('Build Validation');
  runCheck('Project builds successfully', checkBuild);
  runCheck('CSS output generated', checkCssOutput);

  // Summary
  logSection('Validation Summary');
  console.log('');

  log(`Passed:   ${checks.passed}`, 'green');
  log(`Warnings: ${checks.warnings}`, 'yellow');
  log(`Failed:   ${checks.failed}`, checks.failed > 0 ? 'red' : 'green');

  console.log('');

  if (checks.failed === 0 && checks.warnings === 0) {
    logSuccess('✓ All checks passed! Migration is successful.');
    logInfo('Your project is ready to use Tailwind CSS v4.1');
    return 0;
  } else if (checks.failed === 0) {
    logWarning('⚠ Some warnings detected, but migration appears successful.');
    return 0;
  } else {
    logError('✗ Some checks failed. Please review the errors above.');
    logInfo('You may need to run: node scripts/migrate-to-tailwind-v4.js --rollback');
    return 1;
  }
}

// Run validation
validate().then(exitCode => {
  process.exit(exitCode);
}).catch(error => {
  logError(`Validation error: ${error.message}`);
  console.error(error);
  process.exit(1);
});
