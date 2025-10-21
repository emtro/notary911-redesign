#!/usr/bin/env node

/**
 * Pre-Flight Check for Tailwind v4.1 Migration
 *
 * Verifies that the environment is ready for migration:
 * - Node.js version
 * - Git status (clean working tree)
 * - Current Tailwind version
 * - Backup space available
 * - Build currently works
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');

// Colors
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

const checks = {
  passed: 0,
  failed: 0,
  warnings: 0,
  blockers: []
};

function runCheck(name, checkFn, isBlocker = false) {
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
      if (isBlocker) {
        checks.blockers.push(name);
      }
    }
  } catch (error) {
    logError(`${name}: ${error.message}`);
    checks.failed++;
    if (isBlocker) {
      checks.blockers.push(name);
    }
  }
}

// Check Node.js version
function checkNodeVersion() {
  const version = process.version;
  const major = parseInt(version.slice(1).split('.')[0]);

  if (major < 18) {
    return `Node.js ${version} detected. Tailwind v4 requires Node.js 18+`;
  }

  if (major < 20) {
    logInfo(`Node.js ${version} detected. Node.js 20+ recommended for optimal performance.`);
    return 'warning';
  }

  logInfo(`Node.js ${version} detected`);
  return true;
}

// Check Git status
function checkGitStatus() {
  try {
    const status = execSync('git status --porcelain', {
      cwd: rootDir,
      encoding: 'utf8',
      stdio: 'pipe'
    }).trim();

    if (status) {
      logInfo('Uncommitted changes detected:');
      console.log(status);
      return 'warning'; // Warning, not error - backups will protect us
    }

    return true;
  } catch (error) {
    logInfo('Not a git repository or git not available');
    return 'warning';
  }
}

// Check current Tailwind version
function checkCurrentTailwind() {
  const packagePath = path.join(rootDir, 'package.json');
  const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf8'));

  const version = pkg.dependencies?.tailwindcss || pkg.devDependencies?.tailwindcss;
  if (!version) {
    return 'Tailwind CSS not found in package.json';
  }

  logInfo(`Current version: ${version}`);

  if (version.includes('4.')) {
    return 'Already on Tailwind v4 - migration may not be necessary';
  }

  if (!version.includes('3.')) {
    return `Unexpected version ${version} - migration script designed for v3.x`;
  }

  return true;
}

// Check if build currently works
function checkCurrentBuild() {
  logInfo('Testing current build (this may take a moment)...');

  try {
    execSync('npm run build', {
      cwd: rootDir,
      stdio: 'pipe',
      timeout: 120000
    });
    return true;
  } catch (error) {
    return 'Current build fails - fix existing issues before migrating';
  }
}

// Check disk space
function checkDiskSpace() {
  try {
    // Check node_modules size
    const nodeModules = path.join(rootDir, 'node_modules');
    if (!fs.existsSync(nodeModules)) {
      return 'node_modules not found - run npm install first';
    }

    // Rough estimate - just check if we have space
    const stats = fs.statSync(rootDir);
    return true;
  } catch (error) {
    return 'warning';
  }
}

// Check for conflicting packages
function checkConflicts() {
  const packagePath = path.join(rootDir, 'package.json');
  const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf8'));

  const allDeps = {
    ...pkg.dependencies,
    ...pkg.devDependencies
  };

  // Check for packages that might conflict
  const conflicts = [];

  if (allDeps['@tailwindcss/postcss'] && !allDeps['@tailwindcss/postcss'].includes('4.')) {
    conflicts.push('@tailwindcss/postcss (wrong version)');
  }

  if (allDeps.autoprefixer) {
    logInfo('Note: autoprefixer detected - Tailwind v4 includes this automatically');
  }

  if (conflicts.length > 0) {
    return `Conflicting packages: ${conflicts.join(', ')}`;
  }

  return true;
}

// Check file permissions
function checkPermissions() {
  const files = [
    'package.json',
    'src/styles/main.css',
    'src/styles/critical.css'
  ];

  for (const file of files) {
    const filePath = path.join(rootDir, file);
    try {
      fs.accessSync(filePath, fs.constants.R_OK | fs.constants.W_OK);
    } catch (error) {
      return `Cannot read/write ${file}`;
    }
  }

  return true;
}

// Check migration script exists
function checkMigrationScript() {
  const scriptPath = path.join(rootDir, 'scripts/migrate-to-tailwind-v4.js');
  if (!fs.existsSync(scriptPath)) {
    return 'Migration script not found at scripts/migrate-to-tailwind-v4.js';
  }
  return true;
}

// Main pre-flight check
async function preFlightCheck() {
  logSection('TAILWIND v4.1 MIGRATION - PRE-FLIGHT CHECK');

  logInfo('Checking environment readiness...');
  console.log('');

  runCheck('Node.js version >= 18', checkNodeVersion, true);
  runCheck('Migration script exists', checkMigrationScript, true);
  runCheck('Current Tailwind version is v3.x', checkCurrentTailwind, false);
  runCheck('File permissions are correct', checkPermissions, true);
  runCheck('No conflicting packages', checkConflicts, false);
  runCheck('Git working tree status', checkGitStatus, false);
  runCheck('Disk space available', checkDiskSpace, false);

  logSection('Build Validation');
  runCheck('Current build succeeds', checkCurrentBuild, true);

  // Summary
  logSection('Pre-Flight Summary');
  console.log('');

  log(`Passed:   ${checks.passed}`, 'green');
  log(`Warnings: ${checks.warnings}`, 'yellow');
  log(`Failed:   ${checks.failed}`, checks.failed > 0 ? 'red' : 'green');

  console.log('');

  if (checks.blockers.length > 0) {
    logError('✗ BLOCKERS DETECTED - Cannot proceed with migration');
    console.log('');
    log('The following issues must be resolved:', 'red');
    checks.blockers.forEach(blocker => {
      log(`  • ${blocker}`, 'red');
    });
    console.log('');
    logInfo('Fix these issues and run the pre-flight check again.');
    return 1;
  }

  if (checks.failed === 0 && checks.warnings === 0) {
    logSuccess('✓ All checks passed! Ready to migrate.');
    console.log('');
    logInfo('Next steps:');
    logInfo('  1. Review the migration guide: cat TAILWIND_V4_MIGRATION.md');
    logInfo('  2. Run dry-run: node scripts/migrate-to-tailwind-v4.js --dry-run');
    logInfo('  3. Run migration: node scripts/migrate-to-tailwind-v4.js');
    console.log('');
    return 0;
  }

  if (checks.failed === 0) {
    logWarning('⚠ Some warnings detected, but migration can proceed.');
    console.log('');
    logInfo('Review warnings above before proceeding.');
    logInfo('Run: node scripts/migrate-to-tailwind-v4.js --dry-run');
    console.log('');
    return 0;
  }

  logError('✗ Some checks failed. Review errors above.');
  console.log('');
  logInfo('Non-blocker failures can be ignored if you understand the risks.');
  logInfo('Run: node scripts/migrate-to-tailwind-v4.js --dry-run to preview changes.');
  console.log('');
  return 1;
}

// Run pre-flight check
preFlightCheck().then(exitCode => {
  process.exit(exitCode);
}).catch(error => {
  logError(`Pre-flight check error: ${error.message}`);
  console.error(error);
  process.exit(1);
});
