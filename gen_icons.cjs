const { createCanvas, registerFont } = require('canvas');
const fs = require('fs');

function generateIcon(size, outputPath) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // Draw rust colored background
  ctx.fillStyle = '#C4531A';
  ctx.fillRect(0, 0, size, size); // The user said "rust colored circle" wait.

  // Let's clear and draw a circle instead.
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = '#C4531A';
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  ctx.fill();

  // Draw white 'W' in Playfair Display (or fallback to serif)
  ctx.fillStyle = 'white';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  // Font size relative to canvas size
  const fontSize = size * 0.6;
  ctx.font = `bold ${fontSize}px "Playfair Display", serif`;
  
  // Slight vertical adjustment for 'W'
  ctx.fillText('W', size / 2, size / 2 + size * 0.05);

  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(outputPath, buffer);
  console.log(`Generated ${outputPath}`);
}

generateIcon(192, './public/icon-192.png');
generateIcon(512, './public/icon-512.png');
