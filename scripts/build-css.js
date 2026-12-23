// Merges the storefront stylesheets into code/css/all.css, the ONE file index.html
// loads. 15 separate render-blocking files held the first paint ~0.5s longer on a
// phone. Run after ANY edit to a file listed below, then commit all.css with it:
//   node scripts/build-css.js
// Order is load order: 12-services sits before 11-ui-polish on purpose.
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const FILES = ['01-base', '02-sections', '03-cart-features-contact', '04-footer', '05-responsive',
  '06-lang-rtl', '07-modals', '08-account-auth', '09-widgets', '12-services', '11-ui-polish',
  '20-redesign', '30-v3', '40-special', '50-carview'];

const dir = path.join(__dirname, '..', 'code', 'css');
const source = FILES.map(f => fs.readFileSync(path.join(dir, f + '.css'), 'utf8')
  .replace(/^\uFEFF/, '').replace(/@charset[^;]+;/g, '')).join('\n');

// esbuild reads the merged text on stdin, so no temporary file is left behind.
const min = execSync('npx -y esbuild --loader=css --minify --log-level=warning', { input: source });
fs.writeFileSync(path.join(dir, 'all.css'), min);
console.log('code/css/all.css: ' + FILES.length + ' files, ' + source.length + ' -> ' + min.length + ' bytes');
