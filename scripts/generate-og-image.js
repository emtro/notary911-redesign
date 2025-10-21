// Generate Open Graph Image for Notary911
// This script creates a simple Open Graph image using Canvas API

const fs = require('fs');
const { createCanvas, loadImage } = require('canvas');

async function generateOGImage() {
  const width = 1200;
  const height = 630;
  
  // Create canvas
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  
  // Create gradient background
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, '#1e3a5f');
  gradient.addColorStop(1, '#3b82f6');
  
  // Fill background
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  
  // Add text
  ctx.fillStyle = 'white';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  // Main title
  ctx.font = 'bold 72px Arial, sans-serif';
  ctx.fillText('Notary911', width / 2, height / 2 - 60);
  
  // Subtitle
  ctx.font = '32px Arial, sans-serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.fillText('Mobile Notary Services', width / 2, height / 2 + 20);
  
  // Location
  ctx.font = '24px Arial, sans-serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.fillText('New York City & Miami', width / 2, height / 2 + 60);
  
  // Add notary icon (simple text-based)
  ctx.font = '48px Arial, sans-serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.fillText('📋', width - 100, 100);
  
  // Save image
  const buffer = canvas.toBuffer('image/jpeg');
  fs.writeFileSync('./public/images/og-default.jpg', buffer);
  
  console.log('✅ Open Graph image generated successfully!');
  console.log('📁 Saved to: public/images/og-default.jpg');
  console.log('📏 Dimensions: 1200x630 pixels');
}

// Run if canvas is available
try {
  generateOGImage();
} catch (error) {
  console.log('❌ Canvas not available. Please install canvas:');
  console.log('npm install canvas');
  console.log('');
  console.log('Alternative: Use the HTML generator at og-image-generator.html');
}
