const fs = require('fs');
const path = require('path');

function replaceInFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  const original = content;
  content = content.replace(/bg-\[#1a1c1e\]/g, 'bg-dark-card');
  content = content.replace(/bg-\[#2a2d30\]/g, 'bg-dark-card');
  content = content.replace(/bg-\[#151718\]/g, 'bg-dark-bg');
  content = content.replace(/hover:bg-\[#1a1c1e\]/g, 'hover:bg-dark-bg');
  
  if (content !== original) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated ${filePath}`);
  }
}

function walkDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walkDir(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      replaceInFile(fullPath);
    }
  }
}

walkDir(path.join(__dirname, 'src'));
console.log('Done!');
