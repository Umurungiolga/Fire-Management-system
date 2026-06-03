const bcrypt = require('bcryptjs');
const { pool } = require('./pool');
const { migrate } = require('./migrate');
const { logger } = require('../logger');
const config = require('../config');

const DEFAULT_USERS = [
  { firstName: 'Olga', lastName: 'Umurungi', email: 'umurungiolga12@gmail.com', password: 'Admin@123', role: 'admin' },
  { firstName: 'Olga', lastName: 'Muhorakeye', email: 'muhorakeyeolga35@gmail.com', password: 'Inspect@123', role: 'inspector' },
  { firstName: 'Uma', lastName: 'User', email: 'user@twz.com', password: 'User@1234', role: 'user' },
];

async function seed() {
  await migrate();
  for (const u of DEFAULT_USERS) {
    const hash = await bcrypt.hash(u.password, config.bcryptRounds);
    await pool.query(
      `INSERT INTO users (first_name, last_name, email, password_hash, role, is_approved)
       VALUES ($1,$2,$3,$4,$5, TRUE)
       ON CONFLICT (email) DO UPDATE SET
         first_name = EXCLUDED.first_name,
         last_name = EXCLUDED.last_name,
         password_hash = EXCLUDED.password_hash,
         role = EXCLUDED.role,
         is_active = TRUE,
         is_approved = TRUE`,
      [u.firstName, u.lastName, u.email.toLowerCase(), hash, u.role]
    );
  }
  logger.info('Seeded default users:');
  DEFAULT_USERS.forEach((u) => logger.info(`  ${u.role.padEnd(9)} ${u.email} / ${u.password}`));
}

seed()
  .then(() => pool.end())
  .then(() => process.exit(0))
  .catch((err) => {
    logger.error('Seed failed', { stack: err.stack });
    process.exit(1);
  });
