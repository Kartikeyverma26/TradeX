/**
 * Interactive .env creator — run: npm run setup
 */
import { writeFileSync, existsSync } from 'fs';
import { createInterface } from 'readline';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const envPath = join(root, '.env');

const rl = createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise((resolve) => rl.question(q, resolve));

console.log('\nExportNest — database connection setup\n');
console.log('Use the same username/password you use in MySQL Workbench.\n');

const host = (await ask('DB host [localhost]: ')).trim() || 'localhost';
const port = (await ask('DB port [3306]: ')).trim() || '3306';
const user = (await ask('DB user [root]: ')).trim() || 'root';
const password = await ask('DB password: ');
const database = (await ask('DB name [exportnest_db]: ')).trim() || 'exportnest_db';

rl.close();

if (!password.trim()) {
  console.error('\nError: password cannot be empty.\n');
  process.exit(1);
}

const content = `PORT=8080
NODE_ENV=development

DB_HOST=${host}
DB_PORT=${port}
DB_USER=${user}
DB_PASSWORD=${password}
DB_NAME=${database}

CORS_ORIGINS=http://localhost:5500,http://127.0.0.1:5500
`;

if (existsSync(envPath)) {
  console.log('\nOverwriting existing backend/.env');
}

writeFileSync(envPath, content, 'utf8');
console.log('\nCreated backend/.env');
console.log('Next: npm run dev\n');
