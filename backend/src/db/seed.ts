import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { pool, withTransaction } from '../config/db.js';

const dirname = path.dirname(fileURLToPath(import.meta.url));

async function run() {
  const businessSeed = await readFile(path.join(dirname, 'seeds', '001_seed_business_data.sql'), 'utf8');
  const passwordHash = await bcrypt.hash('password123', 10);

  await withTransaction(async (client) => {
    await client.query(businessSeed);
    await client.query(
      `INSERT INTO users (name, email, password_hash, role, supplier_id)
       VALUES
        ($1, $2, $3, 'ADMIN', NULL),
        ($4, $5, $3, 'MANAGER', NULL),
        ($6, $7, $3, 'SUPPLIER', 1)`,
      [
        'System Administrator',
        'admin@scm.local',
        passwordHash,
        'Operations Manager',
        'manager@scm.local',
        'NorthStar Supplier User',
        'supplier@scm.local'
      ]
    );
  });

  console.log('Seed data inserted. Password for demo users: password123');
}

run()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });

