import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from '../config/db.js';

const dirname = path.dirname(fileURLToPath(import.meta.url));

async function run() {
  const files = [
    path.join(dirname, 'migrations', '001_schema.sql'),
    path.join(dirname, 'procedures', '002_procedures.sql')
  ];

  for (const file of files) {
    const sql = await readFile(file, 'utf8');
    await pool.query(sql);
    console.log(`Executed ${path.basename(file)}`);
  }
}

run()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });

