const fs = require('fs');
const path = require('path');

// Simple function to create basic PNG placeholder
// For now, create simple SVG as data URIs and convert to small PNGs
const createPlaceholderImage = (filename, label, bgColor) => {
  // Create a simple data URI and save it
  const svgContent = `<svg width="1200" height="600" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:${bgColor};stop-opacity:1" />
        <stop offset="100%" style="stop-color:#000000;stop-opacity:0.7" />
      </linearGradient>
    </defs>
    <rect width="1200" height="600" fill="url(#grad)"/>
    <text x="600" y="300" font-family="Arial" font-size="72" font-weight="bold" text-anchor="middle" fill="white" text-shadow="2px 2px 4px rgba(0,0,0,0.7)">
      ${label}
    </text>
  </svg>`;

  // Convert SVG to a minimal PNG header (we'll create a very simple PNG)
  // For now, just create a text file that indicates this should be replaced
  const content = `SVG Placeholder Image: ${label}\n\nPlease replace this file with an actual PNG image.\nExpected size: 1200x600px\n`;
  
  const filepath = path.join(__dirname, 'public', filename);
  fs.writeFileSync(filepath, content, 'utf8');
  console.log(`Created placeholder: ${filename}`);
};

// Create placeholder images
createPlaceholderImage('house1.png', 'HOUSE 1 - PREMIUM HOME', '#1a472a');
createPlaceholderImage('house2.png', 'HOUSE 2 - LUXURY VILLA', '#2d1f3d');
createPlaceholderImage('house3.png', 'HOUSE 3 - MODERN DUPLEX', '#3d2f1a');
createPlaceholderImage('house4.png', 'HOUSE 4 - SPACIOUS APARTMENT', '#1a2d3d');

console.log('Placeholder images created in public/ folder');
