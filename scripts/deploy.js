const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const envFile = path.join(__dirname, '..', '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (match && !process.env[match[1]]) {
      let value = match[2].trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      process.env[match[1]] = value;
    }
  }
} else {
  console.warn('[deploy] .env not found. Using current environment variables.');
}

const result = spawnSync('npx', ['wrangler', 'deploy'], { stdio: 'inherit', shell: process.platform === 'win32' });
process.exit(result.status ?? 1);
