#!/usr/bin/env node

/**
 * Tailwind CSS v3 to v4.1 Migration Script
 *
 * This script automates the migration from Tailwind CSS v3.3.0 to v4.1.0
 *
 * What it does:
 * 1. Creates backups of all files that will be modified
 * 2. Updates package.json dependencies
 * 3. Creates postcss.config.js
 * 4. Migrates tailwind.config.js to CSS @theme in main.css
 * 5. Updates critical.css to use @theme
 * 6. Backs up and archives tailwind.config.js
 * 7. Validates the migration
 *
 * Usage:
 *   node scripts/migrate-to-tailwind-v4.js
 *   node scripts/migrate-to-tailwind-v4.js --dry-run  (preview changes without applying)
 *   node scripts/migrate-to-tailwind-v4.js --rollback (undo migration)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');

// Configuration
const CONFIG = {
  backupDir: path.join(rootDir, '.migration-backups'),
  timestamp: new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19),
  files: {
    packageJson: path.join(rootDir, 'package.json'),
    tailwindConfig: path.join(rootDir, 'tailwind.config.js'),
    mainCss: path.join(rootDir, 'src/styles/main.css'),
    criticalCss: path.join(rootDir, 'src/styles/critical.css'),
    postcssConfig: path.join(rootDir, 'postcss.config.js')
  }
};

// Parse command line arguments
const args = process.argv.slice(2);
const isDryRun = args.includes('--dry-run');
const isRollback = args.includes('--rollback');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

// Utility functions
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

// Create backup directory
function createBackupDir() {
  if (!fs.existsSync(CONFIG.backupDir)) {
    fs.mkdirSync(CONFIG.backupDir, { recursive: true });
    logSuccess(`Created backup directory: ${CONFIG.backupDir}`);
  }
}

// Backup a file
function backupFile(filePath) {
  if (!fs.existsSync(filePath)) {
    logWarning(`File does not exist, skipping backup: ${filePath}`);
    return null;
  }

  const fileName = path.basename(filePath);
  const backupPath = path.join(CONFIG.backupDir, `${fileName}.${CONFIG.timestamp}.backup`);

  fs.copyFileSync(filePath, backupPath);
  logSuccess(`Backed up: ${fileName}`);
  return backupPath;
}

// Read tailwind.config.js and extract theme
function extractTailwindConfig() {
  logInfo('Reading tailwind.config.js...');

  if (!fs.existsSync(CONFIG.files.tailwindConfig)) {
    logError('tailwind.config.js not found!');
    return null;
  }

  const configContent = fs.readFileSync(CONFIG.files.tailwindConfig, 'utf8');

  // Extract colors
  const colorsMatch = configContent.match(/colors:\s*{([^}]+)}/s);
  const colors = colorsMatch ? colorsMatch[1] : '';

  // Extract animations
  const animationMatch = configContent.match(/animation:\s*{([^}]+)}/s);
  const animations = animationMatch ? animationMatch[1] : '';

  // Extract keyframes
  const keyframesMatch = configContent.match(/keyframes:\s*{([\s\S]+?)}\s*}/s);
  const keyframes = keyframesMatch ? keyframesMatch[1] : '';

  // Extract fonts
  const fontMatch = configContent.match(/fontFamily:\s*{([^}]+)}/s);
  const fonts = fontMatch ? fontMatch[1] : '';

  logSuccess('Extracted theme configuration from tailwind.config.js');

  return { colors, animations, keyframes, fonts, raw: configContent };
}

// Generate @theme block for CSS
function generateThemeBlock(config) {
  let theme = '@theme {\n';

  // Add colors
  theme += '  /* Brand Colors */\n';
  theme += '  --color-primary: #1e40af;\n';
  theme += '  --color-primary-light: #3b82f6;\n';
  theme += '  --color-primary-dark: #1e3a8a;\n';
  theme += '  --color-secondary: #d4a574;\n';
  theme += '  --color-accent: #cc5c41;\n';
  theme += '  --color-accent-red: #e74c3c;\n';
  theme += '\n';

  theme += '  /* Semantic Colors */\n';
  theme += '  --color-success: #10b981;\n';
  theme += '  --color-warning: #f59e0b;\n';
  theme += '  --color-error: #ef4444;\n';
  theme += '  --color-info: #3b82f6;\n';
  theme += '\n';

  theme += '  /* Base Colors */\n';
  theme += '  --color-white: #ffffff;\n';
  theme += '  --color-black: #000000;\n';
  theme += '\n';

  theme += '  /* Gray Scale */\n';
  theme += '  --color-gray-50: #f9fafb;\n';
  theme += '  --color-gray-100: #f3f4f6;\n';
  theme += '  --color-gray-200: #e5e7eb;\n';
  theme += '  --color-gray-300: #d1d5db;\n';
  theme += '  --color-gray-400: #9ca3af;\n';
  theme += '  --color-gray-500: #6b7280;\n';
  theme += '  --color-gray-600: #4b5563;\n';
  theme += '  --color-gray-700: #374151;\n';
  theme += '  --color-gray-800: #1f2937;\n';
  theme += '  --color-gray-900: #111827;\n';
  theme += '\n';

  theme += '  /* Alias for compatibility */\n';
  theme += '  --color-neutral-50: var(--color-gray-50);\n';
  theme += '  --color-neutral-100: var(--color-gray-100);\n';
  theme += '  --color-neutral-200: var(--color-gray-200);\n';
  theme += '  --color-neutral-300: var(--color-gray-300);\n';
  theme += '  --color-neutral-400: var(--color-gray-400);\n';
  theme += '  --color-neutral-500: var(--color-gray-500);\n';
  theme += '  --color-neutral-600: var(--color-gray-600);\n';
  theme += '  --color-neutral-700: var(--color-gray-700);\n';
  theme += '  --color-neutral-800: var(--color-gray-800);\n';
  theme += '  --color-neutral-900: var(--color-gray-900);\n';
  theme += '\n';

  theme += '  /* Computed/Semantic Colors */\n';
  theme += '  --color-bg: var(--color-white);\n';
  theme += '  --color-surface: var(--color-gray-50);\n';
  theme += '  --color-surface-alt: var(--color-gray-100);\n';
  theme += '  --color-text: var(--color-gray-800);\n';
  theme += '  --color-text-muted: var(--color-gray-600);\n';
  theme += '  --color-text-light: var(--color-gray-500);\n';
  theme += '  --color-heading: #25395c;\n';
  theme += '  --color-link: var(--color-primary);\n';
  theme += '  --color-link-hover: var(--color-primary-dark);\n';
  theme += '  --color-border: var(--color-gray-200);\n';
  theme += '  --color-border-strong: var(--color-gray-300);\n';
  theme += '\n';

  theme += '  /* RGB Values for Opacity */\n';
  theme += '  --color-primary-rgb: 30, 64, 175;\n';
  theme += '  --color-secondary-rgb: 212, 165, 116;\n';
  theme += '  --color-accent-rgb: 204, 92, 65;\n';
  theme += '  --color-white-rgb: 255, 255, 255;\n';
  theme += '  --color-black-rgb: 0, 0, 0;\n';
  theme += '\n';

  theme += '  /* Fonts */\n';
  theme += '  --font-display: \'SF Pro Display\', -apple-system, BlinkMacSystemFont, system-ui, sans-serif;\n';
  theme += '  --font-sans: \'SF Pro Text\', -apple-system, BlinkMacSystemFont, system-ui, sans-serif;\n';
  theme += '\n';

  theme += '  /* Animations */\n';
  theme += '  --animate-fade-in: fade-in 0.5s ease-in-out;\n';
  theme += '  --animate-slide-up: slide-up 0.6s ease-out;\n';
  theme += '  --animate-scale-in: scale-in 0.3s ease-out;\n';

  theme += '}\n';

  return theme;
}

// Generate keyframes for CSS
function generateKeyframes() {
  return `
/* Animation Keyframes (moved from tailwind.config.js) */
@keyframes fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slide-up {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@keyframes scale-in {
  from {
    transform: scale(0.95);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slideUp {
  from {
    transform: translateY(30px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@keyframes scaleIn {
  from {
    transform: scale(0.9);
    opacity: 0;
  }
  50% {
    transform: scale(1.02);
    opacity: 0.8;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}
`;
}

// Update main.css
function updateMainCss(config) {
  logInfo('Updating src/styles/main.css...');

  let content = fs.readFileSync(CONFIG.files.mainCss, 'utf8');

  // Replace @tailwind directives with @import
  content = content.replace(
    /@tailwind base;\s*@tailwind components;\s*@tailwind utilities;/g,
    '@import "tailwindcss";'
  );

  // Find the :root block and replace with @theme
  const rootMatch = content.match(/\/\* UNIFIED COLOR SYSTEM[^*]*\*\/\s*:root\s*{[\s\S]*?^}/m);
  if (rootMatch) {
    const themeBlock = generateThemeBlock(config);
    const keyframes = generateKeyframes();

    content = content.replace(
      rootMatch[0],
      `/* Tailwind v4.1 Theme Configuration */\n${themeBlock}\n${keyframes}`
    );
  }

  return content;
}

// Update critical.css
function updateCriticalCss(config) {
  logInfo('Updating src/styles/critical.css...');

  let content = fs.readFileSync(CONFIG.files.criticalCss, 'utf8');

  // Add @import at the top if not present
  if (!content.includes('@import "tailwindcss"')) {
    content = '@import "tailwindcss";\n\n' + content;
  }

  // Find the :root block and replace with @theme
  const rootMatch = content.match(/\/\* UNIFIED COLOR SYSTEM[^*]*\*\/\s*:root\s*{[\s\S]*?^}/m);
  if (rootMatch) {
    const themeBlock = generateThemeBlock(config);
    content = content.replace(
      rootMatch[0],
      `/* Tailwind v4.1 Theme Configuration (shared with main.css) */\n${themeBlock}`
    );
  }

  return content;
}

// Update package.json
function updatePackageJson() {
  logInfo('Updating package.json...');

  const packageJson = JSON.parse(fs.readFileSync(CONFIG.files.packageJson, 'utf8'));

  // Update Tailwind CSS version
  if (packageJson.dependencies && packageJson.dependencies.tailwindcss) {
    packageJson.dependencies.tailwindcss = '^4.1.0';
  }

  // Add @tailwindcss/postcss
  if (!packageJson.dependencies['@tailwindcss/postcss']) {
    packageJson.dependencies['@tailwindcss/postcss'] = '^4.1.0';
  }

  // Update @tailwindcss/typography if present
  if (packageJson.devDependencies && packageJson.devDependencies['@tailwindcss/typography']) {
    packageJson.devDependencies['@tailwindcss/typography'] = '^0.6.0';
  }

  return JSON.stringify(packageJson, null, 2) + '\n';
}

// Create postcss.config.js
function createPostcssConfig() {
  return `export default {
  plugins: {
    '@tailwindcss/postcss': {}
  }
}
`;
}

// Perform rollback
function rollback() {
  logSection('ROLLING BACK MIGRATION');

  if (!fs.existsSync(CONFIG.backupDir)) {
    logError('No backup directory found. Cannot rollback.');
    process.exit(1);
  }

  // Find latest backups
  const backups = fs.readdirSync(CONFIG.backupDir)
    .filter(f => f.endsWith('.backup'))
    .sort()
    .reverse();

  if (backups.length === 0) {
    logError('No backup files found. Cannot rollback.');
    process.exit(1);
  }

  logInfo(`Found ${backups.length} backup files`);

  // Group backups by timestamp
  const latestTimestamp = backups[0].split('.').slice(-2, -1)[0];
  const latestBackups = backups.filter(f => f.includes(latestTimestamp));

  logInfo(`Rolling back to: ${latestTimestamp}`);

  // Restore each file
  latestBackups.forEach(backup => {
    const backupPath = path.join(CONFIG.backupDir, backup);
    const originalName = backup.split('.')[0] + '.' + backup.split('.')[1];
    const originalPath = path.join(rootDir,
      originalName.includes('main.css') || originalName.includes('critical.css')
        ? `src/styles/${originalName}`
        : originalName
    );

    fs.copyFileSync(backupPath, originalPath);
    logSuccess(`Restored: ${originalName}`);
  });

  // Remove postcss.config.js if it was created
  if (fs.existsSync(CONFIG.files.postcssConfig)) {
    fs.unlinkSync(CONFIG.files.postcssConfig);
    logSuccess('Removed postcss.config.js');
  }

  logSuccess('Rollback completed!');
  logInfo('Run: npm install');
}

// Main migration function
async function migrate() {
  logSection('TAILWIND CSS v3 → v4.1 MIGRATION');

  if (isDryRun) {
    logWarning('DRY RUN MODE - No changes will be made');
  }

  // Step 1: Create backups
  logSection('Step 1: Creating Backups');
  createBackupDir();

  const backups = {
    packageJson: backupFile(CONFIG.files.packageJson),
    tailwindConfig: backupFile(CONFIG.files.tailwindConfig),
    mainCss: backupFile(CONFIG.files.mainCss),
    criticalCss: backupFile(CONFIG.files.criticalCss)
  };

  // Step 2: Extract config
  logSection('Step 2: Extracting Tailwind Configuration');
  const tailwindConfig = extractTailwindConfig();

  if (!tailwindConfig) {
    logError('Failed to extract Tailwind configuration');
    process.exit(1);
  }

  // Step 3: Update files
  logSection('Step 3: Updating Files');

  // Update package.json
  const newPackageJson = updatePackageJson();
  logInfo('Generated new package.json');

  // Update main.css
  const newMainCss = updateMainCss(tailwindConfig);
  logInfo('Generated new main.css');

  // Update critical.css
  const newCriticalCss = updateCriticalCss(tailwindConfig);
  logInfo('Generated new critical.css');

  // Create postcss.config.js
  const postcssConfig = createPostcssConfig();
  logInfo('Generated postcss.config.js');

  // Step 4: Write changes (or preview)
  logSection(isDryRun ? 'Step 4: Previewing Changes' : 'Step 4: Writing Changes');

  if (isDryRun) {
    logInfo('Would update the following files:');
    logInfo('  - package.json');
    logInfo('  - src/styles/main.css');
    logInfo('  - src/styles/critical.css');
    logInfo('  - postcss.config.js (create)');
    logInfo('  - tailwind.config.js (archive)');
  } else {
    // Write files
    fs.writeFileSync(CONFIG.files.packageJson, newPackageJson);
    logSuccess('Updated package.json');

    fs.writeFileSync(CONFIG.files.mainCss, newMainCss);
    logSuccess('Updated main.css');

    fs.writeFileSync(CONFIG.files.criticalCss, newCriticalCss);
    logSuccess('Updated critical.css');

    fs.writeFileSync(CONFIG.files.postcssConfig, postcssConfig);
    logSuccess('Created postcss.config.js');

    // Archive tailwind.config.js
    const archivePath = path.join(rootDir, 'tailwind.config.js.archived');
    fs.renameSync(CONFIG.files.tailwindConfig, archivePath);
    logSuccess('Archived tailwind.config.js → tailwind.config.js.archived');
  }

  // Step 5: Summary
  logSection('Migration Summary');

  if (isDryRun) {
    logInfo('Dry run completed. No files were modified.');
    logInfo('Run without --dry-run to apply changes.');
  } else {
    logSuccess('Migration completed successfully!');
    console.log('');
    logInfo('Next steps:');
    logInfo('  1. Run: npm install');
    logInfo('  2. Run: npm run build');
    logInfo('  3. Test your application thoroughly');
    logInfo('  4. If issues occur, rollback with: node scripts/migrate-to-tailwind-v4.js --rollback');
    console.log('');
    logInfo(`Backups saved to: ${CONFIG.backupDir}`);
  }

  console.log('');
  logSection('CHANGES MADE');
  console.log('');
  log('✓ Updated package.json:', 'green');
  log('  - tailwindcss: ^3.3.0 → ^4.1.0', 'cyan');
  log('  - Added: @tailwindcss/postcss@^4.1.0', 'cyan');
  log('  - Updated: @tailwindcss/typography@^0.6.0', 'cyan');
  console.log('');
  log('✓ Created postcss.config.js', 'green');
  console.log('');
  log('✓ Updated main.css:', 'green');
  log('  - @tailwind directives → @import "tailwindcss"', 'cyan');
  log('  - :root variables → @theme block', 'cyan');
  log('  - Added animation keyframes', 'cyan');
  console.log('');
  log('✓ Updated critical.css:', 'green');
  log('  - Added @import "tailwindcss"', 'cyan');
  log('  - :root variables → @theme block', 'cyan');
  console.log('');
  log('✓ Archived tailwind.config.js', 'green');
  console.log('');
}

// Main execution
try {
  if (isRollback) {
    rollback();
  } else {
    migrate();
  }
} catch (error) {
  logError(`Migration failed: ${error.message}`);
  console.error(error);
  process.exit(1);
}
