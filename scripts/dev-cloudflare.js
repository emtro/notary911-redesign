#!/usr/bin/env node
/**
 * Development script for testing Cloudflare Functions locally
 * This script helps simulate the Cloudflare runtime environment
 */

import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const __dirname = path.dirname(new URL(import.meta.url).pathname);
const projectRoot = path.resolve(__dirname, '..');

console.log('🚀 Starting Cloudflare Pages development server...\n');

// Check if build exists
const distPath = path.join(projectRoot, 'dist');
if (!fs.existsSync(distPath)) {
  console.log('📦 Building project first...');
  const buildProcess = spawn('npm', ['run', 'build'], {
    cwd: projectRoot,
    stdio: 'inherit'
  });

  buildProcess.on('close', (code) => {
    if (code === 0) {
      startDevServer();
    } else {
      console.error('❌ Build failed');
      process.exit(1);
    }
  });
} else {
  startDevServer();
}

function startDevServer() {
  console.log('\n🌟 Starting Wrangler Pages dev server...');
  console.log('📍 Local URL: http://localhost:8788');
  console.log('🔧 API Routes: http://localhost:8788/api/booking');
  console.log('⚡ Hot reload enabled for static files\n');

  const wranglerProcess = spawn('npx', ['wrangler', 'pages', 'dev', 'dist', '--port', '8788'], {
    cwd: projectRoot,
    stdio: 'inherit'
  });

  wranglerProcess.on('close', (code) => {
    console.log(`\n🏁 Development server stopped with code ${code}`);
  });

  // Handle Ctrl+C gracefully
  process.on('SIGINT', () => {
    console.log('\n🛑 Stopping development server...');
    wranglerProcess.kill('SIGINT');
    process.exit(0);
  });
}
