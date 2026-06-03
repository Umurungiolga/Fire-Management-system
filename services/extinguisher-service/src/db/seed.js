const { pool } = require('./pool');
const { migrate } = require('./migrate');
const { logger } = require('../logger');

const SAMPLES = [
  ['FE-1001', 'Building A - Lobby', 'co2', '5lb', '2023-01-15', '2026-01-15', 'active'],
  ['FE-1002', 'Building A - Floor 2', 'dry_chemical', '9lb', '2022-06-10', '2025-06-10', 'expired'],
  ['FE-1003', 'Building B - Kitchen', 'foam', '12lb', '2024-03-01', '2027-03-01', 'active'],
  ['FE-1004', 'Building B - Server Room', 'co2', '5lb', '2023-09-20', '2026-09-20', 'active'],
  ['FE-1005', 'Warehouse - Bay 1', 'water', '12lb', '2021-11-05', '2025-07-01', 'maintenance'],
  ['FE-1006', 'Warehouse - Bay 2', 'dry_chemical', '5lb', '2024-01-10', '2026-06-20', 'active'],
];

async function seed() {
  await migrate();
  for (const s of SAMPLES) {
    await pool.query(
      `INSERT INTO extinguishers (serial_number, location, type, size, installation_date, expiry_date, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (serial_number) DO UPDATE SET
         location = EXCLUDED.location,
         type = EXCLUDED.type,
         size = EXCLUDED.size,
         installation_date = EXCLUDED.installation_date,
         expiry_date = EXCLUDED.expiry_date,
         status = EXCLUDED.status`, s
    );
  }
  logger.info(`Seeded ${SAMPLES.length} sample extinguishers`);
}
seed().then(() => pool.end()).then(() => process.exit(0)).catch((e) => { logger.error('Seed failed', { stack: e.stack }); process.exit(1); });
