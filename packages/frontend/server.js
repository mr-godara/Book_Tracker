// Simple wrapper to start Next in production
const { execSync } = require('node:child_process');
execSync('node node_modules/next/dist/bin/next start -p 3000', { stdio: 'inherit' });
