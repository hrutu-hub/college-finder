const fs = require('fs');
const path = require('path');

const replacements = [
  { from: /\bbg-white\b/g, to: 'bg-slate-900' },
  { from: /\bbg-slate-50\b/g, to: 'bg-slate-950' },
  { from: /\bbg-slate-100\b/g, to: 'bg-slate-800' },
  { from: /\bbg-slate-200\b/g, to: 'bg-slate-700' },
  { from: /\bborder-slate-200\b/g, to: 'border-slate-800' },
  { from: /\bborder-slate-300\b/g, to: 'border-slate-700' },
  { from: /\btext-slate-900\b/g, to: 'text-slate-50' },
  { from: /\btext-slate-800\b/g, to: 'text-slate-100' },
  { from: /\btext-slate-700\b/g, to: 'text-slate-200' },
  { from: /\btext-slate-600\b/g, to: 'text-slate-300' },
  { from: /\btext-slate-500\b/g, to: 'text-blue-300' },
  { from: /\bborder-blue-100\b/g, to: 'border-blue-900/50' },
  { from: /\bbg-blue-50\b/g, to: 'bg-blue-900/30' },
  { from: /\bbg-indigo-50\b/g, to: 'bg-indigo-900/30' },
  { from: /\bring-blue-100\b/g, to: 'ring-blue-900/50' },
  { from: /\bring-indigo-100\b/g, to: 'ring-indigo-900/50' },
  { from: /\bbg-amber-50\b/g, to: 'bg-amber-900/30' },
  { from: /\bring-amber-100\b/g, to: 'ring-amber-900/50' },
  { from: /\bbg-emerald-50\b/g, to: 'bg-emerald-900/30' },
  { from: /\bbg-rose-50\b/g, to: 'bg-rose-900/30' },
  { from: /\bborder-emerald-200\b/g, to: 'border-emerald-800' },
  { from: /\bborder-rose-200\b/g, to: 'border-rose-800' },
  { from: /\btext-emerald-800\b/g, to: 'text-emerald-200' },
  { from: /\btext-rose-700\b/g, to: 'text-rose-300' },
  { from: /\btext-blue-700\b/g, to: 'text-blue-300' },
  { from: /\btext-indigo-700\b/g, to: 'text-indigo-300' },
  { from: /\btext-amber-700\b/g, to: 'text-amber-300' },
];

function processDirectory(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDirectory(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      replacements.forEach(r => {
        content = content.replace(r.from, r.to);
      });
      fs.writeFileSync(fullPath, content, 'utf8');
    }
  }
}

processDirectory('./app');
processDirectory('./components');
console.log('Theme applied successfully!');
